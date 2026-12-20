export default function EmptyState({ title, message, action }) {
  return (
    <div className="card-surface p-8 text-center">
      {title && <h3 className="text-lg font-semibold text-stone-900">{title}</h3>}
      <p className="mt-2 text-sm text-stone-600 max-w-md mx-auto">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
