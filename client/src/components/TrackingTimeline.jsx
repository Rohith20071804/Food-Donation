import { motion } from 'motion/react';
import { CheckCircle2, Clock } from 'lucide-react';

function fmtDate(val) {
  if (!val) return null;
  return new Date(val).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function TrackingTimeline({ donation }) {
  const ngoLabel = donation.ngoName || 'an NGO';
  const steps = [
    { key: 'Listed', title: 'Listed', description: 'Your donation is live and visible to NGOs.', time: donation.listedAt },
    { key: 'Accepted', title: 'Accepted', description: `${ngoLabel} has agreed to collect it.`, time: donation.acceptedAt },
    { key: 'On the Way', title: 'On the Way', description: 'The NGO is heading to the pickup location.', time: donation.onTheWayAt },
    { key: 'Collected', title: 'Collected', description: 'The food has been picked up.', time: donation.collectedAt },
    { key: 'Delivered', title: 'Delivered', description: 'The food has reached people in need.', time: donation.deliveredAt },
  ];

  const order = ['Pending', 'Accepted', 'On the Way', 'Collected', 'Delivered'];
  const currentIdx = order.indexOf(donation.status);

  return (
    <ol className="space-y-4" aria-label="Donation tracking timeline">
      {steps.map((step, idx) => {
        const isDone = Boolean(step.time) || (currentIdx >= idx && currentIdx !== -1);
        return (
          <motion.li
            key={step.key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, delay: idx * 0.06 }}
            className="flex items-start gap-3.5"
          >
            <div className="mt-0.5 shrink-0">
              {isDone ? (
                <CheckCircle2 className="h-6 w-6 text-brand-600" aria-hidden="true" />
              ) : (
                <Clock className="h-6 w-6 text-stone-300" aria-hidden="true" />
              )}
            </div>
            <div className="flex-1 border-b border-stone-100 pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-semibold text-sm ${isDone ? 'text-stone-900' : 'text-stone-400'}`}>
                  {idx + 1}. {step.title}
                </span>
                {step.time && <span className="text-xs text-stone-500">{fmtDate(step.time)}</span>}
              </div>
              <p className={`text-sm mt-0.5 ${isDone ? 'text-stone-600' : 'text-stone-400'}`}>
                {step.description}
              </p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
