"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Flame, Leaf, Apple, Shield, GraduationCap, Bot, BarChart3, Coffee } from "lucide-react";

const CATS = [
  { name: "Proteins", icon: Leaf, desc: "Building blocks for growth and repair" },
  { name: "Carbohydrates", icon: Flame, desc: "Primary energy for your body" },
  { name: "Fats", icon: Shield, desc: "Essential for hormones and cells" },
  { name: "Vitamins & Minerals", icon: Apple, desc: "Micronutrients for immunity" },
];

const FOOD_PHOTOS: { match: RegExp; url: string }[] = [
  { match: /\bpoha\b/i, url: "https://commons.wikimedia.org/wiki/Special:FilePath/Poha,_a_snack_made_of_flattened_rice.jpg?width=400" },
  { match: /\bidli\b/i, url: "https://commons.wikimedia.org/wiki/Special:FilePath/Idli_Sambar.JPG?width=400" },
  { match: /\bdosa\b/i, url: "https://commons.wikimedia.org/wiki/Special:FilePath/Masala_Dosa_cooked_at_home.jpg?width=400" },
  { match: /\bchapati\b|\broti\b/i, url: "https://commons.wikimedia.org/wiki/Special:FilePath/Chapati.jpg?width=400" },
  { match: /\bragi\b|\bmillet\b/i, url: "https://commons.wikimedia.org/wiki/Special:FilePath/Food_grain_finger_millet.jpg?width=400" },
  { match: /\brice\b/i, url: "https://commons.wikimedia.org/wiki/Special:FilePath/Cooked_white_rice.jpg?width=400" },
];

function getFoodPhoto(name: string): string {
  const found = FOOD_PHOTOS.find((p) => p.match.test(name));
  return found ? found.url : "https://commons.wikimedia.org/wiki/Special:FilePath/Cooked_white_rice.jpg?width=400";
}

export default function Home() {
  const [lang] = useState<Language>(getStoredLanguage());
  const [articles, setArticles] = useState<any[]>([]);
  const [foods, setFoods] = useState<any[]>([]);
  const [tip, setTip] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [aRes, fRes] = await Promise.all([api.get("/articles/?limit=6&featured=true"), api.get("/foods/?limit=6")]);
        setArticles(aRes.data);
        setFoods(fRes.data);
        setTip("Include a protein source like dal, paneer, curd or eggs in every meal to support muscle health.");
      } catch {
        setArticles([]);
        setFoods([]);
        setTip("Eat a variety of colorful fruits and vegetables every day.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <section className="relative overflow-hidden">
      {/* Hero */}
      <div className="relative px-4 py-12 md:px-8 lg:px-12 bg-[#f7f5f0] dark:bg-[#1a1a16]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center md:text-left max-w-3xl md:max-w-none lg:max-w-4xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              🇮🇳 Indian nutrition focus
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground leading-tight mb-6">
              {t(lang, "home.hero_title")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg md:max-w-none leading-relaxed">
              {t(lang, "home.hero_sub")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/nutrition-library" className="Button-as-a">
                <Button size="lg">{t(lang, "home.explore")}</Button>
              </Link>
              <Link to="/calculators" className="Button-as-a">
                <Button variant="outline" size="lg">Health Calculators</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Daily tip */}
      <div className="px-4 py-8 md:px-8">
        <div className="max-w-6xl mx-auto bg-card border border-input rounded-xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center gap-4">
          <Coffee className="w-10 h-10 text-primary shrink-0" />
          <div>
            <h3 className="font-semibold text-foreground">{t(lang, "home.daily_tip")}</h3>
            <p className="text-sm text-muted-foreground">{tip}</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-8 md:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Input
              placeholder={t(lang, "home.search_placeholder")}
              className="pl-10"
            />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 py-12 md:px-8 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-serif text-2xl font-bold text-foreground mb-8">Explore Nutrition</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {CATS.map((c, i) => (
              <Link key={c.name} to="/nutrition-library" className="block">
                <Card className="h-32 flex flex-col justify-center p-4 hover:shadow-md transition text-center group">
                  <div className={`w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3 text-primary group-hover:scale-110 transition`}>
                    <c.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{c.name}</CardTitle>
                  <CardDescription className="text-xs">{c.desc}</CardDescription>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Featured articles */}
      <div className="px-4 py-12 md:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-6">
            <h2 className="font-serif text-2xl font-bold text-foreground">{t(lang, "home.featured_articles")}</h2>
            <Link to="/articles" className="text-sm text-primary hover:underline">{t(lang, "common.read_more")}</Link>
          </div>
          {loading ? (
            <div className="grid md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {articles.map((a: any) => (
                <Card key={a.id} className="h-full flex flex-col">
                  <CardContent className="flex-grow">
                    <CardTitle className="text-base">{a.title}</CardTitle>
                    <p className="text-sm text-muted-foreground line-clamp-2">{a.summary || ""}</p>
                  </CardContent>
                  <CardFooter className="pt-4">
                    <Link to={`/articles/${a.slug}`} className="text-sm text-primary font-medium hover:underline">
                      Read more
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Indian foods */}
      <div className="px-4 py-12 md:px-8 bg-[#f7f5f0] dark:bg-[#161614]">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-serif text-2xl font-bold text-foreground mb-8">{t(lang, "home.indian_foods")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {foods.map((f: any) => (
              <Link key={f.id} to={`/foods/${f.id}`} className="block group">
                <Card className="h-full overflow-hidden flex flex-col text-center hover:shadow-md transition">
                  <div className="h-28 w-full overflow-hidden bg-muted">
                    <img
                      src={f.image_url || getFoodPhoto(f.name)}
                      alt={f.name}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-3 flex flex-col justify-between flex-grow">
                    <CardTitle className="text-sm font-medium line-clamp-2">{f.name}</CardTitle>
                    <CardDescription className="text-xs mt-1">{Math.round(f.calories)} kcal / 100g</CardDescription>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Tools */}
      <div className="px-4 py-12 md:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-serif text-2xl font-bold text-foreground mb-8">Interactive Health Tools</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <ToolCard icon={Shield} title="BMI Calculator" desc="Check your body mass index" to="/calculators" />
            <ToolCard icon={Coffee} title="Calorie Estimator" desc="Estimate daily energy needs" to="/calculators" />
            <ToolCard icon={Leaf} title="Water Intake" desc="Daily hydration guide" to="/calculators" />
          </div>
        </div>
      </div>

      {/* AI + Quiz */}
      <div className="px-4 py-12 md:px-8 bg-card border-t">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-serif text-xl font-bold text-foreground mb-3">{t(lang, "home.ai_assistant")}</h3>
            <p className="text-sm text-muted-foreground mb-4">Ask nutrition questions in simple language.</p>
            <Link to="/ai-assistant" className="text-sm text-primary font-medium hover:underline">Try the assistant →</Link>
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-foreground mb-3">{t(lang, "home.quiz")}</h3>
            <p className="text-sm text-muted-foreground mb-4">Test your nutrition knowledge.</p>
            <Link to="/quiz" className="text-sm text-primary font-medium hover:underline">Take a quiz →</Link>
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="px-4 py-12 md:px-8 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-xl font-bold mb-3">{t(lang, "home.newsletter")}</h3>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Input placeholder={t(lang, "home.newsletter_placeholder")} className="w-full sm:w-72 bg-background text-foreground" />
            <Button variant="secondary">{t(lang, "common.save")}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ToolCard({ icon: Icon, title, desc, to }: { icon: React.ElementType; title: string; desc: string; to: string }) {
  return (
    <Link to={to} className="block">
      <Card className="h-32 flex flex-col justify-between p-5 hover:shadow-md transition">
        <div>
          <Icon className="h-5 w-5 text-primary mb-3" />
          <h3 className="font-semibold text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground mt-1">{desc}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-primary mt-2" />
      </Card>
    </Link>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}
