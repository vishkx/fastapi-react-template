from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlmodel import Field, Relationship, Session, SQLModel, create_engine

from app.settings import settings


class Chat(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    messages: list["Message"] = Relationship(
        cascade_delete=True, sa_relationship_kwargs={"order_by": "Message.id"}
    )


class Message(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    chat_id: int = Field(foreign_key="chat.id", index=True)
    role: str  # "user" or "assistant"
    content: str


engine = create_engine(settings.database_url)


def get_session() -> Iterator[Session]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
