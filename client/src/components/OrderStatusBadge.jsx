const statusDetails = {
  placed: {
    label: 'Waiting for restaurant',
    color: 'bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60',
    dot: 'bg-amber-500',
  },
  accepted: {
    label: 'Accepted',
    color: 'bg-sky-50 text-sky-800 ring-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800/60',
    dot: 'bg-sky-500',
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-rose-50 text-rose-800 ring-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/60',
    dot: 'bg-rose-500',
  },
  preparing: {
    label: 'Preparing',
    color: 'bg-orange-50 text-orange-800 ring-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:ring-orange-800/60',
    dot: 'bg-orange-500',
  },
  ready_for_pickup: {
    label: 'Ready for pickup',
    color: 'bg-violet-50 text-violet-800 ring-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-800/60',
    dot: 'bg-violet-500',
  },
  assigned: {
    label: 'Partner assigned',
    color: 'bg-indigo-50 text-indigo-800 ring-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-indigo-800/60',
    dot: 'bg-indigo-500',
  },
  picked_up: {
    label: 'Picked up',
    color: 'bg-blue-50 text-blue-800 ring-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-800/60',
    dot: 'bg-blue-500',
  },
  out_for_delivery: {
    label: 'On the way',
    color: 'bg-cyan-50 text-cyan-800 ring-cyan-200/80 dark:bg-cyan-950/50 dark:text-cyan-300 dark:ring-cyan-800/60',
    dot: 'bg-cyan-500',
  },
  delivered: {
    label: 'Delivered',
    color: 'bg-emerald-50 text-emerald-800 ring-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
    dot: 'bg-slate-400',
  },
};

function OrderStatusBadge({ status }) {
  const details = statusDetails[status] || {
    label: status?.replaceAll('_', ' ') || 'Status unavailable',
    color: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${details.color}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${details.dot}`} aria-hidden="true" />
      {details.label}
    </span>
  );
}

export default OrderStatusBadge;
