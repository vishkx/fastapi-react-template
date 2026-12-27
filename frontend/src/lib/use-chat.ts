import { useEffect, useRef, useState } from "react";

import * as api from "@/lib/api";
import type { Chat, Message } from "@/lib/api";

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

// The list of chats, the open chat, and the actions on them
export function useChat() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatId, setChatId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [error, setError] = useState("");
  const current = useRef(new AbortController());

  useEffect(() => {
    api.listChats().then(setChats, (error) => setError(messageOf(error)));
  }, []);

  // Ends the running request, so that it can't change the page anymore
  const restart = () => {
    current.current.abort();
    current.current = new AbortController();
    setIsAnswering(false);
    setError("");
    return current.current.signal;
  };

  const open = async (id: number | null) => {
    const signal = restart();
    setChatId(id);
    setMessages([]);
    if (id === null) return;
    try {
      const saved = await api.listMessages(id, signal);
      if (!signal.aborted) setMessages(saved);
    } catch (error) {
      if (!signal.aborted) setError(messageOf(error));
    }
  };

  const remove = async (id: number) => {
    if (id === chatId) open(null);
    try {
      await api.deleteChat(id);
      setChats((chats) => chats.filter((chat) => chat.id !== id));
    } catch (error) {
      setError(messageOf(error));
    }
  };

  const stop = () => {
    restart();
    // The server keeps a partial answer, but not a question without one
    if (messages.at(-1)?.content === "") setMessages(messages.slice(0, -2));
  };

  /** Returns false if there was no answer, so the text can be sent again. */
  const send = async (text: string) => {
    const signal = restart();
    const show = (content: string) =>
      setMessages([
        ...messages,
        { role: "user", content: text },
        { role: "assistant", content },
      ]);
    let answer = "";
    show(answer);
    setIsAnswering(true);
    try {
      let id = chatId;
      if (id === null) {
        const chat = await api.createChat(text);
        setChats((chats) => [chat, ...chats]);
        if (signal.aborted) return true;
        id = chat.id;
        setChatId(id);
      }
      for await (const part of api.sendMessage(id, text, signal)) {
        if (signal.aborted) return true;
        answer += part;
        show(answer);
      }
      return true;
    } catch (error) {
      if (signal.aborted) return true;
      setError(messageOf(error));
      if (!answer) setMessages(messages);
      return answer !== "";
    } finally {
      if (!signal.aborted) setIsAnswering(false);
    }
  };

  return {
    ...{ chats, chatId, messages, isAnswering, error },
    ...{ open, remove, send, stop },
  };
}
