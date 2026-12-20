import siteConfig from '../../config/siteConfig';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">Terms and Conditions (Draft)</h1>
      <p className="text-sm text-stone-600">Last updated: {siteConfig.termsLastUpdated}</p>
      <p className="text-stone-700 leading-relaxed">
        By using FoodBridge, you agree to these Terms. Please read them carefully.
      </p>

      <div className="card-surface p-6 sm:p-8 space-y-6 text-sm text-stone-700 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-stone-900">1. About FoodBridge</h2>
          <p className="mt-2">FoodBridge is a platform that helps connect food donors, NGOs and people in need. We do not prepare, store, transport or distribute food ourselves. {siteConfig.platformRoleNote}</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">2. Who Can Use the Platform</h2>
          <p className="mt-2">You must be at least {siteConfig.minimumAge} years old and provide true information. You are responsible for keeping your login details private.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">3. Donor Responsibilities</h2>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li>Donate only fresh, safe and edible food.</li>
            <li>Store and pack food hygienically.</li>
            <li>Give accurate details about the food, its preparation time, its safe-to-eat time and allergens.</li>
            <li>Be present, or have someone present, during the pickup window.</li>
            <li>Not donate food that is spoiled, expired, unsafe or partly eaten.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">4. NGO Responsibilities</h2>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li>Provide true and valid registration details and documents.</li>
            <li>Accept donations only when they can collect them on time.</li>
            <li>Check food condition on collection and refuse unsafe food.</li>
            <li>Store, transport and distribute food safely and fairly.</li>
            <li>Follow all laws and food safety rules that apply to them.</li>
            <li>Not sell donated food.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">5. Recipient Responsibilities</h2>
          <p className="mt-2">Recipients agree to give correct information and to check food before eating it. Requests do not guarantee food.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">6. NGO Verification</h2>
          <p className="mt-2">FoodBridge reviews NGO applications using the information and documents submitted. Verification is based on that review and is not a guarantee about an NGO&apos;s work or conduct. We may approve, reject, suspend or remove any NGO at our discretion.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">7. Food Safety</h2>
          <p className="mt-2">Food safety is a shared responsibility. Donors are responsible for the quality of food at handover. NGOs are responsible for handling, storage and distribution after collection. FoodBridge does not inspect food and cannot guarantee that any food is safe. {siteConfig.legalReviewFoodSafetyNote}</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">8. Prohibited Use</h2>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li>Give false or misleading information.</li>
            <li>Misuse the platform for profit or fraud.</li>
            <li>Harass or discriminate against other users.</li>
            <li>Try to access accounts or data that are not yours.</li>
            <li>Upload harmful, offensive or unlawful content.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">9. Account Suspension</h2>
          <p className="mt-2">We may suspend or close accounts that break these Terms, put others at risk or misuse the platform.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">10. Limitation of Liability</h2>
          <p className="mt-2">To the extent allowed by law, FoodBridge is not responsible for loss, illness or harm caused by food donated or received through the platform, or for failed pickups, delays or disputes between users. {siteConfig.legalReviewLiabilityNote}</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">11. Changes to the Platform and Terms</h2>
          <p className="mt-2">We may change the platform or these Terms. Continued use after changes means you accept them.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">12. Governing Law</h2>
          <p className="mt-2">These Terms are governed by the laws of {siteConfig.governingLaw}.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">13. Contact</h2>
          <p className="mt-2">For questions about these Terms, write to {siteConfig.contactEmail}.</p>
        </section>
      </div>
    </div>
  );
}
