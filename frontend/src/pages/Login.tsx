"use client";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { t, getStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/input";
import { Mail, Lock } from "lucide-react";

export default function Login() {
  const [lang] = useState<Language>(getStoredLanguage());
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Login failed");
    }
  };

  return (
    <div className="px-4 py-12 md:px-8 max-w-md mx-auto">
      <div className="flex flex-col items-center gap-2 mb-8">
        <span className="text-[2rem]">🌿</span>
        <span className="font-serif text-2xl font-bold text-primary">NutriAware</span>
      </div>
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t(lang, "auth.login")}</CardTitle>
          <CardDescription>Welcome back to NutriAware</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative space-y-2">
              <Label htmlFor="email">{t(lang, "auth.email")}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" />
              </div>
            </div>
            <div className="relative space-y-2">
              <Label htmlFor="password">{t(lang, "auth.password")}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" />
              </div>
            </div>
            {error && <div className="text-sm text-destructive">{error}</div>}
            <Button type="submit" className="w-full">{t(lang, "auth.login")}</Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">{t(lang, "auth.dont_have_account")}</span>
          <Link to="/register" className="text-primary hover:underline">{t(lang, "auth.register_here")}</Link>
        </CardFooter>
      </Card>
      <p className="text-center text-xs text-muted-foreground mt-6">
        Eating smart starts here. Learn, track, and improve your nutrition.
      </p>
    </div>
  );
}
