import { useEffect, useState } from 'react';
import { DEMO_ADDRESS_FORM } from '../../utils/demoData';

const emptyAddress = DEMO_ADDRESS_FORM;

function getFormData(address) {
  if (!address) {
    return emptyAddress;
  }

  return {
    label: address.label || 'Home',
    addressLine: address.addressLine || '',
    city: address.city || '',
    state: address.state || '',
    pincode: address.pincode || '',
    isDefault: Boolean(address.isDefault),
  };
}

function AddressForm({ initialData, onSubmit, submitLabel = 'Save address', submitting = false }) {
  const [formData, setFormData] = useState(emptyAddress);

  useEffect(() => {
    setFormData(getFormData(initialData));
  }, [initialData]);

  function handleChange(event) {
    const value =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value;
    setFormData({ ...formData, [event.target.name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(formData);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      <TextField
        label="Label"
        name="label"
        placeholder="Home, Work, etc."
        formData={formData}
        onChange={handleChange}
      />
      <TextField
        label="Address line"
        name="addressLine"
        placeholder="House no., street, landmark"
        autoComplete="street-address"
        formData={formData}
        onChange={handleChange}
      />
      <TextField
        label="City"
        name="city"
        autoComplete="address-level2"
        formData={formData}
        onChange={handleChange}
      />
      <TextField
        label="State"
        name="state"
        autoComplete="address-level1"
        formData={formData}
        onChange={handleChange}
      />
      <TextField
        label="Pincode"
        name="pincode"
        autoComplete="postal-code"
        inputMode="numeric"
        pattern="[0-9]{6}"
        maxLength={6}
        title="Enter a 6-digit pincode"
        formData={formData}
        onChange={handleChange}
      />
      <label className="flex cursor-pointer items-center gap-3 self-end pb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
        <input
          type="checkbox"
          name="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
        />
        Make this my default address
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="fe-btn-primary md:col-span-2"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}

function TextField({
  label,
  name,
  formData,
  onChange,
  placeholder = '',
  autoComplete,
  inputMode,
  pattern,
  maxLength,
  title,
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <input
        name={name}
        value={formData[name]}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        pattern={pattern}
        maxLength={maxLength}
        title={title}
        required
        className="fe-input"
      />
    </label>
  );
}

export default AddressForm;
