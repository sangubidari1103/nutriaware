"use client";

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/input";

export default function FoodDetail() {
  const { id } = useParams<{ id: string }>();
  const [food, setFood] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/foods/${id}`);
        setFood(res.data);
      } catch {}
      setLoading(false);
    };
    if (id) load();
  }, [id]);

  if (loading) return <div className="py-10 text-center">Loading...</div>;
  if (!food) return <div className="py-10 text-center">Food not found.</div>;

  return (
    <div className="px-4 py-12 md:px-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/foods" className="text-sm text-muted-foreground hover:text-primary">&larr; Back to foods</Link>
        <span className="text-xs text-muted-foreground">/</span>
        <span className="text-sm font-medium text-foreground">{food.name}</span>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{food.name}</CardTitle>
          <Badge variant="outline">{food.is_vegetarian ? "Vegetarian" : "Non-Vegetarian"}</Badge>
          <span className="text-xs text-muted-foreground">{food.serving_size} · Source: {food.source}</span>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4">
          <NutrientRow label="Calories" value={`${Math.round(food.calories)} kcal`} />
          <NutrientRow label="Protein" value={`${food.protein_g} g`} />
          <NutrientRow label="Carbohydrates" value={`${food.carbs_g} g`} />
          <NutrientRow label="Fat" value={`${food.fat_g} g`} />
          <NutrientRow label="Fibre" value={`${food.fibre_g} g`} />
          <NutrientRow label="Sugar" value={`${food.sugar_g} g`} />
          <NutrientRow label="Sodium" value={`${food.sodium_mg} mg`} />
          <NutrientRow label="Calcium" value={`${food.calcium_mg} mg`} />
          <NutrientRow label="Iron" value={`${food.iron_mg} mg`} />
          <NutrientRow label="Vitamin C" value={`${food.vitamin_c_mg} mg`} />
        </CardContent>
      </Card>
      <div className="text-sm text-muted-foreground">
        Values are indicative estimates from ICMR/NIN food composition tables and may vary by variety and preparation.
      </div>
    </div>
  );
}

function NutrientRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between p-2 border-b border-input last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
