import { useEffect, useState } from 'react';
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

  useEffect(() => {
    if (!loaded) {
      dispatch(loadAddresses());
    }
  }, [dispatch, loaded]);

  function handleSubmit(addressData) {
    if (editingAddress) {
      dispatch(
        editAddress({
          addressId: editingAddress._id,
          addressData,
        }),
      );
      setEditingAddress(null);
    } else {
      dispatch(addAddress(addressData));
    }
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold">Manage delivery addresses</h1>
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            {editingAddress ? 'Edit address' : 'Add a new address'}
          </h2>
          <AddressForm
            key={editingAddress?._id || 'new'}
            initialData={editingAddress}
            onSubmit={handleSubmit}
            submitLabel={editingAddress ? 'Save changes' : 'Add address'}
          />
          {editingAddress && (
            <button
              type="button"
              onClick={() => setEditingAddress(null)}
              className="mt-4 text-sm text-slate-600"
            >
              Cancel edit
            </button>
          )}
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">{error}</p>
        )}

        <div className="mt-8 space-y-4">
          {addresses.map((address) => (
            <article key={address._id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-bold">{address.label}</h2>
                  <p className="mt-2 text-slate-600">
                    {address.addressLine}, {address.city}, {address.state} - {address.pincode}
                  </p>
                  {address.isDefault && (
                    <span className="mt-3 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Default address
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 text-sm">
                  <button type="button" onClick={() => setEditingAddress(address)}>
                    Edit
                  </button>
                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => dispatch(makeAddressDefault(address._id))}
                    >
                      Set default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dispatch(removeAddress(address._id))}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {addresses.length === 0 && (
          <p className="mt-8 text-center text-slate-500">No delivery addresses saved yet.</p>
        )}
        {loading && <p className="mt-5 text-slate-500">Updating addresses...</p>}
      </section>
    </main>
  );
}

export default AddressesPage;

