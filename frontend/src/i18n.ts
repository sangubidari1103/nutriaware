export type Language = "en" | "kn" | "hi";

export const LANGUAGES: Record<Language, { code: string; name: string; native: string }> = {
  en: { code: "en", name: "English", native: "English" },
  kn: { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  hi: { code: "hi", name: "Hindi", native: "हिन्दी" },
};

const translations: Record<Language, Record<string, string>> = {
  en: {
    // nav
    "nav.home": "Home",
    "nav.about": "About",
    "nav.nutrition_library": "Nutrition Library",
    "nav.food_database": "Food Database",
    "nav.food_comparison": "Food Comparison",
    "nav.calculators": "Calculators",
    "nav.meal_planner": "Meal Planner",
    "nav.ai_assistant": "AI Assistant",
    "nav.label_scanner": "Label Scanner",
    "nav.quiz": "Quiz",
    "nav.articles": "Articles",
    "nav.dashboard": "Dashboard",
    "nav.profile": "Profile",
    "nav.contact": "Contact",
    "nav.admin": "Admin",
    "nav.login": "Login",
    "nav.logout": "Logout",
    "nav.language": "Language",
    "nav.theme": "Theme",
    // common
    "common.search": "Search",
    "common.submit": "Submit",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
    "common.back": "Back",
    "common.read_more": "Read more",
    // home
    "home.tagline": "Eat Smart. Live Healthy. Stay Informed.",
    "home.hero_title": "Nutrition Awareness for Every Indian",
    "home.hero_sub": "Learn about healthy eating, Indian foods, and wellness with evidence-based guidance.",
    "home.explore": "Explore Categories",
    "home.search_placeholder": "Search foods, articles, and recipes",
    "home.daily_tip": "Daily Nutrition Tip",
    "home.featured_articles": "Featured Articles",
    "home.indian_foods": "Featured Indian Foods",
    "home.calculators": "Health Calculators",
    "home.ai_assistant": "AI Nutrition Assistant",
    "home.quiz": "Health Quiz",
    "home.newsletter": "Subscribe to our newsletter",
    "home.newsletter_placeholder": "Enter your email",
    "footer.tagline": "Eat Smart. Live Healthy. Stay Informed.",
    "footer.about": "NutriAware is a health and nutrition awareness platform focused on Indian food habits and affordable healthy living.",
    // auth
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.username": "Username",
    "auth.full_name": "Full Name",
    "auth.already_have_account": "Already have an account?",
    "auth.dont_have_account": "Don't have an account?",
    "auth.login_here": "Login here",
    "auth.register_here": "Create an account",
    // calculators
    "calc.bmi": "BMI Calculator",
    "calc.calories": "Daily Calorie Estimator",
    "calc.macros": "Macronutrient Calculator",
    "calc.water": "Water Intake Estimator",
    "calc.weight_kg": "Weight (kg)",
    "calc.height_cm": "Height (cm)",
    "calc.age": "Age",
    "calc.gender": "Gender",
    "calc.activity": "Activity Level",
    "calc.result": "Result",
    // food
    "food.search": "Search foods",
    "food.calories": "Calories",
    "food.protein": "Protein",
    "food.carbs": "Carbs",
    "food.fat": "Fat",
    "food.fibre": "Fibre",
    "food.serving": "Serving",
    "food.vegetarian": "Vegetarian",
    "food.non_vegetarian": "Non-Vegetarian",
    "food.source": "Source",
    // quiz
    "quiz.start": "Start Quiz",
    "quiz.score": "Score",
    "quiz.question": "Question",
    // ai
    "ai.ask": "Ask me anything about nutrition",
    "ai.disclaimer": "I am a nutrition education assistant, not a doctor.",
    // dashboard
    "dashboard.welcome": "Welcome back",
    "dashboard.hydration": "Hydration",
    "dashboard.habits": "Habits",
    // admin
    "admin.dashboard": "Admin Dashboard",
    "admin.manage_users": "Manage Users",
    "admin.manage_articles": "Manage Articles",
    "admin.manage_foods": "Manage Foods",
    // contact
    "contact.title": "Contact & Feedback",
    "contact.name": "Name",
    "contact.message": "Message",
    "contact.send": "Send Message",
    // disclaimer
    "disclaimer.title": "Medical Disclaimer",
    "disclaimer.text": "This website provides general nutrition education information only and is not a substitute for professional medical advice, diagnosis, or treatment.",
  },
  kn: {
    "nav.home": "ಮುಖ್ಯ ಪುಟ",
    "nav.about": "بارە",
    "nav.nutrition_library": "ಪೌಷ್ಟಿಕತಾ ಗ್ರಂಥಾಲಯ",
    "nav.food_database": "ಆಹಾರ ಡೇಟಾಬೇಸ್",
    "nav.calculators": "ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು",
    "nav.meal_planner": "ಆಹಾರ ಯೋಜನೆ",
    "nav.ai_assistant": "AI ಪೌಷ್ಟಿಕತಾ ಸಹಾಯಕ",
    "nav.label_scanner": "ಲೇಬಲ್ ಸ್ಕ್ಯಾನರ್",
    "nav.quiz": "ಕ್ವಿಜ್",
    "nav.articles": "ಲೇಖನಗಳು",
    "nav.dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    "nav.login": "ಲಾಗಿನ್",
    "nav.logout": "ಲಾಗ್ ಔಟ್",
    "nav.language": "ಭಾಷೆ",
    "common.search": "ಹುಡುಕಿ",
    "common.submit": "ಸಬ್‌ಮಿಟ್",
    "common.save": "ಸೇವ್",
    "home.tagline": "ಬುದ್ಧिमಾತ್ರಿ தட்ட lentamente ನ überschreiten", // placeholder
    "home.hero_title": "ಪ್ರತಿ भारतीयರಿಗಾಗಿ ಪೌಷ್ಟಿಕತೆ ಜಾಗೃತಿ",
    "auth.login": "ಲಾಗಿನ್",
    "auth.register": "ন ದಾಖಲ révolte", // placeholder
    "dashboard.welcome": "ಮತ್ತೆ ಸ್ವಾಗತ",
  },
  hi: {
    "nav.home": "होम",
    "nav.about": "हमारे बारे में",
    "nav.nutrition_library": "पोषण पुस्तकालय",
    "nav.food_database": "आहार डेटाबेस",
    "nav.calculators": "कैलकुलेटर",
    "nav.meal_planner": "भोजन योजनाकार",
    "nav.ai_assistant": "AI पोषण सहायक",
    "nav.label_scanner": "लेबल स्कैनर",
    "nav.quiz": "क्विज़",
    "nav.articles": "लेख",
    "nav.dashboard": "डैशबोर्ड",
    "nav.login": "लॉगिन",
    "nav.logout": "लॉगआउट",
    "nav.language": "भाषा",
    "common.search": "खोजें",
    "common.save": "सेव करें",
    "home.tagline": "स्मार्ट खाएं। स्वस्थ रहें। सूचित रहें।",
    "home.hero_title": "हर भारतीय के लिए पोषण जागरूकता",
    "auth.login": "लॉगिन",
    "auth.register": "पंजीकरण",
    "dashboard.welcome": "वापस स्वागत है",
  },
};

export function t(lang: Language, key: string): string {
  return translations[lang][key] || translations.en[key] || key;
}

export function getStoredLanguage(): Language {
  if (typeof localStorage === "undefined") return "en";
  const v = localStorage.getItem("nutri_lang") as Language;
  return v && LANGUAGES[v] ? v : "en";
}

export function setStoredLanguage(lang: Language) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem("nutri_lang", lang);
}
