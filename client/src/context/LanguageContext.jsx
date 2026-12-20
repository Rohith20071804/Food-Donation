import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { apiRequest } from '../api/client';

const LanguageContext = createContext({
  language: 'en',
  setLanguage: () => {},
  translating: false,
});

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ar', label: 'العربية (Arabic)' },
];

const originalTextMap = new WeakMap();

function shouldSkipNode(node) {
  const parent = node.parentElement;
  if (!parent) return true;
  const tag = parent.tagName;
  if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION'].includes(tag)) {
    return true;
  }
  if (parent.closest('.notranslate, .leaflet-container')) {
    return true;
  }
  return false;
}

function collectTextNodes() {
  const nodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    const val = current.nodeValue;
    if (val && val.trim().length > 1 && !shouldSkipNode(current)) {
      if (!originalTextMap.has(current)) {
        originalTextMap.set(current, val);
      }
      nodes.push(current);
    }
    current = walker.nextNode();
  }
  return nodes;
}

export function LanguageProvider({ children }) {
  const location = useLocation();
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('foodbridge_lang') || 'en';
  });
  const [translating, setTranslating] = useState(false);
  const cacheRef = useRef({});
  const isApplyingRef = useRef(false);

  const setLanguage = useCallback((lang) => {
    localStorage.setItem('foodbridge_lang', lang);
    setLanguageState(lang);
  }, []);

  const applyTranslation = useCallback(async (targetLang) => {
    if (isApplyingRef.current) return;
    isApplyingRef.current = true;

    try {
      document.documentElement.dir = targetLang === 'ar' ? 'rtl' : 'ltr';
      const nodes = collectTextNodes();

      if (targetLang === 'en') {
        nodes.forEach((node) => {
          const orig = originalTextMap.get(node);
          if (orig !== undefined && node.nodeValue !== orig) {
            node.nodeValue = orig;
          }
        });
        return;
      }

      if (!cacheRef.current[targetLang]) {
        try {
          const saved = localStorage.getItem(`foodbridge_trans_v2_${targetLang}`);
          cacheRef.current[targetLang] = saved ? JSON.parse(saved) : {};
        } catch {
          cacheRef.current[targetLang] = {};
        }
      }

      const langCache = cacheRef.current[targetLang];
      const missingSet = new Set();

      nodes.forEach((node) => {
        const orig = originalTextMap.get(node) || node.nodeValue;
        const trimmed = orig.trim();
        if (trimmed && !langCache[trimmed]) {
          missingSet.add(trimmed);
        }
      });

      const missing = Array.from(missingSet);
      if (missing.length > 0) {
        setTranslating(true);
        try {
          const chunkSize = 80;
          for (let i = 0; i < missing.length; i += chunkSize) {
            const batch = missing.slice(i, i + chunkSize);
            const res = await apiRequest('/api/ai/translate', {
              method: 'POST',
              body: JSON.stringify({ targetLanguage: targetLang, texts: batch }),
            });
            Object.entries(res.translations || {}).forEach(([k, v]) => {
              langCache[k] = v;
            });
          }
          try {
            localStorage.setItem(`foodbridge_trans_v2_${targetLang}`, JSON.stringify(langCache));
          } catch {
            // Ignore quota issues
          }
        } catch {
          // Keep original text on network error
        } finally {
          setTranslating(false);
        }
      }

      nodes.forEach((node) => {
        const orig = originalTextMap.get(node);
        if (!orig) return;
        const trimmed = orig.trim();
        const translated = langCache[trimmed];
        if (translated && translated !== trimmed) {
          const leading = orig.match(/^\s*/)?.[0] || '';
          const trailing = orig.match(/\s*$/)?.[0] || '';
          const nextVal = `${leading}${translated}${trailing}`;
          if (node.nodeValue !== nextVal) {
            node.nodeValue = nextVal;
          }
        }
      });
    } finally {
      isApplyingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      applyTranslation(language);
    }, 120);

    if (language === 'en') {
      return () => clearTimeout(timer);
    }

    let debounceTimer;
    const observer = new MutationObserver(() => {
      if (isApplyingRef.current) return;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        applyTranslation(language);
      }, 220);
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(timer);
      clearTimeout(debounceTimer);
      observer.disconnect();
    };
  }, [language, location.pathname, applyTranslation]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, translating }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
