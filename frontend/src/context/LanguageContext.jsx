import { createContext, useContext, useState } from "react";
import { languages, translations } from "../i18n/translations";

const LanguageContext = createContext(null);

export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }) {
  // remember the choice, fall back to english if the saved value is unknown
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem("insuremate_lang");
    return languages[saved] ? saved : "en";
  });

  const setLang = (code) => {
    localStorage.setItem("insuremate_lang", code);
    setLangState(code);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang], meta: languages[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}