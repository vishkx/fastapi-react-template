import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Chat } from "@/lib/api";
import { cn } from "@/lib/utils";

type Props = {
  chats: Chat[];
  chatId: number | null;
  onOpen: (id: number | null) => void;
  onDelete: (id: number) => void;
};

export function ChatList({ chats, chatId, onOpen, onDelete }: Props) {
  return (
    <>
      <Button variant="outline" size="lg" onClick={() => onOpen(null)}>
        <Plus /> New chat
      </Button>
      <ul className="-mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto p-1">
        {chats.map(({ id, title }) => (
          <li key={id} className="group flex items-center">
            <Button
              variant="ghost"
              className={cn(
                "min-w-0 flex-1 justify-start",
                id === chatId && "bg-muted",
              )}
              aria-current={id === chatId}
              onClick={() => onOpen(id)}
            >
              <span className="truncate">{title}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100"
              aria-label={`Delete chat: ${title}`}
              onClick={() => {
                if (confirm(`Delete "${title}"?`)) onDelete(id);
              }}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
