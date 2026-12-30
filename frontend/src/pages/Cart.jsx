import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCart = async () => {
    try {
      const response = await api.get("/cart");

      setCart(response.data.cart || []);
      setTotal(Number(response.data.total_amount || 0));
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      setError("Please login to view your cart.");
      return;
    }

    fetchCart();
  }, []);

  const updateQuantity = async (id, quantity) => {
    try {
      await api.put(`/cart/${id}`, { quantity });
      await fetchCart();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update quantity.");
    }
  };

  const removeItem = async (id) => {
    try {
      await api.delete(`/cart/${id}`);
      await fetchCart();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to remove product.");
    }
  };

  return (
    <>
      <Navbar />

      <section className="min-h-[70vh] bg-[#faf8f4] px-5 py-16 sm:px-10 lg:px-16">
        <p className="text-center text-xs tracking-[4px] text-[#9b8062]">
          YOUR SELECTION
        </p>

        <h1 className="mt-3 text-center font-serif text-4xl">
          Shopping Cart
        </h1>

        {loading ? (
          <p className="py-20 text-center">Loading cart...</p>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => navigate("/login")}
              className="mt-6 bg-[#29251f] px-8 py-4 text-xs text-white"
            >
              LOGIN
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="mx-auto mt-12 max-w-xl border border-[#e9e2d8] p-10 text-center">
            <p className="text-lg">Your cart is currently empty.</p>
            <Link
              to="/products"
              className="mt-7 inline-block bg-[#29251f] px-8 py-4 text-xs tracking-[2px] text-white"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <div className="mx-auto mt-12 max-w-5xl">
            <div className="space-y-5">
              {cart.map((item) => (
                <div
                  key={item.cart_item_id}
                  className="grid grid-cols-1 gap-5 border-b border-[#e9e2d8] pb-6 sm:grid-cols-[120px_1fr_auto]"
                >
                  <div className="flex aspect-square items-center justify-center bg-[#e9dfd2]">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-serif text-[#8c7966]">LUMIÈRE</span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-serif text-xl">
                      {item.product_name}
                    </h2>

                    <p className="mt-2 text-sm text-[#75695d]">
                      Rs. {Number(item.sale_price || item.price).toLocaleString("en-PK")}
                    </p>

                    <div className="mt-4 flex items-center gap-4">
                      <button
                        onClick={() =>
                          updateQuantity(item.cart_item_id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="border px-3 py-1 disabled:opacity-40"
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.cart_item_id, item.quantity + 1)
                        }
                        className="border px-3 py-1"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.cart_item_id)}
                      className="mt-4 text-xs tracking-wider text-red-700"
                    >
                      REMOVE
                    </button>
                  </div>

                  <p className="font-medium">
                    Rs. {Number(item.subtotal).toLocaleString("en-PK")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-end">
              <p className="text-sm text-[#75695d]">Cart Total</p>

              <h2 className="mt-2 font-serif text-3xl">
                Rs. {total.toLocaleString("en-PK")}
              </h2>

              <button
                onClick={() => navigate("/checkout")}
                className="mt-6 w-full bg-[#29251f] px-10 py-4 text-xs tracking-[3px] text-white sm:w-auto"
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Cart;