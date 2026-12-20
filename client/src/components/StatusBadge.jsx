const STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-50 text-sky-800 border-sky-200',
  'On the Way': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Collected: 'bg-teal-50 text-teal-800 border-teal-200',
  Delivered: 'bg-brand-50 text-brand-800 border-brand-200',
  Cancelled: 'bg-stone-100 text-stone-700 border-stone-300',
  Expired: 'bg-red-50 text-red-800 border-red-200',
  'Request Received': 'bg-amber-50 text-amber-800 border-amber-200',
  'NGO Matched': 'bg-sky-50 text-sky-800 border-sky-200',
  'Food on the Way': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Ready for Pickup': 'bg-teal-50 text-teal-800 border-teal-200',
  Completed: 'bg-brand-50 text-brand-800 border-brand-200',
  'Could Not Be Matched': 'bg-red-50 text-red-800 border-red-200',
  submitted: 'bg-amber-50 text-amber-800 border-amber-200',
  under_review: 'bg-sky-50 text-sky-800 border-sky-200',
  approved: 'bg-brand-50 text-brand-800 border-brand-200',
  more_info_needed: 'bg-orange-50 text-orange-800 border-orange-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  active: 'bg-brand-50 text-brand-800 border-brand-200',
  paused: 'bg-red-50 text-red-800 border-red-200',
};

const LABELS = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  approved: 'Approved',
  more_info_needed: 'More information needed',
  rejected: 'Rejected',
};

export default function StatusBadge({ status }) {
  const cls = STYLES[status] || 'bg-stone-100 text-stone-700 border-stone-200';
  const label = LABELS[status] || status;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold border ${cls}`}
    >
      {label}
    </span>
  );
}
