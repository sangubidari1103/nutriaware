"use client";

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/api";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Clock, User } from "lucide-react";

export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/articles/${slug}`).then((r) => { setArticle(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="py-10 text-center">Loading...</div>;
  if (!article) return <div className="py-10 text-center">Article not found.</div>;

  return (
    <div className="px-4 py-10 md:px-12 max-w-3xl mx-auto space-y-6">
      <Link to="/articles" className="text-sm text-primary hover:underline">&larr; Back to articles</Link>
      <Card>
        <CardContent className="p-6 md:p-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-xs font-medium text-primary uppercase tracking-wider">{article.category?.name || "General"}</span>
              <h1 className="font-serif text-3xl font-bold text-foreground mt-1 mb-3">{article.title}</h1>
              <p className="text-muted-foreground">{article.summary || ""}</p>
            </div>
            <div className="text-right text-xs text-muted-foreground space-y-1">
              <div className="flex items-center gap-1"><Clock className="h-3 w-3" /> {article.last_reviewed_at || "Reviewed"}</div>
              <div className="flex items-center gap-1"><User className="h-3 w-3" /> {article.author?.full_name || "NutriAware Team"}</div>
            </div>
          </div>
          <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
            {article.content.split("\n\n").map((p: string, i: number) => (
              <p key={i} className="mb-4">{p}</p>
            ))}
          </div>
          {article.reference && (
            <div className="mt-6 pt-4 border-t border-input text-xs text-muted-foreground">
              <strong>Reference:</strong> {article.reference}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
