import { afterEach, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";

import { App } from "@/app";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

// Answers the page's requests without a server
function serve(answer: string[]) {
  const reply = async (url: string, { method = "GET" }: RequestInit = {}) => {
    if (url.endsWith("/messages")) {
      const body = new ReadableStream({
        start(stream) {
          for (const part of answer) stream.enqueue(Buffer.from(part));
          stream.close();
        },
      });
      return new Response(body);
    }
    return Response.json(method === "POST" ? { id: 1, title: "Hello" } : []);
  };
  globalThis.fetch = mock(reply) as unknown as typeof fetch;
}

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const send = (text: string) => {
  fireEvent.change(box(), { target: { value: text } });
  fireEvent.keyDown(box(), { key: "Enter" });
};

test("shows the answer and adds the chat to the list", async () => {
  // The first line arrives in two pieces
  serve(['{"text":"Hi ', '","error":""}\n{"text":"there","error":""}\n']);
  render(<App />);
  send("Hello");

  expect(await screen.findByText("Hi there")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Hello" })).toBeTruthy();
  expect(box().value).toBe("");
});

test("says what went wrong and keeps the message", async () => {
  serve(['{"text":"","error":"No answer"}\n']);
  render(<App />);
  send("Hello");

  expect((await screen.findByRole("alert")).textContent).toBe("No answer");
  expect(box().value).toBe("Hello");
});
