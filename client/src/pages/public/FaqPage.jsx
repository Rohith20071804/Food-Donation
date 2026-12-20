import { Link } from 'react-router-dom';
import siteConfig from '../../config/siteConfig';

export default function FaqPage() {
  const groups = [
    {
      title: 'General',
      items: [
        ['What is FoodBridge?', 'FoodBridge is an online platform that connects food donors, verified NGOs and people in need, so surplus food can be shared instead of wasted.'],
        ['Is FoodBridge free to use?', `${siteConfig.freeToUseNote} FoodBridge is free for donors, NGOs and people who need food.`],
        ['Who can use FoodBridge?', 'Individuals, restaurants, caterers, shops, event hosts, NGOs and people who need food support can all register.'],
      ],
    },
    {
      title: 'For Donors',
      items: [
        ['What food can I donate?', 'Fresh, clean and safe food that is properly stored. This includes cooked meals, fruits, vegetables, bakery items and sealed packaged food.'],
        ['What food should I not donate?', 'Food that is spoiled, stale, partly eaten, served on a plate, past its expiry date or stored unsafely. If you would not eat it yourself, do not donate it.'],
        ['How quickly will my food be collected?', 'Time depends on NGO availability in your area. Please choose a realistic pickup window and a careful safe-to-eat time.'],
        ['Can I cancel a donation?', 'Yes. Open the donation and choose Cancel Donation, as long as it has not been collected.'],
        ['What if no NGO accepts my donation?', 'Your listing will expire at the safe-to-eat time. We will tell you so you can arrange safe disposal.'],
      ],
    },
    {
      title: 'For NGOs',
      items: [
        ['How do I get verified?', 'Register, upload the requested documents and submit your application. Our team reviews it and informs you by email.'],
        ['Why was my application rejected?', 'The email you receive includes the reason. You can correct the details and apply again.'],
        ['Who is responsible for food safety after pickup?', 'Once an NGO collects food, the NGO is responsible for storing, handling and distributing it safely.'],
      ],
    },
    {
      title: 'For People in Need',
      items: [
        ['How do I ask for food?', 'Create a recipient account and send a food request. A verified NGO may contact you.'],
        ['Do I have to pay?', 'No. Requesting food through FoodBridge is free.'],
        ['Is my information private?', 'We only share what an NGO needs to help you, such as your name, phone number and area. See our Privacy Notice.'],
        ['Can FoodBridge promise I will receive food?', 'We work hard to match every request, but availability depends on donors and NGOs in your area. We cannot guarantee a match every time.'],
      ],
    },
    {
      title: 'Food Safety',
      items: [
        ['How do I know if food is safe to donate?', 'Use the checklist on the donation form. Check smell, look and storage. When in doubt, throw it out.'],
        ['What should I tell NGOs about allergens?', 'List any common allergens in the form, such as nuts, milk, eggs, gluten, soy and fish.'],
        ['What if I find a food safety problem?', 'Use Report a Problem on the donation page or write to us through Contact Us.'],
      ],
    },
    {
      title: 'Account and Privacy',
      items: [
        ['I forgot my password. What do I do?', 'Select Forgot password? on the login page and follow the steps.'],
        ['Can I delete my account?', 'Yes. Please contact us and we will help you. Some records may be kept as the law or safety needs require.'],
        ['Who can see my details?', 'NGOs and donors see only the contact details needed to complete a donation. Administrators can see account details to keep the platform safe.'],
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">Frequently Asked Questions</h1>
          <p className="mt-2 text-lg text-stone-700">Quick answers to common questions. Cannot find yours?</p>
        </div>
        <Link to="/contact" className="btn-primary">Contact Us</Link>
      </div>

      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.title} className="space-y-3">
            <h2 className="text-2xl font-bold text-stone-900">{group.title}</h2>
            <div className="space-y-3">
              {group.items.map(([q, a]) => (
                <div key={q} className="card-surface p-5">
                  <h3 className="text-base font-bold text-stone-900 font-sans">{q}</h3>
                  <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
