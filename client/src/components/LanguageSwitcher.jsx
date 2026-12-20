import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES, useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage, translating } = useLanguage();

  return (
    <div className="notranslate inline-flex items-center gap-1.5 rounded-xl border border-[#d6cbbd]/25 bg-[#201a15] px-2.5 py-1.5 min-h-[40px]">
      <Languages
        className={`h-4 w-4 text-[#f3b183] shrink-0 ${translating ? 'animate-pulse' : ''}`}
        aria-hidden="true"
      />
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label="Translate page language"
        title="LLM Page Translate"
        className="bg-transparent text-xs font-semibold text-[#faf5ef] outline-none cursor-pointer pr-1"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
}
