import { useEffect, useState } from 'react';
import { Check, MapPin, Pencil, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import AddressForm from '../../components/customer/AddressForm';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  addAddress,
  editAddress,
  loadAddresses,
  makeAddressDefault,
  removeAddress,
} from '../../redux/addressSlice';

function AddressesPage() {
  const dispatch = useDispatch();
  const { addresses, loading, loaded, error } = useSelector(
    (state) => state.address,
  );
  const [editingAddress, setEditingAddress] = useState(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!loaded) {
      dispatch(loadAddresses());
    }
  }, [dispatch, loaded]);

  async function handleSubmit(addressData) {
    setFeedback('');
    try {
      if (editingAddress) {
        await dispatch(
          editAddress({
            addressId: editingAddress._id,
            addressData,
          }),
        ).unwrap();
        setEditingAddress(null);
        setFeedback('Address updated.');
      } else {
        await dispatch(addAddress(addressData)).unwrap();
        setFeedback('New address saved.');
      }
    } catch {
      // Handled via Redux error state
    }
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Manage delivery addresses
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Keep your saved locations up to date for faster checkout.
        </p>

        <div className="fe-card mt-7 p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
              {editingAddress ? 'Edit address' : 'Add a new address'}
            </h2>
            {editingAddress && (
              <button
                type="button"
                onClick={() => setEditingAddress(null)}
                className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              >
                Cancel edit
              </button>
            )}
          </div>
          <AddressForm
            key={editingAddress?._id || 'new'}
            initialData={editingAddress}
            onSubmit={handleSubmit}
            submitLabel={editingAddress ? 'Save changes' : 'Add address'}
            submitting={loading}
          />
        </div>

        {error && (
          <p role="alert" className="fe-alert-error mt-5">
            {error}
          </p>
        )}
        {feedback && !error && (
          <p role="status" className="fe-alert-success mt-5">
            {feedback}
          </p>
        )}

        <div className="mt-7 space-y-3.5">
          {addresses.map((address) => (
            <article key={address._id} className="fe-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                    <MapPin size={19} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold text-slate-950 dark:text-white">
                        {address.label}
                      </h2>
                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check size={12} />
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {address.addressLine}, {address.city}, {address.state} -{' '}
                      {address.pincode}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingAddress(address)}
                    className="fe-btn-secondary !px-3 !py-1.5 !text-xs"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => dispatch(makeAddressDefault(address._id))}
                      className="fe-btn-secondary !px-3 !py-1.5 !text-xs"
                    >
                      Set default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dispatch(removeAddress(address._id))}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {addresses.length === 0 && (
          <p className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No delivery addresses saved yet.
          </p>
        )}
      </section>
    </main>
  );
}

export default AddressesPage;
