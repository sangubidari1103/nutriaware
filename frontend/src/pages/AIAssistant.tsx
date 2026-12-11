"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { api } from "@/api";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Bot, Send, RotateCw } from "lucide-react";

const SUGGESTIONS = [
  "What is protein and why do I need it?",
  "Suggest a balanced Indian vegetarian meal.",
  "Is brown rice healthier than white rice?",
  "How can I increase iron in my diet?",
  "Explain food labels in simple terms.",
];

export default function AIAssistant() {
  const [lang] = useState<Language>(getStoredLanguage());
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [convId, setConvId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setInput("");
    setLoading(true);
    setErr(null);
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    try {
      const res = await api.post("/ai/chat", { message: userMsg, conversation_id: convId });
      const data = res.data;
      if (convId === null) setConvId(data.conversation_id ?? convId);
      setMessages((prev) => [...prev, { role: "assistant", content: data.content || "(no response)" }]);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setErr("Please sign in to chat with the AI Nutrition Assistant.");
      } else {
        setErr(err.response?.data?.detail || "AI assistant unavailable.");
      }
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setMessages([]);
    setConvId(null);
  };

  return (
    <div className="px-4 py-8 md:px-12 max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">AI Nutrition Assistant</h1>
          <p className="text-muted-foreground">General nutrition education — not a substitute for medical advice.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={clear}><RotateCw className="h-4 w-4 mr-1" /> New chat</Button>
        </div>
      </div>

      <div className="border border-input rounded-xl bg-card flex flex-col h-[600px]">
        <div className="p-4 border-b border-input flex justify-between items-center">
          <span className="flex items-center gap-2 text-sm font-medium"><Bot className="h-5 w-5 text-primary" /> Assistant</span>
          <span className="text-xs text-muted-foreground">Nemotron AI</span>
        </div>
        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground text-sm">
              Start by asking a nutrition question.
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`rounded-xl p-3 max-w-[80%] ${
                m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
              }`}>
                {m.role === "assistant" ? <MarkdownText text={m.content} /> : <span>{m.content}</span>}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3"><div className="bg-muted rounded-xl p-3 w-24 animate-pulse" /></div>
          )}
          <div ref={endRef} />
        </div>
        <form onSubmit={send} className="p-4 border-t border-input flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t(lang, "ai.ask")} className="flex-1" disabled={loading} />
          <Button type="submit" disabled={loading}>{loading ? "..." : <Send className="h-4 w-4" />}</Button>
        </form>
      </div>

      {err && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm">{err}</div>}

      <div className="rounded-xl border border-input bg-muted/50 p-6">
        <h3 className="font-semibold mb-3">Suggested questions</h3>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <Button key={s} variant="outline" size="sm" onClick={() => { setInput(s); send(); }}>{s}</Button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          <strong>Safety:</strong> This assistant provides general nutrition education. It does not diagnose, prescribe,
          or replace a qualified doctor or dietitian. For pregnancy, children, chronic conditions, or eating disorders,
          please consult a healthcare professional.
        </CardContent>
      </Card>
    </div>
  );
}

function MarkdownText({ text }: { text: string }) {
  // Very simple markdown: bold, line breaks
  const html = text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br />");
  return <div className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
}
