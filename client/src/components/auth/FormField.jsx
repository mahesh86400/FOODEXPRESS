function FormField({ label, error, ...inputProps }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      <input
        {...inputProps}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 shadow-sm"
      />
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

export default FormField;

