import { useTranslation, type Language } from "@/i18n";

const languages: { code: Language; label: string; flag: string }[] = [
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
  { code: "en", label: "English", flag: "🇦🇺" },
];

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useTranslation();

  const current = languages.find(l => l.code === language) || languages[0];
  const other = languages.find(l => l.code !== language) || languages[1];

  return (
    <button
      onClick={() => setLanguage(other.code)}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors hover:bg-[#FDF6E3] hover:text-[#8B1A1A] border border-transparent hover:border-border"
      title={`Switch to ${other.label}`}
      aria-label={`Switch language to ${other.label}`}
    >
      <span className="text-base leading-none">{current.flag}</span>
      {!compact && <span className="hidden sm:inline">{current.label}</span>}
    </button>
  );
}
