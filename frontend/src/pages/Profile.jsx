
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    const loadProfile = async () => {
      try {
        const [profileRes, ordersRes, addressRes] = await Promise.all([
          api.get("/auth/profile"),
          api.get("/orders/my-orders"),
          api.get("/addresses"),
        ]);

        setUser(profileRes.data.user);
        setOrders(ordersRes.data.orders || []);
        setAddresses(addressRes.data.addresses || []);
      } catch (error) {
        console.error("Profile loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="p-10 text-center">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 lg:px-20">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-center font-serif text-4xl">My Account</h1>
        <p className="mb-10 text-center text-xs tracking-[3px] text-[#8b7967]">
          WELCOME TO LUMIÈRE
        </p>

        <div className="mb-8 border border-[#e5ddd2] bg-white p-6">
          <h2 className="mb-4 font-serif text-2xl">Personal Information</h2>

          {user ? (
            <div className="space-y-2 text-sm">
              <p><strong>Name:</strong> {user.full_name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Account Type:</strong> {user.role}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Unable to load user information.</p>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="border border-[#e5ddd2] bg-white p-6">
            <h2 className="mb-2 font-serif text-2xl">My Orders</h2>
            <p className="text-3xl">{orders.length}</p>
            <p className="mt-1 text-sm text-gray-500">Total orders placed</p>
            <button onClick={() => navigate("/orders")} className="mt-5 text-xs tracking-widest underline">
              VIEW ORDERS
            </button>
          </div>

          <div className="border border-[#e5ddd2] bg-white p-6">
            <h2 className="mb-2 font-serif text-2xl">My Wishlist</h2>
            <p className="text-sm text-gray-500">Your saved favourite products</p>
            <button onClick={() => navigate("/wishlist")} className="mt-5 text-xs tracking-widest underline">
              VIEW WISHLIST
            </button>
          </div>

          <div className="border border-[#e5ddd2] bg-white p-6 sm:col-span-2">
            <h2 className="mb-4 font-serif text-2xl">My Addresses</h2>
            <p className="mb-4 text-3xl">{addresses.length}</p>

            {addresses.map((address) => (
              <div key={address.address_id} className="mb-3 border-t border-[#eee6dc] pt-3 text-sm">
                <p>{address.full_address}</p>
                <p>{address.city} {address.postal_code}</p>
                <p>{address.phone}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={logout}
          className="mt-8 bg-[#29251f] px-8 py-3 text-xs tracking-[2px] text-white hover:bg-[#8b7967]"
        >
          LOG OUT
        </button>
      </div>
    </div>
  );
}

export default Profile;
