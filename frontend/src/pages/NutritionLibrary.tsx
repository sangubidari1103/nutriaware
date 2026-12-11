"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookOpen, Apple, Shield, Leaf, Flame, GraduationCap } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  macronutrients: Flame,
  micronutrients: Shield,
  vitamins: Apple,
  minerals: Leaf,
  indian_foods: GraduationCap,
  awareness: BookOpen,
};

const GROUPS = [
  { slug: "macronutrients", title: "Macronutrients", desc: "Proteins, carbs, fats and fibre" },
  { slug: "micronutrients", title: "Micronutrients", desc: "Vitamins and essential minerals" },
  { slug: "indian_foods", title: "Indian Foods", desc: "Traditional Indian dishes" },
  { slug: "awareness", title: "Health Awareness", desc: "Disease and wellness guides" },
];

export default function NutritionLibrary() {
  const [lang] = useState<Language>(getStoredLanguage());
  const [articles, setArticles] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [aRes, cRes] = await Promise.all([api.get("/articles/?limit=100"), api.get("/foods/categories")]);
        setArticles(aRes.data);
        setCategories(cRes.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const filtered = articles.filter((a: any) =>
    a.title.toLowerCase().includes(q.toLowerCase()) || (a.summary || "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="px-4 py-12 md:px-8 max-w-6xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Nutrition Library</h1>
          <p className="text-muted-foreground">Evidence-based nutrition education for Indian food habits.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Input placeholder={t(lang, "common.search")} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {loading ? (
        <div className="h-96 rounded-xl bg-muted animate-pulse" />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {GROUPS.map((g) => {
            const Icon = CATEGORY_ICONS[g.slug] || BookOpen;
            const groupArticles = filtered.filter((a: any) => {
              const catName = (a.category?.name || a.category_name || "").toLowerCase();
              if (catName) {
                if (g.slug === "micronutrients") {
                  return catName === "micronutrients" || catName === "vitamins" || catName === "minerals";
                }
                return a.category?.slug === g.slug || catName === g.title.toLowerCase();
              }
              if (a.category?.slug) return a.category.slug === g.slug;
              const text = `${a.title || ""} ${a.summary || ""}`.toLowerCase();
              if (g.slug === "macronutrients") return /protein|carb|fat|fibre|fiber|calorie/.test(text);
              if (g.slug === "micronutrients") return /vitamin|mineral|iron|calcium|zinc|micro/.test(text);
              if (g.slug === "indian_foods") return /indian|dal|rice|chapati|millet|breakfast|thali|curd/.test(text);
              return !/protein|carb|fat|fibre|fiber|calorie|vitamin|mineral|iron|calcium|zinc|micro|indian|dal|rice|chapati|millet|breakfast|thali|curd/.test(text);
            });
            return (
              <Card key={g.slug} className="h-full flex flex-col">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">{g.title}</CardTitle>
                  </div>
                  <CardDescription>{g.desc}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow space-y-3">
                  {groupArticles.length === 0 ? (
                    <div className="text-xs text-muted-foreground">No articles in this category yet.</div>
                  ) : groupArticles.slice(0, 4).map((a: any) => (
                    <Link key={a.id} to={`/articles/${a.slug}`} className="block">
                      <div className="p-3 rounded-lg border border-input hover:bg-accent transition cursor-pointer">
                        <div className="font-medium text-foreground">{a.title}</div>
                        <div className="text-xs text-muted-foreground mt-1">{a.summary || ""}</div>
                      </div>
                    </Link>
                  ))}
                  {groupArticles.length > 4 && (
                    <div className="text-xs text-primary font-medium cursor-pointer">+{groupArticles.length - 4} more</div>
                  )}
                </CardContent>
                <CardFooter>
                  <Link to={`/nutrition-library?category=${g.slug}`} className="text-sm text-primary hover:underline flex items-center gap-1">
                    Browse all <ArrowRight className="h-3 w-3" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}
