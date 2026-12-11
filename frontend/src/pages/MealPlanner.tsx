"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";

export default function MealPlanner() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [foods, setFoods] = useState<any[]>([]);
  const [newName, setNewName] = useState("");
  const [newDate, setNewDate] = useState("");
  const [pref, setPref] = useState("vegetarian");
  const [selFood, setSelFood] = useState<number | null>(null);
  const [selQty, setSelQty] = useState("");
  const [selMeal, setSelMeal] = useState("breakfast");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const fRes = await api.get("/foods/?limit=100");
        setFoods(fRes.data);
        if (user) {
          const pRes = await api.get("/meals/");
          setPlans(pRes.data);
        }
      } catch {}
      setLoading(false);
    };
    load();
  }, [user]);

  const createPlan = async () => {
    setErr(null);
    if (!user) {
      setErr("Please sign in to create and save meal plans.");
      return;
    }
    if (!newName || !newDate || !selFood || !selQty) {
      setErr("Please fill in plan name, date, food, and quantity.");
      return;
    }
    try {
      await api.post("/meals/", {
        name: newName,
        date: newDate,
        dietary_preference: pref,
        entries: [{ meal_type: selMeal, food_id: selFood, quantity_g: parseFloat(selQty) }],
      });
      setNewName("");
      setNewDate("");
      setSelQty("");
      const pRes = await api.get("/meals/");
      setPlans(pRes.data);
    } catch (e: any) {
      setErr(e.response?.data?.detail || "Failed to create meal plan");
    }
  };

  return (
    <div className="px-4 py-12 md:px-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Meal Planner</h1>
          <p className="text-muted-foreground">Build balanced Indian meals. Not a weight-loss prescription.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle>New Meal Plan</CardTitle>
            <CardDescription>Pick a date, preference and add one food.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2"><Label>Plan name</Label><Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Monday" /></div>
            <div className="space-y-2"><Label>Date</Label><Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} /></div>
            <div className="space-y-2"><Label>Preference</Label><Select value={pref} onValueChange={setPref}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="vegetarian">Vegetarian</SelectItem><SelectItem value="non_vegetarian">Non-Vegetarian</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Add food</Label>
              <div className="flex gap-2">
                <Select value={selFood != null ? String(selFood) : ""} onValueChange={v => setSelFood(Number(v))}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent>{foods.map((f:any)=> <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>)}</SelectContent></Select>
                <Input type="number" value={selQty} onChange={(e) => setSelQty(e.target.value)} placeholder="g" className="w-24" />
              </div>
            </div>
            <div className="space-y-2"><Label>Meal type</Label><Select value={selMeal} onValueChange={setSelMeal}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="breakfast">Breakfast</SelectItem><SelectItem value="lunch">Lunch</SelectItem><SelectItem value="evening_snack">Evening Snack</SelectItem><SelectItem value="dinner">Dinner</SelectItem></SelectContent></Select></div>
            {err && <div className="text-sm text-destructive">{err}</div>}
            <Button onClick={createPlan} className="w-full">Create Plan & Add Food</Button>
          </CardContent>
        </Card>

        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">Saved Plans <Plus className="h-4 w-4 ml-1" /></CardTitle>
          </CardHeader>
          <CardContent className="flex-grow overflow-y-auto max-h-[520px]">
            {loading ? <div className="h-24 rounded-lg bg-muted animate-pulse" /> : !user ? (
              <div className="text-sm text-muted-foreground text-center py-4 space-y-2">
                <p>Sign in to save and view your meal plans.</p>
                <Link to="/login" className="text-primary font-medium hover:underline">Go to Login</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {plans.length === 0 ? <div className="text-sm text-muted-foreground text-center py-4">No meal plans yet.</div> : (
                  plans.map((p: any) => (
                    <PlanCard key={p.id} plan={p} foods={foods} />
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PlanCard({ plan, foods }: { plan: any; foods: any[] }) {
  return (
    <Card className="p-3 hover:shadow-md transition border-b border-input last:border-0">
      <div className="flex justify-between items-start mb-1">
        <span className="font-medium text-foreground">{plan.name}</span>
        <span className="text-xs text-muted-foreground">{plan.date}</span>
      </div>
      <div className="text-sm text-muted-foreground mb-2">{plan.dietary_preference}</div>
      <div className="flex gap-4 text-sm font-medium mb-2">
        <span>{Math.round(plan.total_calories)} kcal</span>
        <span>{plan.total_protein_g}g P</span>
        <span>{plan.total_carbs_g}g C</span>
        <span>{plan.total_fat_g}g F</span>
      </div>
      <div className="text-xs text-muted-foreground space-y-1">
        {(plan.entries || []).map((e: any) => (
          <div key={e.id} className="flex justify-between">
            <span>{e.food?.name || foods.find((f) => f.id === e.food_id)?.name || `Food #${e.food_id}`} ({e.quantity_g}g)</span>
            <span></span>
          </div>
        ))}
      </div>
    </Card>
  );
}
