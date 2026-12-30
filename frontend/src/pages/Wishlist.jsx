import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function Wishlist() {
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWishlist = async () => {
    try {
      const response = await api.get("/wishlist");
      setWishlist(response.data.wishlist || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setError("Please login to view your wishlist.");
      setLoading(false);
      return;
    }

    fetchWishlist();
  }, []);

  const removeItem = async (id) => {
    try {
      await api.delete(`/wishlist/${id}`);
      await fetchWishlist();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to remove product.");
    }
  };

  return (
    <>
      <Navbar />

      <section className="min-h-[70vh] bg-[#faf8f4] px-5 py-16 sm:px-10 lg:px-16">
        <p className="text-center text-xs tracking-[4px] text-[#9b8062]">
          YOUR FAVOURITES
        </p>

        <h1 className="mt-3 text-center font-serif text-4xl">
          My Wishlist
        </h1>

        {loading ? (
          <p className="py-20 text-center">Loading wishlist...</p>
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
        ) : wishlist.length === 0 ? (
          <div className="mx-auto mt-12 max-w-xl border border-[#e9e2d8] p-10 text-center">
            <p className="text-lg">Your wishlist is currently empty.</p>
            <Link
              to="/products"
              className="mt-7 inline-block bg-[#29251f] px-8 py-4 text-xs tracking-[2px] text-white"
            >
              EXPLORE PRODUCTS
            </Link>
          </div>
        ) : (
          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {wishlist.map((item) => (
              <div key={item.wishlist_id}>
                <Link to={`/product/${item.product_id}`}>
                  <div className="flex aspect-[3/4] items-center justify-center bg-[#e9dfd2]">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-serif text-xl text-[#8c7966]">
                        LUMIÈRE
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-[10px] tracking-[2px] text-[#9b8062]">
                    {item.brand_name}
                  </p>

                  <h2 className="mt-2 text-sm">{item.product_name}</h2>

                  <p className="mt-2 text-sm text-[#75695d]">
                    Rs. {Number(item.sale_price || item.price).toLocaleString("en-PK")}
                  </p>
                </Link>

                <button
                  onClick={() => removeItem(item.wishlist_id)}
                  className="mt-3 text-xs tracking-wider text-red-700"
                >
                  REMOVE ♡
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Wishlist;