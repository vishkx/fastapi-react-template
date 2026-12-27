export type Chat = { id: number; title: string };
export type Message = { role: "user" | "assistant"; content: string };
type AnswerPart = { text: string; error: string };

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (response.ok) return response;
  const body = await response.json().catch(() => null);
  throw new Error(
    typeof body?.detail === "string"
      ? body.detail
      : "The server didn't answer. Is it running?",
  );
}

const post = (body: object) => ({
  method: "POST",
  body: JSON.stringify(body),
});

export const listChats = async (): Promise<Chat[]> =>
  (await request("/chats")).json();

export const createChat = async (text: string): Promise<Chat> =>
  (await request("/chats", post({ text }))).json();

export const deleteChat = (id: number) =>
  request(`/chats/${id}`, { method: "DELETE" });

export const listMessages = async (
  id: number,
  signal: AbortSignal,
): Promise<Message[]> =>
  (await request(`/chats/${id}/messages`, { signal })).json();

// Sends a message and yields the answer piece by piece. The server sends one
// JSON object per line, but a network chunk can end in the middle of a line.
export async function* sendMessage(
  id: number,
  text: string,
  signal: AbortSignal,
) {
  const response = await request(`/chats/${id}/messages`, {
    ...post({ text }),
    signal,
  });
  const reader = response
    .body!.pipeThrough(new TextDecoderStream())
    .getReader();
  let rest = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) return;
    const lines = (rest + value).split("\n");
    rest = lines.pop()!;
    for (const line of lines) {
      if (!line) continue;
      const part: AnswerPart = JSON.parse(line);
      if (part.error) throw new Error(part.error);
      yield part.text;
    }
  }
}
