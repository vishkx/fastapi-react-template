# FastAPI + React template

Create an AI chat app with a Python server and a React page. It works before you add an AI service.

![The chat page with a streamed answer](https://raw.githubusercontent.com/vishkx/fastapi-react-template/main/.github/assets/chat-light.png)

## Get started

You need [Bun](https://bun.com/docs/installation) 1.4 or newer, [Node.js](https://nodejs.org) 22.12 or newer, [uv](https://docs.astral.sh/uv/getting-started/installation/) and Git. uv installs Python and its packages for you.

```bash
bun create fastapi-react-template my-app
cd my-app
bun install
bun run dev
```

Open http://localhost:3000 and send a message. To use the current folder, put `.` in place of `my-app`. The folder must be empty.

## What's included

FastAPI, streaming answers from any AI service that supports the OpenAI format, saved chats in SQLite, React 19, Vite, TypeScript, Tailwind CSS 4, shadcn/ui with light and dark themes, tests, Ruff, ESLint and Prettier.

See the [full guide on GitHub](https://github.com/vishkx/fastapi-react-template#readme).

## License

[MIT](https://github.com/vishkx/fastapi-react-template/blob/main/LICENSE)
