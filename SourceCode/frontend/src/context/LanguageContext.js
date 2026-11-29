import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { translations } from "../i18n/translations";

const LanguageContext = createContext(null);
const LANG_STORAGE_KEY = "gamingmarket_lang";

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === "en" || saved === "tr" ? saved : "tr";
    } catch {
      return "tr";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === "tr" ? "en" : "tr"));
  };

  const t = useMemo(() => {
    return (key, params) => {
      const dict = translations[lang] || translations.tr;
      let val = getNestedValue(dict, key) ?? getNestedValue(translations.en, key) ?? key;
      if (params && typeof val === "string") {
        Object.entries(params).forEach(([k, v]) => {
          val = val.replaceAll(`{${k}}`, String(v));
        });
      }
      return val;
    };
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, t]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
