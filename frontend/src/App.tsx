import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/toaster";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import NutritionLibrary from "@/pages/NutritionLibrary";
import FoodDatabase from "@/pages/FoodDatabase";
import FoodComparison from "@/pages/FoodComparison";
import Calculators from "@/pages/Calculators";
import MealPlanner from "@/pages/MealPlanner";
import AIAssistant from "@/pages/AIAssistant";
import LabelScanner from "@/pages/LabelScanner";
import Quiz from "@/pages/Quiz";
import Articles from "@/pages/Articles";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Contact from "@/pages/Contact";
import AdminDashboard from "@/pages/AdminDashboard";
import ArticleDetail from "@/pages/ArticleDetail";
import FoodDetail from "@/pages/FoodDetail";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <>
        <Toaster />
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="nutrition-library" element={<NutritionLibrary />} />
            <Route path="foods" element={<FoodDatabase />} />
            <Route path="foods/:id" element={<FoodDetail />} />
            <Route path="food-comparison" element={<FoodComparison />} />
            <Route path="calculators" element={<Calculators />} />
            <Route path="meal-planner" element={<MealPlanner />} />
            <Route path="ai-assistant" element={<AIAssistant />} />
            <Route path="label-scanner" element={<LabelScanner />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="articles" element={<Articles />} />
            <Route path="articles/:slug" element={<ArticleDetail />} />
            <Route path="dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="contact" element={<Contact />} />
            <Route path="admin" element={<RequireAuth><AdminDashboard /></RequireAuth>} />
          </Route>
        </Routes>
      </>
    </AuthProvider>
  );
}

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
