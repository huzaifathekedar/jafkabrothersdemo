import { useEffect, useRef, useState } from "react";
import { MessageSquare, X, Send , Loader2 } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSiteSettings } from "@/components/site/useSiteSettings";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  message: z.string().trim().min(2, "Please enter a message").max(2000),
});

type Msg = { from: "agent" | "you"; text: string };

export function LiveChat() {
  const s = useSiteSettings();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: "agent",
      text: "Hello! You're chatting with the JAFKA Brothers export desk. Tell us what you need — gloves type, quantity and destination — and we'll reply by email.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const parsed = schema.safeParse(
      Object.fromEntries(new FormData(formEl)) as Record<string, string>,
    );
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    const d = parsed.data;
    setSubmitting(true);
    const { error } = await supabase.from("inquiries").insert({
      type: "chat",
      name: d.name,
      email: d.email,
      message: d.message,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Message could not be sent. Please try WhatsApp or email.");
      return;
    }
    setMessages((prev) => [
      ...prev,
      { from: "you", text: d.message },
      {
        from: "agent",
        text: `Thanks ${d.name}! Our team has your message and will reply to ${d.email} within one business day. For an instant response, use WhatsApp.`,
      },
    ]);
    setSent(true);
    formEl.reset();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close live chat" : "Open live chat"}
        className="fixed bottom-24 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lift transition-transform hover:scale-105"
      >
        {open ? <X className="h-6 w-6" aria-hidden /> : <MessageSquare className="h-6 w-6" aria-hidden />}
      </button>

      {open ? (
        <div className="fixed bottom-40 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-md border border-border bg-card shadow-lift">
          <div className="bg-ink px-4 py-3 text-ink-foreground">
            <p className="font-display text-sm font-semibold">Chat with our export desk</p>
            <p className="text-xs opacity-75">{s.working_hours}</p>
          </div>

          <div className="max-h-56 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-md px-3 py-2 text-sm ${
                  m.from === "agent"
                    ? "bg-muted text-foreground"
                    : "ml-auto bg-primary text-primary-foreground"
                }`}
              >
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {sent ? (
            <div className="border-t border-border p-4">
              <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-3 border-t border-border p-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="chat-name" className="text-xs">
                    Name
                  </Label>
                  <Input id="chat-name" name="name" required maxLength={100} className="mt-1 h-9" />
                </div>
                <div>
                  <Label htmlFor="chat-email" className="text-xs">
                    Email
                  </Label>
                  <Input
                    id="chat-email"
                    name="email"
                    type="email"
                    required
                    maxLength={255}
                    className="mt-1 h-9"
                  />
                </div>
              </div>
              <Textarea
                name="message"
                rows={3}
                required
                maxLength={2000}
                placeholder="How can we help?"
                aria-label="Message"
              />
              <Button type="submit" size="sm" disabled={submitting} className="w-full">
                <Send className="mr-2 h-4 w-4" aria-hidden />
                {submitting ? (
                  <>
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" aria-hidden /> Sending…
                  </>
                ) : (
                  "Send message"
                )}
              </Button>
            </form>
          )}
        </div>
      ) : null}
    </>
  );
}
