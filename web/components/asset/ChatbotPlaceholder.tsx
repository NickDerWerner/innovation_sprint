"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Sparkles } from "lucide-react";

export function ChatbotPlaceholder() {
  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Chatbot</h2>
          <p className="text-xs text-muted-foreground">always here</p>
        </div>
      </div>

      <div className="mt-4 flex-1 rounded-md border border-dashed border-border" />

      <form
        className="mt-4 flex items-center gap-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <Input placeholder="Ask about this asset…" disabled />
        <Button type="submit" size="icon" disabled>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
}
