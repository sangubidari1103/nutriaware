"use client";

import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { t, getStoredLanguage, setStoredLanguage, type Language } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  Menu, Home, User, LogOut, BookOpen, Apple, Calculator, Dumbbell, Bot, Scan, Shield, GraduationCap, Mail, Sun, Moon, Globe
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [lang, setLang] = useState<Language>(getStoredLanguage());

  useEffect(() => {
    const saved = localStorage.getItem("nutri_theme") as "light" | "dark" | null;
    if (saved) setTheme(saved);
    else setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("nutri_theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + "/");

  const navItems = [
    { path: "/", label: "nav.home", icon: "Home" },
    { path: "/about", label: "nav.about", icon: "BookOpen" },
    { path: "/nutrition-library", label: "nav.nutrition_library", icon: "Apple" },
    { path: "/foods", label: "nav.food_database", icon: "Shield" },
    { path: "/food-comparison", label: "nav.food_comparison", icon: "Dumbbell" },
    { path: "/calculators", label: "nav.calculators", icon: "Calculator" },
    { path: "/meal-planner", label: "nav.meal_planner", icon: "GraduationCap" },
    { path: "/ai-assistant", label: "nav.ai_assistant", icon: "Bot" },
    { path: "/label-scanner", label: "nav.label_scanner", icon: "Scan" },
    { path: "/quiz", label: "nav.quiz", icon: "Shield" },
    { path: "/articles", label: "nav.articles", icon: "Mail" },
  ];

  return (
    <nav className="sticky top-0 z-40 border-b border-input bg-background/80 backdrop-blur-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-serif text-xl font-bold text-primary tracking-tight">
          <span className="text-[1.1rem]">🌿</span> NutriAware
        </Link>

        <div className="hidden xl:flex flex-wrap items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-2.5 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition ${
                isActive(item.path) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {t(lang, item.label)}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/contact")}>
            <Mail className="h-4 w-4 mr-1" /> {t(lang, "nav.contact")}
          </Button>
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/profile")}>
                <User className="h-4 w-4 mr-1" /> {user.username}
              </Button>
              <Button variant="destructive" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" /> {t(lang, "nav.logout")}
              </Button>
              {user.role === "admin" && (
                <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
                  <Shield className="h-4 w-4 mr-1" /> {t(lang, "nav.admin")}
                </Button>
              )}
            </>
          ) : (
            <Button onClick={() => navigate("/login")}>{t(lang, "nav.login")}</Button>
          )}
        </div>

        <button className="xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-input bg-card p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`block px-3 py-2 text-sm rounded-md ${
                isActive(item.path) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {t(lang, item.label)}
            </Link>
          ))}
          {user ? (
            <div className="pt-2 border-t">
              <button onClick={() => { setOpen(false); navigate("/profile"); }} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent">
                {t(lang, "nav.profile")}
              </button>
              <button onClick={logout} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-destructive">
                {t(lang, "nav.logout")}
              </button>
            </div>
          ) : (
            <button onClick={() => { setOpen(false); navigate("/login"); }} className="w-full text-left px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground">
              {t(lang, "nav.login")}
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
