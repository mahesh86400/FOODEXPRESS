import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AddressForm from '../../components/customer/AddressForm';
import { PageSkeleton } from '../../components/loading/Skeleton';
import { addAddress, clearAddressError, loadAddresses } from '../../redux/addressSlice';
import { loadCart } from '../../redux/cartSlice';
import { clearCurrentOrder, markOrdersStale, placeOrder } from '../../redux/orderSlice';
import { verifyOrderPayment } from '../../services/orderService';

const paymentOptions = [
  { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when food arrives', icon: Wallet },
  { value: 'upi', label: 'UPI', desc: 'Any UPI app', icon: CreditCard },
  { value: 'google_pay', label: 'Google Pay', desc: 'Fast UPI checkout', icon: CreditCard },
  { value: 'phonepe', label: 'PhonePe', desc: 'Instant UPI pay', icon: CreditCard },
  { value: 'paytm', label: 'Paytm', desc: 'Wallet or UPI', icon: CreditCard },
  { value: 'credit_card', label: 'Credit Card', desc: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { value: 'debit_card', label: 'Debit Card', desc: 'All major banks', icon: CreditCard },
  { value: 'net_banking', label: 'Net Banking', desc: 'Direct bank transfer', icon: CreditCard },
];

let razorpayLoaderPromise = null;

function loadRazorpayCheckout() {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayLoaderPromise) {
    return razorpayLoaderPromise;
  }

  razorpayLoaderPromise = new Promise((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => {
        razorpayLoaderPromise = null;
        resolve(false);
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayLoaderPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayLoaderPromise;
}

function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loaded: cartLoaded } = useSelector((state) => state.cart);
  const {
    addresses,
    loaded: addressesLoaded,
    loading: addressLoading,
    error: addressError,
  } = useSelector((state) => state.address);
  const { loading, error } = useSelector((state) => state.order);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [checkoutError, setCheckoutError] = useState('');
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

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
    if (addressesLoaded && addresses.length === 0) {
      setShowAddressForm(true);
    }
  }, [addresses.length, addressesLoaded]);

  useEffect(() => {
    return () => {
      dispatch(clearCurrentOrder());
      dispatch(clearAddressError());
    };
  }, [dispatch]);

  async function handleAddAddress(addressData) {
    try {
      const created = await dispatch(addAddress(addressData)).unwrap();
      if (created?._id) {
        setSelectedAddressId(created._id);
      }
      setShowAddressForm(false);
    } catch {
      // Error is displayed via addressError from Redux state
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      setCheckoutError('Please select or add a delivery address.');
      return;
    }

    setCheckoutError('');
    try {
      const result = await dispatch(
        placeOrder({
          addressId: selectedAddressId,
          paymentMethod,
        }),
      ).unwrap();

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
            dispatch(markOrdersStale());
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
        theme: { color: '#ea580c' },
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
      <main className="grid min-h-[80vh] place-items-center bg-slate-50 px-5 text-center dark:bg-slate-950">
        <div className="fe-card max-w-md p-10">
          <ShoppingBag size={32} className="mx-auto text-brand-600 dark:text-brand-400" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-950 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Add food from a restaurant before checking out.
          </p>
          <Link to="/restaurants" className="fe-btn-primary mt-6">
            Explore restaurants
          </Link>
        </div>
      </main>
    );
  }

  const estimatedTax = Math.round(Number(cart.totalAmount || 0) * 0.05 * 100) / 100;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-5xl">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
        >
          <ArrowLeft size={15} />
          Back to cart
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Checkout
        </h1>

        <div className="mt-7 grid gap-7 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="fe-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-950 dark:text-white">
                  <MapPin size={19} className="text-brand-600 dark:text-brand-400" />
                  Delivery address
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((current) => !current)}
                  className="text-sm font-bold text-brand-700 hover:underline dark:text-brand-400"
                >
                  {showAddressForm ? 'Hide form' : '+ Add new address'}
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {addresses.map((address) => {
                  const selected = selectedAddressId === address._id;
                  return (
                    <label
                      key={address._id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        selected
                          ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500 dark:border-brand-500 dark:bg-brand-950/30'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={address._id}
                        checked={selected}
                        onChange={(event) => setSelectedAddressId(event.target.value)}
                        className="mt-1"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm font-extrabold text-slate-950 dark:text-white">
                            {address.label}
                          </strong>
                          {address.isDefault && (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              Default
                            </span>
                          )}
                        </span>
                        <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">
                          {address.addressLine}, {address.city}, {address.state} -{' '}
                          {address.pincode}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {addresses.length === 0 && (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  Add your first delivery address below to continue.
                </p>
              )}

              {showAddressForm && (
                <div className="mt-6 border-t border-slate-100 pt-6 dark:border-slate-800">
                  <h3 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
                    New delivery address
                  </h3>
                  <AddressForm
                    onSubmit={handleAddAddress}
                    submitLabel="Save & select address"
                    submitting={addressLoading}
                  />
                </div>
              )}

              {addressError && (
                <p role="alert" className="fe-alert-error mt-4">
                  {addressError}
                </p>
              )}
            </section>

            <section className="fe-card p-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-950 dark:text-white">
                <Wallet size={19} className="text-brand-600 dark:text-brand-400" />
                Payment method
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {paymentOptions.map((option) => {
                  const selected = paymentMethod === option.value;
                  const Icon = option.icon;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                        selected
                          ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500 dark:border-brand-500 dark:bg-brand-950/30'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={option.value}
                        checked={selected}
                        onChange={(event) => setPaymentMethod(event.target.value)}
                      />
                      <Icon size={17} className="shrink-0 text-slate-500 dark:text-slate-400" />
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-slate-900 dark:text-white">
                          {option.label}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                          {option.desc}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {paymentMethod !== 'cod' && (
                <p className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                  <ShieldCheck size={16} className="shrink-0" />
                  You&apos;ll complete payment securely via Razorpay Standard Checkout.
                </p>
              )}
            </section>
          </div>

          <aside className="fe-card h-fit p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
              Order summary
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {cart.restaurant?.name}
            </p>
            <div className="mt-4 space-y-2.5 text-sm">
              {cart.items.map((item) => (
                <div key={item.food} className="flex justify-between gap-3">
                  <span className="text-slate-600 dark:text-slate-400">
                    {item.name} × {item.quantity}
                  </span>
                  <strong className="shrink-0 font-bold text-slate-900 dark:text-white">
                    ₹{Number(item.price) * Number(item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Item subtotal</span>
                <span>₹{cart.totalAmount}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Est. tax (5%)</span>
                <span>₹{estimatedTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Delivery fee</span>
                <span>Set by restaurant</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-lg font-extrabold text-slate-950 dark:border-slate-800 dark:text-white">
              <span>Est. total</span>
              <span>₹{(Number(cart.totalAmount) + estimatedTax).toFixed(2)}+</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Exact delivery fee and tax are computed securely on the server.
            </p>

            {(error || checkoutError) && (
              <p role="alert" className="fe-alert-error mt-4">
                {checkoutError || error}
              </p>
            )}

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={!selectedAddressId || loading || verifyingPayment}
              className="fe-btn-primary mt-5 w-full py-3.5"
            >
              {loading
                ? 'Preparing checkout...'
                : verifyingPayment
                  ? 'Verifying payment...'
                  : paymentMethod === 'cod'
                    ? 'Place order (COD)'
                    : 'Pay securely'}
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default CheckoutPage;
