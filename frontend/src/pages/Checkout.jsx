
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Checkout() {
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_address: "",
    city: "",
    postal_code: "",
    phone: "",
  });

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    const loadCheckout = async () => {
      try {
        const [addressRes, cartRes] = await Promise.all([
          api.get("/addresses"),
          api.get("/cart"),
        ]);

        const savedAddresses = addressRes.data.addresses || [];
        setAddresses(savedAddresses);

        if (savedAddresses.length > 0) {
          setSelectedAddress(String(savedAddresses[0].address_id));
        }

        setCart(cartRes.data.cart || []);
        setTotal(Number(cartRes.data.total_amount || 0));
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load checkout details.");
      } finally {
        setLoading(false);
      }
    };

    loadCheckout();
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setPlacingOrder(true);

    try {
      let addressId = selectedAddress;

      if (!addressId) {
        if (!form.full_address.trim() || !form.city.trim()) {
          setError("Please enter your complete address and city.");
          setPlacingOrder(false);
          return;
        }

        const addressRes = await api.post("/addresses", form);
        addressId = addressRes.data.address?.address_id;

        if (!addressId) {
          const refreshed = await api.get("/addresses");
          const saved = refreshed.data.addresses || [];
          setAddresses(saved);
          addressId = saved[saved.length - 1]?.address_id;
        }
      }

      if (!addressId) {
        setError("Could not save your delivery address.");
        setPlacingOrder(false);
        return;
      }

      const response = await api.post("/orders/checkout", {
        address_id: Number(addressId),
        payment_method: "cod",
      });

      alert(`Order placed successfully! Order ID: ${response.data.order_id}`);
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.message || "Could not place your order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#faf8f4] p-10 text-center">Loading checkout...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 lg:px-20">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-center font-serif text-4xl text-[#29251f]">
          Checkout
        </h1>
        <p className="mb-10 text-center text-xs tracking-[3px] text-[#8b7967]">
          COMPLETE YOUR ORDER
        </p>

        <div className="grid gap-10 md:grid-cols-2">
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            <section>
              <h2 className="mb-5 border-b border-[#e5ddd2] pb-3 font-serif text-2xl">
                Delivery Address
              </h2>

              {addresses.length > 0 && (
                <div className="mb-6 space-y-3">
                  <p className="text-sm font-medium">Choose a saved address:</p>

                  {addresses.map((address) => (
                    <label
                      key={address.address_id}
                      className="flex cursor-pointer gap-3 rounded border border-[#e5ddd2] p-4"
                    >
                      <input
                        type="radio"
                        name="address"
                        value={address.address_id}
                        checked={selectedAddress === String(address.address_id)}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                      />
                      <span className="text-sm leading-6">
                        {address.full_address}, {address.city}
                        {address.postal_code && ` - ${address.postal_code}`}
                        {address.phone && ` | ${address.phone}`}
                      </span>
                    </label>
                  ))}

                  <button
                    type="button"
                    onClick={() => setSelectedAddress("")}
                    className="text-sm text-[#987b5d] underline"
                  >
                    + Add a new address
                  </button>
                </div>
              )}

              {!selectedAddress && (
                <div className="space-y-4">
                  <p className="text-sm font-medium">Enter delivery details:</p>

                  <textarea
                    name="full_address"
                    value={form.full_address}
                    onChange={handleChange}
                    placeholder="Complete address"
                    required
                    rows={3}
                    className="w-full border border-[#ded5c9] bg-white p-3 text-sm outline-none focus:border-[#987b5d]"
                  />

                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                    className="w-full border border-[#ded5c9] bg-white p-3 text-sm outline-none focus:border-[#987b5d]"
                  />

                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Phone number"
                    className="w-full border border-[#ded5c9] bg-white p-3 text-sm outline-none focus:border-[#987b5d]"
                  />

                  <input
                    name="postal_code"
                    value={form.postal_code}
                    onChange={handleChange}
                    placeholder="Postal code (optional)"
                    className="w-full border border-[#ded5c9] bg-white p-3 text-sm outline-none focus:border-[#987b5d]"
                  />
                </div>
              )}
            </section>

            <section>
              <h2 className="mb-4 border-b border-[#e5ddd2] pb-3 font-serif text-2xl">
                Payment Method
              </h2>
              <div className="border border-[#ded5c9] bg-white p-4 text-sm">
                <label className="flex items-center gap-3">
                  <input type="radio" checked readOnly />
                  Cash on Delivery (COD)
                </label>
              </div>
            </section>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={placingOrder || cart.length === 0}
              className="w-full bg-[#29251f] py-4 text-xs tracking-[3px] text-white transition hover:bg-[#8b7967] disabled:opacity-50"
            >
              {placingOrder ? "PLACING ORDER..." : "PLACE ORDER"}
            </button>
          </form>

          <section className="h-fit border border-[#e5ddd2] bg-white p-6">
            <h2 className="mb-6 border-b border-[#e5ddd2] pb-4 font-serif text-2xl">
              Order Summary
            </h2>

            {cart.length === 0 ? (
              <p className="text-sm text-gray-500">Your cart is empty.</p>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.cart_item_id} className="flex justify-between gap-4 text-sm">
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>
                    <span>
                      Rs. {(
                        Number(item.sale_price || item.price) * item.quantity
                      ).toLocaleString("en-PK")}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex justify-between border-t border-[#e5ddd2] pt-5 font-medium">
              <span>Total</span>
              <span>Rs. {total.toLocaleString("en-PK")}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
