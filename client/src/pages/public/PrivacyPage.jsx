import siteConfig from '../../config/siteConfig';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">Privacy Notice (Draft)</h1>
      <p className="text-sm text-stone-600">Last updated: {siteConfig.privacyLastUpdated}</p>
      <p className="text-stone-700 leading-relaxed">
        FoodBridge (&quot;we&quot;, &quot;us&quot;) respects your privacy. This notice explains what information we collect, why we collect it and how we protect it.
      </p>

      <div className="card-surface p-6 sm:p-8 space-y-6 text-sm text-stone-700 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-stone-900">1. Information We Collect</h2>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li><strong>Account details:</strong> Name, email address, phone number, password and address.</li>
            <li><strong>Organization details (NGOs and business donors):</strong> Organization name, registration number and uploaded documents.</li>
            <li><strong>Donation details:</strong> Food information, pickup address, times and photos.</li>
            <li><strong>Request details (recipients):</strong> Area, number of people to be fed, food preferences and special needs you choose to share.</li>
            <li><strong>Usage information:</strong> Basic technical data such as device type and pages visited, {siteConfig.analyticsNote}.</li>
            <li><strong>Messages:</strong> What you send us through the contact form.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">2. How We Use Your Information</h2>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li>To create and manage your account.</li>
            <li>To connect donors, NGOs and recipients.</li>
            <li>To verify NGOs and keep the platform safe.</li>
            <li>To send confirmations, updates and reminders.</li>
            <li>To track donations from listing to delivery.</li>
            <li>To respond to questions and fix problems.</li>
            <li>To improve the platform.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">3. Who Can See Your Information</h2>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li>Donors and NGOs see only the details needed to complete a donation, such as name, phone number and pickup address.</li>
            <li>NGOs may see a recipient&apos;s name, phone number and area when helping with a request.</li>
            <li>Administrators can view account and activity information to manage the platform.</li>
            <li>We do <strong>not</strong> sell your personal information.</li>
            <li>We may share information if required by law or to protect safety.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">4. Sensitive Information</h2>
          <p className="mt-2">We ask only for what is needed. Please share health or dietary needs only if you are comfortable doing so.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">5. Data Security</h2>
          <p className="mt-2">We take reasonable steps to protect your information, such as {siteConfig.securityMeasures}. No online system is completely secure, so please keep your password private.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">6. How Long We Keep Information</h2>
          <p className="mt-2">We keep information for as long as your account is active or as needed for records, safety and legal reasons: {siteConfig.retentionPeriod}.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">7. Your Choices</h2>
          <p className="mt-2">You may ask to view, correct or delete your information, or to close your account. Contact us at {siteConfig.privacyEmail}.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">8. Children</h2>
          <p className="mt-2">FoodBridge is meant for adults. {siteConfig.minorsPolicy}</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">9. Changes to This Notice</h2>
          <p className="mt-2">We may update this notice. We will post the new date at the top of this page.</p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-stone-900">10. Contact Us</h2>
          <p className="mt-2">{siteConfig.organizationName}</p>
          <p>{siteConfig.officeAddress}</p>
          <p>{siteConfig.contactEmail}</p>
        </section>
      </div>
    </div>
  );
}
