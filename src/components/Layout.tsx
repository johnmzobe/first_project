import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Download, Settings, Play } from "lucide-react";
import { TRANSLATIONS, Language } from "../constants";
import { motion, AnimatePresence } from "motion/react";

interface LayoutProps {
  children: ReactNode;
  lang: Language;
}

export default function Layout({ children, lang }: LayoutProps) {
  const location = useLocation();
  const t = TRANSLATIONS[lang];

  const tabs = [
    { id: "/", label: t.home, icon: Home },
    { id: "/downloads", label: t.downloads, icon: Download },
    { id: "/settings", label: t.settings, icon: Settings },
  ];

  return (
    <div className="flex flex-col h-screen bg-bg-main font-sans text-text-body overflow-hidden">
      {/* Header */}
      <header className="bg-bg-surface px-6 py-5 flex items-center justify-between border-b border-border-light relative z-20">
        <div className="flex items-center gap-2">
          <Download size={22} className="text-brand-primary" strokeWidth={2.5} />
          <h1 className="text-lg font-bold tracking-tight text-text-title">{t.appName}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-text-faint bg-bg-input px-2.5 py-1 rounded-full flex items-center gap-1.5">
             <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
             9:41 AM
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 relative bg-bg-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="p-6 max-w-md mx-auto"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Tab Bar (Clean Minimalism) */}
      <nav className="bg-bg-surface border-t border-border-light pb-safe pt-2 absolute bottom-0 w-full flex justify-around items-center z-30 h-16 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.id;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.id}
              to={tab.id}
              className="flex flex-col items-center justify-center min-w-[70px] transition-all"
            >
              <Icon
                size={22}
                className={`transition-colors ${isActive ? "text-brand-primary" : "text-text-faint"}`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span
                className={`text-[10px] mt-1 font-semibold tracking-wide transition-colors ${
                  isActive ? "text-brand-primary" : "text-text-faint"
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
