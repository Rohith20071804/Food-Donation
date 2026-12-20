import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">About FoodBridge</h1>
        <p className="mt-3 text-lg text-stone-700 leading-relaxed">
          FoodBridge is a food donation platform built to reduce food waste and support people facing hunger.
        </p>
      </div>

      <div className="grid gap-6">
        <section className="card-surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-stone-900">Our Story</h2>
          <p className="mt-2 text-stone-700 leading-relaxed">
            We noticed a simple problem. Good, edible food is often thrown away because there is no quick way to pass it on. At the same time, NGOs and families need food. FoodBridge was created to connect the two.
          </p>
        </section>

        <section className="card-surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-stone-900">What We Do</h2>
          <p className="mt-2 text-stone-700 leading-relaxed">
            We give donors an easy way to list surplus food. We help verified NGOs find and collect it. We allow people in need to request support. We keep everything organized and traceable.
          </p>
        </section>

        <div className="grid sm:grid-cols-2 gap-6">
          <section className="card-surface p-6">
            <h2 className="text-xl font-bold text-stone-900">Our Mission</h2>
            <p className="mt-2 text-stone-700 leading-relaxed">
              To make food donation simple, safe and transparent, so that surplus food reaches people who need it instead of going to waste.
            </p>
          </section>

          <section className="card-surface p-6">
            <h2 className="text-xl font-bold text-stone-900">Our Vision</h2>
            <p className="mt-2 text-stone-700 leading-relaxed">
              A community where no good food is wasted and no one goes to bed hungry.
            </p>
          </section>
        </div>

        <section className="card-surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-stone-900">Our Values</h2>
          <p className="mt-2 text-stone-700">Dignity, Safety, Transparency, Trust and Simplicity.</p>
          <ul className="mt-4 space-y-2 text-sm text-stone-700">
            <li><strong>Dignity:</strong> Everyone is treated with respect.</li>
            <li><strong>Safety:</strong> Food safety comes first, always.</li>
            <li><strong>Transparency:</strong> Every donation can be tracked.</li>
            <li><strong>Trust:</strong> NGOs are reviewed before they can collect food.</li>
            <li><strong>Simplicity:</strong> Helping should take minutes, not hours.</li>
          </ul>
        </section>

        <section className="card-surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-stone-900">Our Commitment</h2>
          <ul className="mt-3 list-disc list-inside space-y-2 text-stone-700">
            <li>We review NGOs before they collect food.</li>
            <li>We remind donors about food safety.</li>
            <li>We protect your personal information.</li>
            <li>We treat every user with respect.</li>
          </ul>
        </section>

        <section className="rounded-3xl bg-brand-50 border border-brand-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Join Us</h2>
            <p className="mt-1 text-stone-700">
              Whether you have food to share, an organization to support or a need to meet, FoodBridge is here for you.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/register/donor" className="btn-primary">Get Started</Link>
            <Link to="/contact" className="btn-secondary">Contact Us</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
