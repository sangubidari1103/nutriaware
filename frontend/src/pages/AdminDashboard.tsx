"use client";

import { useEffect, useState } from "react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Shield, UserPlus, FileText, ShieldCheck, List } from "lucide-react";

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [stats, setStats] = useState({ users: 0, articles: 0, campaigns: 0, foods: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/admin/users"), api.get("/admin/campaigns"), api.get("/admin/stats")])
      .then(([u, c, s]) => {
        setUsers(u.data);
        setCampaigns(c.data);
        setStats(s.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const setRole = async (id: number, role: string) => {
    await api.patch(`/admin/users/${id}/role`, null, { params: { role_name: role } });
    const u = users.map((x) => x.id === id ? { ...x, role } : x);
    setUsers(u);
  };

  return (
    <div className="px-4 py-12 md:px-12 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, campaigns, and content.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <StatCard2 icon={UserPlus} title="Users" value={stats.users || users.length} />
        <StatCard2 icon={FileText} title="Articles" value={stats.articles} />
        <StatCard2 icon={ShieldCheck} title="Campaigns" value={stats.campaigns || campaigns.length} />
        <StatCard2 icon={List} title="Foods" value={stats.foods} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">Users <Shield className="h-4 w-4 ml-1 opacity-50" /></CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-input">
                    <th className="text-left p-3 text-muted-foreground">User</th>
                    <th className="text-left p-3 text-muted-foreground">Role</th>
                    <th className="text-left p-3 text-muted-foreground">Status</th>
                    <th className="text-left p-3 text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} className="p-6 text-center">Loading...</td></tr>
                  ) : users.map((u) => (
                    <tr key={u.id} className="border-b border-input/50">
                      <td className="p-3">{u.username}</td>
                      <td className="p-3">{u.role}</td>
                      <td className="p-3"><Badge2 variant={u.is_active ? "success" : "default"}>{u.is_active ? "Active" : "Inactive"}</Badge2></td>
                      <td className="p-3">
                        <select value={u.role} onChange={(e) => setRole(u.id, e.target.value)} className="border border-input rounded-md p-1 text-xs bg-background">
                          <option>user</option><option>admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader><CardTitle>Awareness Campaigns</CardTitle></CardHeader>
          <CardContent className="p-4">
            {campaigns.length === 0 ? <p className="text-sm text-muted-foreground">No campaigns.</p> : (
              <ul className="space-y-2">
                {campaigns.map((c) => (
                  <li key={c.id} className="p-3 rounded-lg border border-input">
                    <div className="font-medium text-foreground">{c.title}</div>
                    <div className="text-sm text-muted-foreground">{c.description}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard2({ icon: Icon, title, value }: { icon: React.ElementType; title: string; value: number | string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Badge2({ variant, children }: { variant: string; children: React.ReactNode }) {
  const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold";
  const v: Record<string, string> = {
    default: "border-transparent bg-primary text-primary-foreground",
    success: "border-transparent bg-emerald-100 text-emerald-900",
  };
  return <div className={base + " " + v[variant]}>{children}</div>;
}
