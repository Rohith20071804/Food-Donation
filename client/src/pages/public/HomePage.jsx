import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Truck, Users } from 'lucide-react';
import SafetyBanner from '../../components/SafetyBanner';
import MotionBackdropSlideshow from '../../components/MotionBackdropSlideshow';
import RescueMotionSlides from '../../components/RescueMotionSlides';

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone-200/70">
        <MotionBackdropSlideshow
          images={[
            { src: '/images/hero-bg.jpg', alt: 'Warm-lit community kitchen and fresh harvest table' },
            { src: '/images/how-bg.jpg', alt: 'Food rescue volunteers packing meal boxes' },
            { src: '/images/auth-bg.jpg', alt: 'Twilight bridge connecting communities' },
          ]}
          intervalMs={5500}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <motion.div
              className="lg:col-span-7"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1.5 text-xs font-semibold text-brand-800 mb-5">
                Food Waste Reduction &amp; Food Donation Management
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold text-stone-900 leading-tight">
                Bridging surplus food with people who need it.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl">
                FoodBridge connects donors, verified NGOs and people in need, so good food gets eaten, not wasted.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register/donor" className="btn-primary">Donate Food</Link>
                <Link to="/register/ngo" className="btn-warm">Join as an NGO</Link>
                <Link to="/register/recipient" className="btn-secondary">Request Food Support</Link>
              </div>
              <div className="mt-4">
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
                >
                  See how it works <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            >
              <RescueMotionSlides />
            </motion.div>
          </div>
        </div>

        {/* Running FoodBridge title ticker across the bottom of the hero */}
        <div
          className="relative z-10 border-t border-white/10 bg-[#15120f]/65 backdrop-blur-sm py-3 overflow-hidden whitespace-nowrap select-none"
          aria-hidden="true"
        >
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="inline-flex items-center gap-10 font-display text-sm sm:text-base font-semibold tracking-[0.18em] uppercase text-[#f3b183]"
          >
            <span>FOODBRIDGE · BRIDGING SURPLUS FOOD WITH PEOPLE WHO NEED IT · ZERO WASTE · LIVE GPS RESCUE ·</span>
            <span>FOODBRIDGE · BRIDGING SURPLUS FOOD WITH PEOPLE WHO NEED IT · ZERO WASTE · LIVE GPS RESCUE ·</span>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Who We Connect</h2>
        <div className="mt-7 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="card-surface p-6 flex flex-col justify-between">
            <div>
              <div className="h-11 w-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-stone-900">Donors</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Share extra food from your home, restaurant, event or business.
              </p>
            </div>
            <Link to="/register/donor" className="mt-5 btn-secondary w-full text-center">Become a Donor</Link>
          </div>

          <div className="card-surface p-6 flex flex-col justify-between">
            <div>
              <div className="h-11 w-11 rounded-xl bg-warm-50 text-warm-700 flex items-center justify-center">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-stone-900">NGOs</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Find nearby donations and collect them for the communities you serve.
              </p>
            </div>
            <Link to="/register/ngo" className="mt-5 btn-secondary w-full text-center">Register Your NGO</Link>
          </div>

          <div className="card-surface p-6 flex flex-col justify-between">
            <div>
              <div className="h-11 w-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-stone-900">People in Need</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Request food support quickly and respectfully.
              </p>
            </div>
            <Link to="/register/recipient" className="mt-5 btn-secondary w-full text-center">Get Food Support</Link>
          </div>

          <div className="card-surface p-6 flex flex-col justify-between">
            <div>
              <div className="h-11 w-11 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-stone-900">Administrators</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Review accounts, verify NGOs and keep every donation safe.
              </p>
            </div>
            <Link to="/login?role=admin" className="mt-5 btn-secondary w-full text-center">Admin Login</Link>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-stone-200/70 py-14">
        <MotionBackdropSlideshow
          images={[
            { src: '/images/how-bg.jpg', alt: 'Volunteers organizing meal boxes' },
            { src: '/images/hero-bg.jpg', alt: 'Fresh surplus food table' },
          ]}
          intervalMs={7000}
          overlayClassName="bg-[#15120f]/82"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">How It Works</h2>
            <Link to="/how-it-works" className="btn-secondary">See Full Process</Link>
          </div>
          <div className="mt-7 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: '1', title: 'List', text: 'A donor adds details of the surplus food.' },
              { step: '2', title: 'Accept', text: 'A verified NGO accepts the donation.' },
              { step: '3', title: 'Collect', text: 'The NGO picks up the food.' },
              { step: '4', title: 'Deliver', text: 'Food reaches people who need it.' },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="card-surface p-6 hover:border-emerald-500/50 transition-colors"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white text-sm font-bold">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-stone-900">{item.title}</h3>
                <p className="mt-1.5 text-sm text-stone-600">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Why FoodBridge</h2>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              ['Fast listing', 'Add a donation in a few minutes.'],
              ['Verified NGOs', 'NGOs are reviewed before they can accept food.'],
              ['Food safety reminders', 'Clear guidance at every step.'],
              ['Live tracking', 'See where your donation is at any time.'],
              ['Simple for everyone', 'Easy to use on phone or computer.'],
            ].map(([title, desc]) => (
              <div key={title} className="card-surface p-5 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-stone-900 font-sans">{title}</h3>
                  <p className="text-sm text-stone-600 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SafetyBanner title="Food Safety Banner">
          Only donate food that is fresh, safe and properly stored. If you would not eat it yourself, please do not donate it.
        </SafetyBanner>

        <div className="rounded-3xl bg-brand-700 text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Ready to make a difference?</h2>
            <p className="mt-2 text-brand-100 text-base">
              One meal shared can mean a lot to someone. Join FoodBridge today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register/donor" className="btn-warm">Create an Account</Link>
            <Link to="/about" className="btn-secondary">Learn More</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
