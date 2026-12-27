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

function AddressForm({ initialData, onSubmit, submitLabel = 'Save address' }) {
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
      <TextField label="Label" name="label" formData={formData} onChange={handleChange} />
      <TextField label="Address line" name="addressLine" formData={formData} onChange={handleChange} />
      <TextField label="City" name="city" formData={formData} onChange={handleChange} />
      <TextField label="State" name="state" formData={formData} onChange={handleChange} />
      <TextField label="Pincode" name="pincode" formData={formData} onChange={handleChange} />
      <label className="flex items-center gap-3">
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
        className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white md:col-span-2"
      >
        {submitLabel}
      </button>
    </form>
  );
}

function TextField({ label, name, formData, onChange }) {
  return (
    <label>
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <input
        name={name}
        value={formData[name]}
        onChange={onChange}
        required
        className="w-full rounded-xl border border-slate-300 px-4 py-3"
      />
    </label>
  );
}

export default AddressForm;

