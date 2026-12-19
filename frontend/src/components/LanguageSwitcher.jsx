import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { languages } from "../i18n/translations";

function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);

  const pick = (code) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl border border-beige-dark px-3 py-2 text-sm font-semibold transition hover:bg-beige"
      >
        <Globe size={16} className="text-primary" />
        <span className="hidden sm:inline">{languages[lang].label}</span>
        <ChevronDown size={14} />
      </button>

      {open && (
        <>
          {/* click anywhere outside to close */}
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <ul className="absolute right-0 z-40 mt-2 w-40 overflow-hidden rounded-xl border border-beige-dark bg-white shadow-lg">
            {Object.entries(languages).map(([code, item]) => (
              <li key={code}>
                <button
                  onClick={() => pick(code)}
                  className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition hover:bg-beige ${
                    lang === code ? "font-bold text-primary-dark" : ""
                  }`}
                >
                  {item.label}
                  {lang === code && <Check size={15} />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default LanguageSwitcher;