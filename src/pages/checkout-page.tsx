import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ShieldCheck, CreditCard, Banknote } from 'lucide-react'
import { toast } from 'sonner'
import { useMarketplace } from '../context/marketplace-context'
import { useAuth } from '../context/auth-context'
import { Button } from '@/components/ui/button'
import { apiFetch } from '@/lib/api'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { cart, placeOrder, clearCart } = useMarketplace()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    payment: 'card',
  })

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await apiFetch<any>('/user', { method: 'GET' });
        if (response && response.status && response.data) {
          const fullName = response.data.name || '';
          const nameParts = fullName.trim().split(' ');
          const firstName = nameParts[0] || '';
          const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
          
          setForm((prev) => ({
            ...prev,
            firstName: firstName || prev.firstName,
            lastName: lastName || prev.lastName,
            email: response.data.email || prev.email,
            phone: response.data.mobile || response.data.phone || prev.phone,
            address: response.data.address || prev.address,
            // Assuming city might be a separate field or part of address. We'll leave it as is if not found.
          }));
        }
      } catch (err) {
        console.error('Failed to pre-fill user data for checkout', err);
      }
    };
    fetchUserData();
  }, []);

  if (cart.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-text-main dark:text-white">Nothing to checkout</h1>
        <p className="text-text-secondary">Add items to your cart before continuing.</p>
        <Button
          onClick={() => navigate('/')}
          className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary-hover"
        >
          Browse listings
        </Button>
      </main>
    )
  }

  const startCheckout = async (orderId: number) => {
    try {
      const payload = {
        orderId: orderId,
        items: cart.map(item => ({
          productId: Number(item.productId),
          qty: item.quantity
        }))
      };

      const response = await apiFetch<any>('/checkout/hash', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response || !response.status) {
        toast.error(response?.message || 'Failed to generate payment secure hash');
        setIsSubmitting(false);
        return;
      }

      const payment = {
        sandbox: true,
        merchant_id: response.data.merchantId,
        return_url: "http://localhost:5173/checkout-success",
        cancel_url: "http://localhost:5173/checkout-cancel",
        notify_url: "http://localhost:8080/Wikka_LK-1.0/api/checkout/notify",
        order_id: response.data.orderId,
        items: "Wikka.lk Order #" + response.data.orderId,
        amount: response.data.amount,
        currency: response.data.currency,
        hash: response.data.hash,
        first_name: form.firstName,
        last_name: form.lastName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        country: "Sri Lanka"
      };

      if (!window.payhere) {
        toast.error("Payment gateway not loaded yet. Please try again.");
        setIsSubmitting(false);
        return;
      }

      window.payhere.onCompleted = function (completedOrderId: string) {
        console.log("Payment completed. OrderID:" + completedOrderId);
        toast.success('Payment successful! Order placed.');
        clearCart();
        navigate('/buyer');
      };

      window.payhere.onDismissed = function () {
        console.log("Payment dismissed");
        toast.error("Payment was cancelled.");
        setIsSubmitting(false);
      };

      window.payhere.onError = function (error: string) {
        console.log("Error:" + error);
        toast.error("Payment error: " + error);
        setIsSubmitting(false);
      };

      window.payhere.startPayment(payment);

    } catch (e) {
      toast.error('Payment initialization failed');
      setIsSubmitting(false);
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const orderPayload = {
        userId: user?.id ? Number(user.id) : 1, // Fallback to 1 or throw if auth required
        shippingAddress: `${form.address}, ${form.city}`,
        shippingMethodId: 1, // Default shipping method
        items: cart.map(item => ({
          productId: Number(item.productId),
          qty: item.quantity
        }))
      }

      const orderResponse = await apiFetch<any>('/order', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
      })

      if (!orderResponse || !orderResponse.status || !orderResponse.data || !orderResponse.data.orderId) {
        toast.error('Failed to create order on the server.')
        setIsSubmitting(false)
        return
      }

      const orderId = orderResponse.data.orderId

      // Record it locally if needed to clear from context UI later
      placeOrder()

      if (form.payment === 'card') {
        startCheckout(orderId)
      } else {
        toast.success('Order placed successfully (Cash on Delivery)')
        clearCart()
        navigate('/buyer')
        setIsSubmitting(false)
      }
    } catch (error) {
      toast.error('Could not create order')
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-8 lg:px-8">
      <h1 className="text-3xl font-extrabold text-text-main dark:text-white">Secure Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-6 rounded-[2rem] border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark p-6 sm:p-10 shadow-sm">
        
        <h2 className="text-xl font-bold text-text-main dark:text-white border-b border-border-light dark:border-border-dark pb-3">Billing Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-bold text-text-main dark:text-gray-300">
            First Name
            <input
              value={form.firstName}
              onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
              className="rounded-xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-4 py-3 text-text-main dark:text-white outline-none focus:ring-2 focus:ring-primary font-medium"
              required
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-bold text-text-main dark:text-gray-300">
            Last Name
            <input
              value={form.lastName}
              onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
              className="rounded-xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-4 py-3 text-text-main dark:text-white outline-none focus:ring-2 focus:ring-primary font-medium"
              required
            />
          </label>
        </div>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-bold text-text-main dark:text-gray-300">
            Email Address
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className="rounded-xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-4 py-3 text-text-main dark:text-white outline-none focus:ring-2 focus:ring-primary font-medium"
              required
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-bold text-text-main dark:text-gray-300">
            Phone Number
            <input
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              className="rounded-xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-4 py-3 text-text-main dark:text-white outline-none focus:ring-2 focus:ring-primary font-medium"
              required
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
           <label className="flex flex-col gap-2 text-sm font-bold text-text-main dark:text-gray-300">
             Delivery Address
             <input
               value={form.address}
               onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
               className="rounded-xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-4 py-3 text-text-main dark:text-white outline-none focus:ring-2 focus:ring-primary font-medium"
               required
             />
           </label>
           <label className="flex flex-col gap-2 text-sm font-bold text-text-main dark:text-gray-300">
             City
             <input
               value={form.city}
               onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
               className="rounded-xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-4 py-3 text-text-main dark:text-white outline-none focus:ring-2 focus:ring-primary font-medium"
               required
             />
           </label>
        </div>

        <h2 className="text-xl font-bold text-text-main dark:text-white border-b border-border-light dark:border-border-dark pb-3 mt-4">Payment Method</h2>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={`relative flex cursor-pointer rounded-2xl border-2 p-5 transition-all ${form.payment === 'card' ? 'border-primary bg-primary/5' : 'border-border-light dark:border-border-dark hover:border-gray-300'}`}>
            <input type="radio" name="payment" value="card" checked={form.payment === 'card'} onChange={(e) => setForm(prev => ({ ...prev, payment: e.target.value }))} className="sr-only" />
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-3">
                <CreditCard className={`size-6 ${form.payment === 'card' ? 'text-primary' : 'text-text-secondary'}`} />
                <span className={`font-bold ${form.payment === 'card' ? 'text-primary' : 'text-text-main dark:text-white'}`}>PayHere Secure (Card)</span>
              </div>
              <div className={`flex size-6 items-center justify-center rounded-full border-2 ${form.payment === 'card' ? 'border-primary' : 'border-gray-300'}`}>
                {form.payment === 'card' && <div className="size-3 rounded-full bg-primary" />}
              </div>
            </div>
          </label>
          <label className={`relative flex cursor-pointer rounded-2xl border-2 p-5 transition-all ${form.payment === 'cash' ? 'border-primary bg-primary/5' : 'border-border-light dark:border-border-dark hover:border-gray-300'}`}>
            <input type="radio" name="payment" value="cash" checked={form.payment === 'cash'} onChange={(e) => setForm(prev => ({ ...prev, payment: e.target.value }))} className="sr-only" />
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-3">
                <Banknote className={`size-6 ${form.payment === 'cash' ? 'text-primary' : 'text-text-secondary'}`} />
                <span className={`font-bold ${form.payment === 'cash' ? 'text-primary' : 'text-text-main dark:text-white'}`}>Cash on Delivery</span>
              </div>
              <div className={`flex size-6 items-center justify-center rounded-full border-2 ${form.payment === 'cash' ? 'border-primary' : 'border-gray-300'}`}>
                {form.payment === 'cash' && <div className="size-3 rounded-full bg-primary" />}
              </div>
            </div>
          </label>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-lg font-bold text-white hover:bg-primary-hover shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          {isSubmitting ? (
            'Processing Securely...'
          ) : (
            <>
              {form.payment === 'card' ? <ShieldCheck className="size-5" /> : <CheckCircle2 className="size-5" />}
              {form.payment === 'card' ? 'Pay Now securely' : 'Place Order'}
            </>
          )}
        </Button>
      </form>
    </main>
  )
}
