import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from openai import OpenAIError
from pydantic import BaseModel, StringConstraints
from sqlmodel import SQLModel, select

from app.ai import stream_answer
from app.db import Chat, Message, SessionDep, engine

logger = logging.getLogger("uvicorn.error")

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class NewText(BaseModel):
    text: Text


class AnswerPart(BaseModel):
    """One line of a streamed answer: a piece of text, or what went wrong."""

    text: str = ""
    error: str = ""


@asynccontextmanager
async def lifespan(_: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield


app = FastAPI(title="Chat API", lifespan=lifespan)


def get_chat(chat_id: int, session: SessionDep) -> Chat:
    chat = session.get(Chat, chat_id)
    if not chat:
        raise HTTPException(404, "This chat doesn't exist.")
    return chat


ChatDep = Annotated[Chat, Depends(get_chat)]


@app.get("/api/chats")
def list_chats(session: SessionDep) -> list[Chat]:
    return list(session.exec(select(Chat).order_by(Chat.id.desc())))


@app.post("/api/chats", status_code=201)
def create_chat(body: NewText, session: SessionDep) -> Chat:
    chat = Chat(title=" ".join(body.text.split())[:60])
    session.add(chat)
    session.commit()
    session.refresh(chat)
    return chat


@app.delete("/api/chats/{chat_id}", status_code=204)
def delete_chat(chat: ChatDep, session: SessionDep) -> None:
    session.delete(chat)
    session.commit()


@app.get("/api/chats/{chat_id}/messages")
def list_messages(chat: ChatDep) -> list[Message]:
    return chat.messages


@app.post("/api/chats/{chat_id}/messages")
async def send_message(
    body: NewText, chat: ChatDep, session: SessionDep
) -> AsyncIterator[AnswerPart]:
    """Streams the answer. Saves it with the question, also if it's cut short."""
    question = Message(chat_id=chat.id, role="user", content=body.text)
    history = [{"role": m.role, "content": m.content} for m in chat.messages]
    history.append({"role": "user", "content": body.text})
    answer = ""
    try:
        async for text in stream_answer(history):
            answer += text
            yield AnswerPart(text=text)
    except OpenAIError:
        logger.exception("The AI service failed")
        yield AnswerPart(error="The AI service didn't answer. See the server log.")
    finally:
        # The chat may have been deleted in the meantime
        if answer and session.get(Chat, chat.id, populate_existing=True):
            reply = Message(chat_id=chat.id, role="assistant", content=answer)
            session.add_all([question, reply])
            session.commit()


# Serves the page after "bun run build". In development, Vite does that.
if (page := Path(__file__).parents[2] / "frontend" / "dist").is_dir():
    app.frontend("/", directory=page)
