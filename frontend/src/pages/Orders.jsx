
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/my-orders");
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) {
    return <div className="p-10 text-center">Loading your orders...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 lg:px-20">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-center font-serif text-4xl">
          My Orders
        </h1>
        <p className="mb-10 text-center text-xs tracking-[3px] text-[#8b7967]">
          YOUR PURCHASE HISTORY
        </p>

        {error && <p className="text-center text-red-600">{error}</p>}

        {!error && orders.length === 0 ? (
          <div className="py-16 text-center">
            <p className="mb-5 text-gray-500">You haven't placed any orders yet.</p>
            <button
              onClick={() => navigate("/products")}
              className="bg-[#29251f] px-8 py-3 text-xs tracking-[2px] text-white"
            >
              EXPLORE PRODUCTS
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.order_id}
                className="border border-[#e5ddd2] bg-white p-6"
              >
                <div className="mb-5 flex flex-wrap justify-between gap-3 border-b border-[#e5ddd2] pb-4">
                  <div>
                    <p className="text-xs text-gray-500">Order ID</p>
                    <p className="font-medium">#{order.order_id}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Order Date</p>
                    <p className="text-sm">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Status</p>
                    <span className="text-sm font-medium capitalize text-[#987b5d]">
                      {order.order_status}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Payment Method</p>
                    <p className="text-sm uppercase">{order.payment_method}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500">Total Amount</p>
                    <p className="font-medium">
                      Rs. {Number(order.total_amount).toLocaleString("en-PK")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
