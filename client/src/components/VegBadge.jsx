function VegBadge({ isVeg, showLabel = false }) {
  const colorClass = isVeg
    ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
    : 'border-rose-600 text-rose-600 dark:border-rose-400 dark:text-rose-400';
  const dotClass = isVeg
    ? 'bg-emerald-600 dark:bg-emerald-400'
    : 'bg-rose-600 dark:bg-rose-400';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border-2 ${colorClass}`}
        aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
        title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      >
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      </span>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          {isVeg ? 'Veg' : 'Non-veg'}
        </span>
      )}
    </span>
  );
}

export default VegBadge;
