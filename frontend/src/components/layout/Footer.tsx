import { Mail, Link, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-input bg-card mt-auto">
      <div className="px-4 py-8 md:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-2 font-serif text-xl font-bold text-primary">
            <span className="text-[1.1rem]">🌿</span> NutriAware
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary">
              <Mail className="h-4 w-4" /> contact@nutriaware.example
            </a>
          </div>
        </div>

        <div className="mt-8 md:mt-0 border-t border-input pt-8 flex flex-col md:flex-row justify-between gap-4 text-sm">
          <div className="text-muted-foreground">
            {`© ${new Date().getFullYear()} NutriAware. Educational health and nutrition platform.`}
          </div>
          <div className="flex gap-4">
            <a href="#" className="text-muted-foreground hover:text-primary">
              Privacy Policy
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary">
              Medical Disclaimer
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary">
              Terms
            </a>
          </div>
          <div className="flex gap-3">
            <a href="#" className="text-muted-foreground hover:text-primary">
              <Mail className="h-5 w-5" />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary">
              <Link className="h-5 w-5" />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary">
              <Globe className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
