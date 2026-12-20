import { ShieldAlert } from 'lucide-react';

export default function SafetyBanner({ title = 'Food Safety Reminder', children }) {
  return (
    <div
      role="note"
      className="rounded-2xl border border-warm-200 bg-warm-50 p-4 sm:p-5 flex items-start gap-3.5"
    >
      <div className="rounded-xl bg-warm-100 p-2 text-warm-700 shrink-0">
        <ShieldAlert className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <h3 className="text-sm font-bold text-stone-900 font-sans">{title}</h3>
        <p className="mt-1 text-sm text-stone-700 leading-relaxed">{children}</p>
      </div>
    </div>
  );
}
