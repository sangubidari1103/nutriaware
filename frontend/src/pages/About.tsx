import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Heart, ShieldCheck, GraduationCap, Globe } from "lucide-react";

export default function About() {
  const [lang] = useState<Language>(getStoredLanguage());
  return (
    <div className="px-4 py-12 md:px-8 max-w-5xl mx-auto space-y-10">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-bold text-foreground mb-4">About NutriAware</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">{t(lang, "home.tagline")}</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <Feature icon={Heart} title="Evidence-Based" desc="Content grounded in ICMR, NIN and WHO guidance." />
        <Feature icon={ShieldCheck} title="Safe &amp; Trusted" desc="No medical claims. Always consult professionals." />
        <Feature icon={Globe} title="Multilingual" desc="English, Kannada and Hindi support." />
      </div>
      <div className="space-y-6">
        <h3 className="font-serif text-2xl font-bold text-foreground">Our Mission</h3>
        <p className="text-muted-foreground leading-relaxed">
          NutriAware helps students, working professionals, families and fitness enthusiasts eat smart and live
          healthy through practical, affordable Indian food guidance.
        </p>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <Card className="p-5">
      <CardContent className="flex gap-3">
        <Icon className="w-8 h-8 text-primary shrink-0" />
        <div>
          <h4 className="font-semibold text-foreground">{title}</h4>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </CardContent>
    </Card>
  );
}
