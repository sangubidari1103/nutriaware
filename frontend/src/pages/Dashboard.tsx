"use client";

import { useEffect, useState } from "react";
import { api } from "@/api";
import { useAuth } from "@/contexts/AuthContext";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/input";
import { Droplet, Activity, Clock, Shield, Trophy } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [lang] = useState<Language>(getStoredLanguage());
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/habits/hydration").then((r) => { setStats({ hydration: r.data }); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-10 md:px-12 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">{t(lang, "dashboard.welcome")}, {user?.username}</h1>
          <p className="text-muted-foreground">Your nutrition overview at a glance.</p>
        </div>
        <Badge variant={user?.role === "admin" ? "default" : "secondary"}>{user?.role}</Badge>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <StatCard icon={Droplet} title={t(lang, "dashboard.hydration")} value={stats?.hydration?.length ? stats.hydration[0].amount_ml : 0} unit="ml" />
        <StatCard icon={Activity} title="Active Days" value="3" unit="days" />
        <StatCard icon={Shield} title="Quiz Attempts" value="0" unit="" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="h-full">
          <CardHeader><CardTitle>Recently Saved</CardTitle></CardHeader>
          <CardContent className="p-4">No saved articles yet. Browse the library to save articles.</CardContent>
        </Card>
        <Card className="h-full">
          <CardHeader><CardTitle>Habit Progress</CardTitle></CardHeader>
          <CardContent className="p-4">Track water, activity, sleep and more from the dashboard.</CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, title, value, unit }: { icon: React.ElementType; title: string; value: number | string; unit: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}{unit}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
