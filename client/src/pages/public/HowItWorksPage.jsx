import { Link } from 'react-router-dom';
import SafetyBanner from '../../components/SafetyBanner';

export default function HowItWorksPage() {
  const sections = [
    {
      title: 'For Donors',
      steps: [
        ['Create an account.', 'Sign up as a donor.'],
        ['Add your donation.', 'Enter food type, quantity, pickup time and location.'],
        ['Wait for an NGO.', 'A verified NGO nearby accepts your donation.'],
        ['Hand over the food.', 'The NGO collects it. You receive a confirmation.'],
      ],
    },
    {
      title: 'For NGOs',
      steps: [
        ['Register and submit documents.', 'Tell us about your organization.'],
        ['Get verified.', 'Our team reviews your details.'],
        ['Browse donations.', 'See available food near you.'],
        ['Accept and collect.', 'Pick up the food and mark it as delivered.'],
      ],
    },
    {
      title: 'For People in Need',
      steps: [
        ['Create an account.', 'Share a few basic details.'],
        ['Request food support.', 'Tell us what you need and where you are.'],
        ['Get matched.', 'A verified NGO responds to your request.'],
        ['Receive food.', 'Collect or receive food as arranged.'],
      ],
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">How FoodBridge Works</h1>
        <p className="mt-3 text-lg text-stone-700">
          Four simple steps take food from a donor&apos;s kitchen to a person&apos;s plate.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {sections.map((sec) => (
          <section key={sec.title} className="card-surface p-6">
            <h2 className="text-xl font-bold text-stone-900">{sec.title}</h2>
            <ol className="mt-4 space-y-3 text-sm text-stone-700">
              {sec.steps.map(([lead, rest], i) => (
                <li key={lead} className="flex gap-2.5">
                  <span className="font-bold text-brand-700">{i + 1}.</span>
                  <span>
                    <strong>{lead}</strong> {rest}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <section className="card-surface p-6 sm:p-8">
        <h2 className="text-xl font-bold text-stone-900">Behind the Scenes: Administrators</h2>
        <p className="mt-2 text-stone-700 leading-relaxed">
          Administrators approve NGO accounts, review reports, manage users and make sure the platform stays safe and fair.
        </p>
      </section>

      <SafetyBanner title="Food Safety Promise">
        Every donation includes a food safety checklist. Food that may be unsafe should not be listed.
      </SafetyBanner>

      <div className="flex flex-wrap gap-3">
        <Link to="/register/donor" className="btn-primary">Start Donating</Link>
        <Link to="/register/ngo" className="btn-warm">Register as NGO</Link>
        <Link to="/register/recipient" className="btn-secondary">Request Support</Link>
      </div>
    </div>
  );
}
