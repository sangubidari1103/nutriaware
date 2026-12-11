"use client";

import { useEffect, useState } from "react";
import { api } from "@/api";
import { useAuth } from "@/contexts/AuthContext";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [lang] = useState<Language>(getStoredLanguage());
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    age: user?.age ? String(user.age) : "",
    gender: user?.gender || "",
    height_cm: user?.height_cm ? String(user.height_cm) : "",
    weight_kg: user?.weight_kg ? String(user.weight_kg) : "",
    activity_level: user?.activity_level || "moderate",
    dietary_preference: user?.dietary_preference || "vegetarian",
    language: user?.language || "en",
  });
  const [msg, setMsg] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        full_name: form.full_name,
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender || undefined,
        height_cm: form.height_cm ? Number(form.height_cm) : undefined,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : undefined,
        activity_level: form.activity_level,
        dietary_preference: form.dietary_preference,
        language: form.language,
      });
      setMsg("Profile updated.");
    } catch (err: any) {
      setMsg(err.response?.data?.detail || "Update failed");
    }
  };

  return (
    <div className="px-4 py-12 md:px-8 max-w-md mx-auto space-y-6">
      <Card>
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold text-xl">
              {user?.username?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="font-bold text-foreground">{user?.username}</h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2"><Label>{t(lang, "auth.full_name")}</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
            <div className="space-y-2"><Label>Age</Label><Input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></div>
            <div className="space-y-2"><Label>Gender</Label><Input value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} /></div>
            <div className="space-y-2"><Label>Height (cm)</Label><Input type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} /></div>
            <div className="space-y-2"><Label>Weight (kg)</Label><Input type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} /></div>
            <div className="space-y-2"><Label>Activity Level</Label><Select value={form.activity_level} onValueChange={v => setForm({ ...form, activity_level: v })}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="sedentary">Sedentary</SelectItem><SelectItem value="light">Light</SelectItem><SelectItem value="moderate">Moderate</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="very_active">Very Active</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Dietary Preference</Label><Select value={form.dietary_preference} onValueChange={v => setForm({ ...form, dietary_preference: v })}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="vegetarian">Vegetarian</SelectItem><SelectItem value="non_vegetarian">Non-Vegetarian</SelectItem><SelectItem value="vegan">Vegan</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Language</Label><Select value={form.language} onValueChange={v => setForm({ ...form, language: v })}><SelectTrigger className="w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="kn">Kannada</SelectItem><SelectItem value="hi">Hindi</SelectItem></SelectContent></Select></div>
            {msg && (
              <div className={`text-sm ${msg.includes("failed") ? "text-destructive" : "text-emerald-700"}`}>{msg}</div>
            )}
            <Button type="submit" className="w-full">Save Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
