import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AddressForm from '../../components/customer/AddressForm';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  addAddress,
  loadAddresses,
} from '../../redux/addressSlice';
import { loadCart } from '../../redux/cartSlice';
import { clearCurrentOrder, placeOrder } from '../../redux/orderSlice';
import { verifyOrderPayment } from '../../services/orderService';

const paymentOptions = [
  { value: 'cod', label: 'Cash on Delivery' },
  { value: 'upi', label: 'UPI' },
  { value: 'google_pay', label: 'Google Pay' },
  { value: 'phonepe', label: 'PhonePe' },
  { value: 'paytm', label: 'Paytm' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'net_banking', label: 'Net Banking' },
];

function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loaded: cartLoaded } = useSelector((state) => state.cart);
  const {
    addresses,
    loaded: addressesLoaded,
    error: addressError,
  } = useSelector(
    (state) => state.address,
  );
  const { loading, error } = useSelector((state) => state.order);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [checkoutError, setCheckoutError] = useState('');
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    if (!cartLoaded) {
      dispatch(loadCart());
    }
    if (!addressesLoaded) {
      dispatch(loadAddresses());
    }
  }, [addressesLoaded, cartLoaded, dispatch]);

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const defaultAddress =
        addresses.find((address) => address.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress._id);
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    return () => dispatch(clearCurrentOrder());
  }, [dispatch]);

  function handleAddAddress(addressData) {
    dispatch(addAddress(addressData));
  }

  function loadRazorpayCheckout() {
    if (window.Razorpay) {
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      return;
    }

    setCheckoutError('');
    try {
      const result = await dispatch(placeOrder({
        addressId: selectedAddressId,
        paymentMethod,
      })).unwrap();

      if (paymentMethod === 'cod') {
        navigate('/orders', { replace: true });
        return;
      }

      const isCheckoutLoaded = await loadRazorpayCheckout();
      if (!isCheckoutLoaded) {
        setCheckoutError('Unable to load Razorpay Checkout. Please try again.');
        return;
      }

      const checkout = new window.Razorpay({
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: 'FoodExpress',
        description: 'FoodExpress order payment',
        order_id: result.razorpayOrderId,
        handler: async (paymentResponse) => {
          setVerifyingPayment(true);
          try {
            await verifyOrderPayment({
              orderId: result.order._id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });
            await dispatch(loadCart());
            navigate('/orders', { replace: true });
          } catch (paymentError) {
            setCheckoutError(
              paymentError.response?.data?.message ||
                'Payment verification failed. Your cart is still saved; please retry.',
            );
          } finally {
            setVerifyingPayment(false);
          }
        },
        modal: {
          ondismiss() {
            setCheckoutError('Payment was cancelled. Your cart is still saved.');
          },
        },
        notes: { orderId: result.order._id },
        theme: { color: '#0f766e' },
      });
      checkout.on('payment.failed', (event) => {
        setCheckoutError(
          event.error?.description || 'Payment failed. Please try again.',
        );
      });
      checkout.open();
    } catch (orderError) {
      setCheckoutError(orderError || 'Unable to start checkout. Please try again.');
    }
  }

  if (!cartLoaded || !addressesLoaded) {
    return <PageSkeleton cards={3} />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5 text-center">
        <div>
          <h1 className="text-3xl font-bold">Your cart is empty</h1>
          <p className="mt-3 text-slate-600">Add food before checkout.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Delivery address</h2>
              {addresses.map((address) => (
                <label
                  key={address._id}
                  className={`mt-4 flex cursor-pointer gap-3 rounded-xl border p-4 ${
                    selectedAddressId === address._id
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    value={address._id}
                    checked={selectedAddressId === address._id}
                    onChange={(event) => setSelectedAddressId(event.target.value)}
                  />
                  <span>
                    <strong>{address.label}</strong>
                    <span className="mt-1 block text-sm text-slate-600">
                      {address.addressLine}, {address.city}, {address.state} - {address.pincode}
                    </span>
                  </span>
                </label>
              ))}
              {addresses.length === 0 && (
                <p className="mt-4 text-slate-500">Add your first delivery address.</p>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Add a new address</h2>
              <div className="mt-5">
                <AddressForm onSubmit={handleAddAddress} submitLabel="Add address" />
              </div>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Payment method</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {paymentOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
                      paymentMethod === option.value
                        ? 'border-brand-600 bg-brand-50'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.value}
                      checked={paymentMethod === option.value}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {paymentMethod !== 'cod' && (
                <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  You will complete your payment securely in Razorpay Checkout.
                </p>
              )}
            </section>
          </div>

          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              {cart.items.map((item) => (
                <div key={item.food} className="flex justify-between gap-4">
                  <span>{item.name} × {item.quantity}</span>
                  <strong>₹{item.price * item.quantity}</strong>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-between border-t pt-5 text-xl font-bold">
              <span>Cart total</span>
              <span>₹{cart.totalAmount}</span>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Final delivery fee and tax are calculated by the backend.
            </p>
            {error && (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            {checkoutError && (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {checkoutError}
              </p>
            )}
            {addressError && (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {addressError}
              </p>
            )}
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={!selectedAddressId || loading || verifyingPayment}
              className="mt-6 w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading
                ? 'Preparing checkout...'
                : verifyingPayment
                  ? 'Verifying payment...'
                  : paymentMethod === 'cod'
                    ? 'Place order'
                    : 'Pay securely'}
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default CheckoutPage;

