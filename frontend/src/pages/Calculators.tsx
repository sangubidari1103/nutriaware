"use client";

import { useState } from "react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Flame, Leaf, Shield, Droplet } from "lucide-react";

type Tab = "bmi" | "calories" | "macros" | "water";

export default function Calculators() {
  const [tab, setTab] = useState<Tab>("bmi");
  const [res, setRes] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "bmi", label: "BMI Calculator", icon: Flame },
    { id: "calories", label: "Calorie Estimator", icon: Leaf },
    { id: "macros", label: "Macronutrients", icon: Shield },
    { id: "water", label: "Water Intake", icon: Droplet },
  ];

  return (
    <div className="px-4 py-12 md:px-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-2">
        <h2 className="font-serif text-2xl font-bold text-foreground">Health Calculators</h2>
        <p className="text-sm text-muted-foreground">Estimates only — not medical advice.</p>
      </div>
      <div className="flex gap-2 border-b border-input pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setRes(null); setErr(null); }}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium transition ${
              tab === t.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-primary"
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "bmi" && <BMICalculator onResult={setRes} onError={setErr} />}
      {tab === "calories" && <CalorieCalculator onResult={setRes} onError={setErr} />}
      {tab === "macros" && <MacroCalculator onResult={setRes} onError={setErr} />}
      {tab === "water" && <WaterCalculator onResult={setRes} onError={setErr} />}

      {err && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm">{err}</div>}
      {res && <ResultCard tab={tab} res={res} />}
    </div>
  );
}

function BMICalculator({ onResult, onError }: { onResult: (r: any) => void; onError: (e: string) => void }) {
  const [w, setW] = useState("");
  const [h, setH] = useState("");
  const calc = async () => {
    onError("");
    try {
      const r = await api.post("/calculators/bmi", { weight_kg: parseFloat(w), height_cm: parseFloat(h) });
      onResult(r.data);
    } catch { onError("Enter valid weight and height."); }
  };
  return (
    <Card>
      <CardHeader><CardTitle>BMI Calculator</CardTitle><CardDescription>Body Mass Index for adults.</CardDescription></CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label>Weight (kg)</Label><Input value={w} onChange={(e) => setW(e.target.value)} /></div>
        <div className="space-y-2"><Label>Height (cm)</Label><Input value={h} onChange={(e) => setH(e.target.value)} /></div>
        <Button onClick={calc} className="col-span-2 md:col-span-auto">Calculate BMI</Button>
      </CardContent>
    </Card>
  );
}

function CalorieCalculator({ onResult, onError }: { onResult: (r: any) => void; onError: (e: string) => void }) {
  const [age, setAge] = useState("");
  const [h, setH] = useState("");
  const [w, setW] = useState("");
  const [gender, setGender] = useState("male");
  const [activity, setActivity] = useState("moderate");
  const calc = async () => {
    onError("");
    try {
      const r = await api.post("/calculators/calories", { age: parseInt(age), height_cm: parseFloat(h), weight_kg: parseFloat(w), gender, activity_level: activity });
      onResult(r.data);
    } catch { onError("Enter valid details."); }
  };
  return (
    <Card>
      <CardHeader><CardTitle>Daily Calorie Estimator</CardTitle><CardDescription>Mifflin-St Jeor equation estimate.</CardDescription></CardHeader>
      <CardContent className="grid md:grid-cols-3 gap-4">
        <div className="space-y-2"><Label>Age</Label><Input value={age} onChange={(e) => setAge(e.target.value)} /></div>
        <div className="space-y-2"><Label>Height (cm)</Label><Input value={h} onChange={(e) => setH(e.target.value)} /></div>
        <div className="space-y-2"><Label>Weight (kg)</Label><Input value={w} onChange={(e) => setW(e.target.value)} /></div>
        <div className="space-y-2"><Label>Gender</Label><Select value={gender} onValueChange={setGender}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label>Activity</Label><Select value={activity} onValueChange={setActivity}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="sedentary">Sedentary</SelectItem><SelectItem value="light">Light</SelectItem><SelectItem value="moderate">Moderate</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="very_active">Very Active</SelectItem></SelectContent></Select></div>
        <Button onClick={calc} className="col-span-3 md:col-span-auto">Estimate Calories</Button>
      </CardContent>
    </Card>
  );
}

function MacroCalculator({ onResult, onError }: { onResult: (r: any) => void; onError: (e: string) => void }) {
  const [cal, setCal] = useState("");
  const calc = async () => {
    onError("");
    try {
      const r = await api.post("/calculators/macros", { total_calories: parseFloat(cal) });
      onResult(r.data);
    } catch { onError("Enter valid calories."); }
  };
  return (
    <Card>
      <CardHeader><CardTitle>Macronutrient Calculator</CardTitle><CardDescription>Default 15% protein, 55% carbs, 30% fat.</CardDescription></CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label>Total daily calories</Label><Input value={cal} onChange={(e) => setCal(e.target.value)} /></div>
        <Button onClick={calc} className="col-span-2 md:col-span-auto">Calculate Macros</Button>
      </CardContent>
    </Card>
  );
}

function WaterCalculator({ onResult, onError }: { onResult: (r: any) => void; onError: (e: string) => void }) {
  const [w, setW] = useState("");
  const calc = async () => {
    onError("");
    try {
      const r = await api.post("/calculators/water", { weight_kg: parseFloat(w) });
      onResult(r.data);
    } catch { onError("Enter valid weight."); }
  };
  return (
    <Card>
      <CardHeader><CardTitle>Water Intake Estimator</CardTitle><CardDescription>General guideline ~35 ml/kg body weight.</CardDescription></CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label>Weight (kg)</Label><Input value={w} onChange={(e) => setW(e.target.value)} /></div>
        <Button onClick={calc} className="col-span-2 md:col-span-auto">Estimate Water</Button>
      </CardContent>
    </Card>
  );
}

function ResultCard({ tab, res }: { tab: Tab; res: any }) {
  const title: Record<Tab, string> = { bmi: "Your BMI", calories: "Daily Calorie Estimate", macros: "Macronutrient Split", water: "Water Estimate" };
  return (
    <Card className="bg-primary text-primary-foreground">
      <CardHeader>
        <CardTitle>{title[tab]}</CardTitle>
        <CardDescription className="text-primary-foreground/80">Educational estimate only.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(res).map(([k, v]) => {
          const label = ["bmi", "bmr", "tdee"].includes(k.toLowerCase())
            ? k.toUpperCase()
            : k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          return (
            <div key={k} className="p-3 rounded-lg bg-primary-foreground/10 border border-primary-foreground/20">
              <div className="text-xs text-primary-foreground/80">{label}</div>
              <div className="text-2xl font-bold">{String(v)}</div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
