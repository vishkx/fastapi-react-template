import json

import httpx
import pytest
from fastapi.testclient import TestClient
from openai import AsyncOpenAI
from sqlmodel import Session, SQLModel, StaticPool, create_engine

from app import ai
from app.db import get_session
from app.main import app
from app.settings import settings


@pytest.fixture
def client(monkeypatch):
    """The app with an empty database and no AI service."""
    monkeypatch.setattr(settings, "ai_model", "")
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)

    def test_session():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = test_session
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def ai_service(monkeypatch):
    """Answers requests to the AI service, and keeps them."""
    requests = []

    def use(respond):
        def handle(request):
            requests.append(json.loads(request.content))
            return respond()

        def fake_client(**options):
            http = httpx.AsyncClient(transport=httpx.MockTransport(handle))
            return AsyncOpenAI(**options, http_client=http, max_retries=0)

        monkeypatch.setattr(settings, "ai_model", "test-model")
        monkeypatch.setattr(ai, "AsyncOpenAI", fake_client)
        return requests

    return use


def new_chat(client, text="Hello"):
    return client.post("/api/chats", json={"text": text}).json()


def send(client, chat, text):
    response = client.post(f"/api/chats/{chat['id']}/messages", json={"text": text})
    assert response.status_code == 200
    return [json.loads(line) for line in response.text.splitlines()]


def saved(client, chat):
    messages = client.get(f"/api/chats/{chat['id']}/messages").json()
    return [(m["role"], m["content"]) for m in messages]


def ai_answer(*parts):
    chunks = [{"choices": [{"index": 0, "delta": {"content": p}}]} for p in parts]
    lines = [json.dumps(c) for c in chunks] + ["[DONE]"]
    return httpx.Response(
        200,
        headers={"Content-Type": "text/event-stream"},
        text="".join(f"data: {line}\n\n" for line in lines),
    )


def test_sample_answer_without_a_model(client):
    parts = send(client, new_chat(client), "Hello")
    assert len(parts) > 10
    assert "sample answer" in "".join(p["text"] for p in parts)


def test_answer_is_streamed_and_saved(client, ai_service):
    requests = ai_service(lambda: ai_answer("Hi ", "there"))
    chat = new_chat(client)

    assert [p["text"] for p in send(client, chat, "Hello")] == ["Hi ", "there"]
    assert saved(client, chat) == [("user", "Hello"), ("assistant", "Hi there")]

    # The next question goes out with the earlier messages
    send(client, chat, "More")
    assert [m["content"] for m in requests[1]["messages"]] == [
        "Hello",
        "Hi there",
        "More",
    ]


def test_failing_ai_service_gives_a_clear_message(client, ai_service):
    ai_service(lambda: httpx.Response(401, json={"error": {"message": "Bad key"}}))
    chat = new_chat(client)

    [part] = send(client, chat, "Hello")
    assert "AI service" in part["error"]
    assert saved(client, chat) == []


def test_chats_are_listed_and_deleted(client):
    first, second = new_chat(client, "First"), new_chat(client, "Second")
    send(client, first, "Hello")
    assert [c["title"] for c in client.get("/api/chats").json()] == ["Second", "First"]

    assert client.delete(f"/api/chats/{first['id']}").status_code == 204
    assert client.get("/api/chats").json() == [second]
    assert client.get(f"/api/chats/{first['id']}/messages").status_code == 404


def test_empty_messages_and_unknown_chats_are_refused(client):
    assert client.post("/api/chats", json={"text": "  "}).status_code == 422
    response = client.post("/api/chats/99/messages", json={"text": "Hello"})
    assert response.status_code == 404
