const statusDetails = {
  placed: { label: 'Waiting for restaurant', color: 'bg-amber-100 text-amber-800' },
  accepted: { label: 'Accepted', color: 'bg-sky-100 text-sky-800' },
  rejected: { label: 'Rejected', color: 'bg-rose-100 text-rose-800' },
  preparing: { label: 'Being prepared', color: 'bg-orange-100 text-orange-800' },
  ready_for_pickup: { label: 'Ready for pickup', color: 'bg-violet-100 text-violet-800' },
  assigned: { label: 'Delivery partner assigned', color: 'bg-indigo-100 text-indigo-800' },
  picked_up: { label: 'Picked up', color: 'bg-blue-100 text-blue-800' },
  out_for_delivery: { label: 'On the way', color: 'bg-cyan-100 text-cyan-800' },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Cancelled', color: 'bg-slate-200 text-slate-700' },
};

function OrderStatusBadge({ status }) {
  const details = statusDetails[status] || {
    label: status?.replaceAll('_', ' ') || 'Status unavailable',
    color: 'bg-slate-100 text-slate-700',
  };

  return (
    <span
      className={`inline-flex min-h-9 items-center rounded-full px-3 py-1.5 text-sm font-bold ${details.color}`}
    >
      {details.label}
    </span>
  );
}

export default OrderStatusBadge;
