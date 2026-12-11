"use client";

import { useEffect, useState } from "react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/input";
import { Scale, List } from "lucide-react";

export default function FoodComparison() {
  const [foods, setFoods] = useState<any[]>([]);
  const [a, setA] = useState<number | null>(null);
  const [b, setB] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/foods/?limit=100").then((r) => { setFoods(r.data); setLoading(false); });
  }, []);

  const fa = foods.find((f) => f.id === a);
  const fb = foods.find((f) => f.id === b);

  return (
    <div className="px-4 py-10 md:px-12 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Food Comparison</h1>
          <p className="text-muted-foreground">Compare two Indian foods side by side.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <FoodPicker label="Food A" foods={foods} value={a} onChange={v => setA(v ? Number(v) : null)} />
        <FoodPicker label="Food B" foods={foods} value={b} onChange={v => setB(v ? Number(v) : null)} />
      </div>

      {fa && fb && (
        <Card>
          <CardHeader><CardTitle>Comparison</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-input">
                  <th className="text-left p-3 text-muted-foreground">Nutrient (per serving)</th>
                  <th className="text-left p-3 text-muted-foreground">{fa.name}</th>
                  <th className="text-left p-3 text-muted-foreground">{fb.name}</th>
                </tr>
              </thead>
              <tbody>
                <CompRow label="Calories" v1={fa.calories} v2={fb.calories} unit="kcal" />
                <CompRow label="Protein" v1={fa.protein_g} v2={fb.protein_g} unit="g" />
                <CompRow label="Carbohydrates" v1={fa.carbs_g} v2={fb.carbs_g} unit="g" />
                <CompRow label="Fat" v1={fa.fat_g} v2={fb.fat_g} unit="g" />
                <CompRow label="Fibre" v1={fa.fibre_g} v2={fb.fibre_g} unit="g" />
                <CompRow label="Sugar" v1={fa.sugar_g} v2={fb.sugar_g} unit="g" />
                <CompRow label="Sodium" v1={fa.sodium_mg} v2={fb.sodium_mg} unit="mg" />
                <CompRow label="Calcium" v1={fa.calcium_mg} v2={fb.calcium_mg} unit="mg" />
                <CompRow label="Iron" v1={fa.iron_mg} v2={fb.iron_mg} unit="mg" />
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
      {!fa && a && <div className="text-sm text-muted-foreground">Select Food A.</div>}
      {!fb && b && <div className="text-sm text-muted-foreground">Select Food B.</div>}
    </div>
  );
}

function FoodPicker({ label, foods, value, onChange }: { label: string; foods: any[]; value: number | null; onChange: (v: string) => void }) {
  return (
    <Card>
      <CardHeader><CardTitle>{label}</CardTitle></CardHeader>
      <CardContent className="p-4">
        <div className="space-y-2">
          <Select value={value != null ? String(value) : undefined} onValueChange={onChange}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Select a food" /></SelectTrigger>
            <SelectContent>
              {foods.map((f) => (
                <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}

function CompRow({ label, v1, v2, unit }: { label: string; v1: number; v2: number; unit: string }) {
  const highlight = v1 > v2 ? "0" : v2 > v1 ? "2" : "1";
  return (
    <tr className="border-b border-input/50">
      <td className="p-3 text-muted-foreground">{label}</td>
      <td className={`p-3 font-medium ${highlight === "0" ? "bg-primary/15 text-primary" : ""}`}>{v1} {unit}</td>
      <td className={`p-3 font-medium ${highlight === "2" ? "bg-primary/15 text-primary" : ""}`}>{v2} {unit}</td>
    </tr>
  );
}
