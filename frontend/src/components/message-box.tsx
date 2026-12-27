import { useState, type KeyboardEvent } from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  isAnswering: boolean;
  onSend: (text: string) => Promise<boolean>;
  onStop: () => void;
};

export function MessageBox({ isAnswering, onSend, onStop }: Props) {
  const [text, setText] = useState("");

  const send = async () => {
    if (isAnswering || !text.trim()) return;
    setText("");
    // Puts the text back if there was no answer
    if (!(await onSend(text.trim()))) setText((newer) => newer || text);
  };

  const handleKey = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <form
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <Textarea
        autoFocus
        aria-label="Message"
        placeholder="Message"
        className="max-h-48 min-h-14 resize-none py-4 pr-14"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKey}
      />
      {isAnswering ? (
        <Button
          type="button"
          size="icon-lg"
          className="absolute right-2.5 bottom-2.5"
          aria-label="Stop"
          onClick={onStop}
        >
          <Square className="fill-current" />
        </Button>
      ) : (
        <Button
          type="submit"
          size="icon-lg"
          className="absolute right-2.5 bottom-2.5"
          aria-label="Send"
          disabled={!text.trim()}
        >
          <ArrowUp />
        </Button>
      )}
    </form>
  );
}
