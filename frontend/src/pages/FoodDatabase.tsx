"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/input";
import { Search, Filter, Apple, Leaf, Shield } from "lucide-react";

const CAT_ICONS: Record<string, React.ElementType> = { grains: Leaf, dairy: Apple, proteins: Apple, "fruits_vegetables": Apple };

export default function FoodDatabase() {
  const [lang] = useState<Language>(getStoredLanguage());
  const [foods, setFoods] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [veg, setVeg] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [fRes, cRes] = await Promise.all([api.get("/foods/"), api.get("/foods/categories")]);
        setFoods(fRes.data);
        setCategories(cRes.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const filtered = foods.filter((f: any) => {
    if (q && !f.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (cat && f.category?.slug !== cat) return false;
    if (veg !== null && f.is_vegetarian !== veg) return false;
    return true;
  });

  return (
    <div className="px-4 py-12 md:px-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Indian Food Database</h1>
          <p className="text-muted-foreground">Search traditional Indian foods with nutrition values per serving.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-end">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={t(lang, "food.search")} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <div className="relative w-full md:w-64">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <SelectF label="Category" value={cat ?? ""} options={categories.map((c: any) => ({ label: c.name, value: c.slug }))} onChange={setCat} />
        </div>
        <div className="flex gap-2">
          <Button variant={veg === true ? "default" : "outline"} size="sm" onClick={() => setVeg(true)}>Vegetarian</Button>
          <Button variant={veg === false ? "destructive" : "outline"} size="sm" onClick={() => setVeg(false)}>Non-Veg</Button>
          <Button variant="outline" size="sm" onClick={() => setVeg(null)}>All</Button>
        </div>
      </div>

      <Separator />
      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
        {loading ? (
          <div className="col-span-3 h-64 rounded-xl bg-muted animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">No foods found.</div>
        ) : (
          filtered.map((f: any) => (
            <Card key={f.id} className="h-full cursor-pointer" onClick={() => {}}>
              <CardContent className="p-4 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <CardTitle className="text-base">{f.name}</CardTitle>
                  <BadgeF variant={f.is_vegetarian ? "success" : "default"}>{f.is_vegetarian ? "Veg" : "Non-Veg"}</BadgeF>
                </div>
                <div className="text-xs text-muted-foreground mb-3">{f.serving_size} · {f.source}</div>
                <div className="flex gap-4 text-sm font-medium mb-1">
                  <span className="text-foreground">{Math.round(f.calories)} kcal</span>
                  <span className="text-muted-foreground">{f.protein_g}g P</span>
                  <span className="text-muted-foreground">{f.carbs_g}g C</span>
                  <span className="text-muted-foreground">{f.fat_g}g F</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link to={`/foods/${f.id}`} className="w-full text-center text-sm text-primary font-medium hover:underline">
                  View details
                </Link>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function SelectF({ label, value, options, onChange }: { label: string; value: string; options: any[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <div className="relative">
      <div className="flex items-center gap-2 border border-input rounded-md bg-background px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-ring cursor-pointer" onClick={() => setOpen(!open)}>
        <span className="text-muted-foreground text-[10px] uppercase">{label}</span>
        <span className="text-foreground truncate">{options.find((o) => o.value === value)?.label || value}</span>
        <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
      </div>
      {open && (
        <div className="absolute z-20 mt-1 w-full border border-input rounded-md bg-popover shadow-lg text-popover-foreground max-h-60 overflow-auto py-1">
          {options.map((o) => (
            <div key={o.value} onClick={() => { onChange(o.value); setOpen(false); }} className="px-4 py-2 text-sm cursor-pointer hover:bg-accent">
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BadgeF({ variant, children }: { variant: string; children: React.ReactNode }) {
  const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold";
  const v: Record<string, string> = {
    default: "border-transparent bg-primary text-primary-foreground",
    success: "border-transparent bg-emerald-100 text-emerald-900",
  };
  return <div className={base + " " + v[variant]}>{children}</div>;
}
