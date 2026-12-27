import { useState } from "react";
import { Menu } from "lucide-react";
import { Streamdown } from "streamdown";

import { ChatList } from "@/components/chat-list";
import { MessageBox } from "@/components/message-box";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useChat } from "@/lib/use-chat";
import { cn } from "@/lib/utils";

export function App() {
  const chat = useChat();
  const [isListOpen, setIsListOpen] = useState(false); // Small screens only

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-2 border-b px-4 py-2">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Chats"
          aria-expanded={isListOpen}
          onClick={() => setIsListOpen(!isListOpen)}
        >
          <Menu />
        </Button>
        <span className="flex-1 font-semibold">Chat</span>
        <ThemeToggle />
      </header>

      <div className="relative flex min-h-0 flex-1">
        <nav
          aria-label="Chats"
          className={cn(
            "flex w-64 shrink-0 flex-col gap-3 border-r bg-background p-3 max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:z-10",
            !isListOpen && "max-md:hidden",
          )}
        >
          <ChatList
            chats={chat.chats}
            chatId={chat.chatId}
            onOpen={(id) => {
              chat.open(id);
              setIsListOpen(false);
            }}
            onDelete={chat.remove}
          />
        </nav>

        <main className="flex min-w-0 flex-1 flex-col">
          {/* The reversed column keeps the newest message in view */}
          <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-4">
            <div className="mx-auto w-full max-w-3xl flex-1 space-y-6 py-8">
              {chat.messages.length === 0 && (
                <h1 className="pt-[20vh] text-center text-3xl font-semibold tracking-tight text-balance">
                  What do you want to know?
                </h1>
              )}
              {chat.messages.map(({ role, content }, index) =>
                role === "user" ? (
                  <p
                    key={index}
                    className="ml-auto w-fit max-w-[85%] rounded-2xl bg-muted px-4 py-2.5 wrap-anywhere whitespace-pre-wrap"
                  >
                    {content}
                  </p>
                ) : content ? (
                  <Streamdown key={index}>{content}</Streamdown>
                ) : (
                  <p
                    key={index}
                    role="status"
                    className="animate-pulse text-muted-foreground"
                  >
                    Thinking…
                  </p>
                ),
              )}
            </div>
          </div>

          <div className="px-4 pb-4">
            <div className="mx-auto max-w-3xl space-y-2">
              {chat.error && (
                <p role="alert" className="text-sm text-destructive">
                  {chat.error}
                </p>
              )}
              <MessageBox
                isAnswering={chat.isAnswering}
                onSend={chat.send}
                onStop={chat.stop}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
