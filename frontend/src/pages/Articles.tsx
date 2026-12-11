"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Mail, BookOpen } from "lucide-react";

export default function Articles() {
  const [lang] = useState<Language>(getStoredLanguage());
  const [articles, setArticles] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/articles/?limit=100").then((r) => { setArticles(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = articles.filter((a: any) => a.title.toLowerCase().includes(q.toLowerCase()) || (a.summary || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="px-4 py-12 md:px-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Articles &amp; Blog</h1>
          <p className="text-muted-foreground">Read evidence-based nutrition articles.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={t(lang, "common.search")} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </div>

      {loading ? (
        <div className="h-96 rounded-xl bg-muted animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No articles found.</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {filtered.map((a: any) => (
            <Card key={a.id} className="h-full flex flex-col">
              <CardContent className="flex-grow">
                <CardTitle className="text-base">{a.title}</CardTitle>
                <p className="text-sm text-muted-foreground line-clamp-3">{a.summary || ""}</p>
                {a.reference && <p className="text-xs text-muted-foreground mt-2">Reference: {a.reference}</p>}
              </CardContent>
              <CardFooter className="pt-4">
                <Link to={`/articles/${a.slug}`} className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                  Read article <BookOpen className="h-3 w-3" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
