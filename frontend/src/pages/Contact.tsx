"use client";

import { useState } from "react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "", rating: undefined as number | undefined });
  const [msg, setMsg] = useState("");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/feedback/", form);
      setMsg("Thank you for your feedback!");
      setForm({ name: "", email: "", message: "", rating: undefined });
    } catch (err: any) {
      if (err.response?.status === 401) {
        setMsg("Please sign in to send feedback.");
      } else {
        setMsg(err.response?.data?.detail || "Failed to send feedback");
      }
    }
  };

  return (
    <div className="px-4 py-12 md:px-8 max-w-3xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Contact &amp; Feedback</h1>
          <p className="text-muted-foreground">Have a question or suggestion? We'd love to hear from you.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="col-span-2">
          <Card>
            <CardContent className="p-6">
              <form onSubmit={send} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label>Message</Label><Textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} /></div>
                <div className="space-y-2"><Label>Rating (optional)</Label><div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <Button type="button" key={r} variant={form.rating === r ? "default" : "outline"} size="sm" onClick={() => setForm({ ...form, rating: r })}>{r}</Button>
                  ))}
                </div></div>
                {msg && (
                  <div className={`text-sm ${msg.toLowerCase().includes("failed") || msg.toLowerCase().includes("sign in") ? "text-destructive" : "text-emerald-600"}`}>{msg}</div>
                )}
                <Button type="submit" className="w-full">Send Message</Button>
              </form>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-2 space-y-6">
          <ContactCard icon={Mail} title="Email" text="contact@nutriaware.example" />
          <ContactCard icon={Phone} title="Phone" text="+91 80000 00000" />
          <ContactCard icon={MapPin} title="Office" text="Bengaluru, Karnataka, India" />
          <Card>
            <CardHeader><CardTitle>Medical Disclaimer</CardTitle></CardHeader>
            <CardContent className="p-4 text-sm text-muted-foreground leading-relaxed">
              NutriAware provides general nutrition education only and is not a substitute for professional medical
              advice, diagnosis, or treatment. Always consult a qualified healthcare provider for personal health concerns.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ContactCard({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return (
    <Card className="p-4">
      <CardContent className="flex gap-3">
        <Icon className="h-5 w-5 text-primary shrink-0" />
        <div>
          <div className="text-sm font-medium text-foreground">{title}</div>
          <div className="text-sm text-muted-foreground">{text}</div>
        </div>
      </CardContent>
    </Card>
  );
}
