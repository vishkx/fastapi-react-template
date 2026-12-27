import asyncio
from collections.abc import AsyncIterator

from openai import AsyncOpenAI

from app.settings import settings

SAMPLE_ANSWER = """This is a **sample answer**, because no AI model is set yet.

To get real answers:

1. Copy `backend/.env.example` to `backend/.env`
2. Fill in your AI service
3. Restart the app
"""


async def stream_answer(messages: list[dict[str, str]]) -> AsyncIterator[str]:
    """Yields the answer to a chat in small pieces."""
    if not settings.ai_model:
        for word in SAMPLE_ANSWER.split(" "):
            yield word + " "
            await asyncio.sleep(0.03)
        return

    # Services on your own computer, such as Ollama, don't need a key
    async with AsyncOpenAI(
        base_url=settings.ai_base_url, api_key=settings.ai_api_key or "none"
    ) as client:
        stream = await client.chat.completions.create(
            model=settings.ai_model, messages=messages, stream=True
        )
        async for chunk in stream:
            if chunk.choices and (text := chunk.choices[0].delta.content):
                yield text
