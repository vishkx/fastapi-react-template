# FastAPI + React template

[![build](https://github.com/vishkx/fastapi-react-template/actions/workflows/build.yml/badge.svg)](https://github.com/vishkx/fastapi-react-template/actions/workflows/build.yml)
[![npm](https://img.shields.io/npm/v/create-fastapi-react-template)](https://www.npmjs.com/package/create-fastapi-react-template)
[![License: MIT](https://img.shields.io/github/license/vishkx/fastapi-react-template)](LICENSE)

An AI chat app with a Python server and a React page. Answers appear as they are written, and chats are saved. It works before you add an AI service.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/chat-dark.png" />
  <img src=".github/assets/chat-light.png" alt="The chat page, with the list of chats on the left and an answer on the right" />
</picture>

## What's included

| Tool                                                                                                     | Used for                                       |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| [FastAPI](https://fastapi.tiangolo.com)                                                                  | API, streaming, and serving the built page     |
| [OpenAI SDK](https://github.com/openai/openai-python)                                                    | Requests to your AI service                    |
| [SQLModel](https://sqlmodel.tiangolo.com) and SQLite                                                     | Saved chats, in one file                       |
| [React 19](https://react.dev), [Vite](https://vite.dev) and [TypeScript](https://www.typescriptlang.org) | The page                                       |
| [Tailwind CSS 4](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com)                         | Styling, components, and light and dark themes |
| [Streamdown](https://streamdown.ai)                                                                      | Formatted text, tables and code in answers     |
| pytest, Ruff, ESLint and Prettier                                                                        | Tests, code checks and formatting              |

## Get started

You need [Bun](https://bun.com/docs/installation) 1.4 or newer, [Node.js](https://nodejs.org) 22.12 or newer and [uv](https://docs.astral.sh/uv/getting-started/installation/). uv installs Python and its packages for you.

```bash
bun create fastapi-react-template my-app
cd my-app
bun install
bun run dev
```

Open http://localhost:3000 and send a message. You get a sample answer until you connect an AI service.

## Connect an AI service

Every service that supports the OpenAI format works, such as [OpenAI](https://platform.openai.com), [OpenRouter](https://openrouter.ai) or [Ollama](https://ollama.com) on your own computer.

1. Copy `backend/.env.example` to `backend/.env`.
2. Fill in the address, your key and the name of the model.
3. Restart the app.

## Scripts

| Command          | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `bun run dev`    | Starts the server and the page                             |
| `bun run build`  | Checks the types and builds the page                       |
| `bun run start`  | Serves the built page and the API on http://localhost:8000 |
| `bun run test`   | Tests the server and the page                              |
| `bun run lint`   | Checks the code with ESLint and Ruff                       |
| `bun run format` | Formats the code with Prettier and Ruff                    |

## Project structure

```text
backend/
  app/
    main.py        API routes
    ai.py          Requests to the AI service
    db.py          Tables and database connection
    settings.py    Settings from backend/.env
  tests/           Server tests
  pyproject.toml   Python packages
frontend/
  src/
    app.tsx        The page
    components/    List of chats, message box, theme button
      ui/          shadcn/ui components, yours to edit
    lib/
      api.ts       Requests to the server
      use-chat.ts  Open chat, saved chats and streaming
    index.css      Tailwind and theme colors
  test/            Page tests
```

## Common tasks

**Try the API.** Open http://localhost:8000/docs while the app is running.

**Give the AI instructions.** In `backend/app/ai.py`, put a message with the role `system` before the others.

**Add a Python package.** Run `uv add <name>` in `backend`.

**Add a column or table.** Change `backend/app/db.py`. New tables are created at startup, but tables that already exist don't change. While you develop, you can delete `backend/chats.db` to start again. To keep your data, use [Alembic](https://alembic.sqlalchemy.org).

**Add shadcn/ui components.** The template has only the ones it uses. Add more by name:

```bash
cd frontend
bunx shadcn@latest add dialog
```

## Before you put it online

There is no login. Everyone who can open the app can read and delete every chat, and use your AI key. That's why `bun run start` only accepts visitors from your own computer.

Add a login first, for example with FastAPI's [security guide](https://fastapi.tiangolo.com/tutorial/security/). Then run `bun run build`, and start the server with `uv run --directory backend fastapi run`, which accepts visitors from everywhere.

## License

[MIT](LICENSE)
