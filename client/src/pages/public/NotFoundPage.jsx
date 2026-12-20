import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="card-surface p-10">
        <p className="text-sm font-bold uppercase tracking-widest text-warm-600">404</p>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">Page not found</h1>
        <p className="mt-3 text-stone-600">Sorry, we could not find this page.</p>
        <div className="mt-6">
          <Link to="/" className="btn-primary">Go to Homepage</Link>
        </div>
      </div>
    </div>
  );
}
