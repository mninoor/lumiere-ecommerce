
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

function AdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders/admin/all");
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (user?.role !== "admin") {
      setError("Access denied. Admin account required.");
      setLoading(false);
      return;
    }

    fetchOrders();
  }, [navigate]);

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    setMessage("");
    setError("");

    try {
      await api.put(`/orders/admin/${orderId}/status`, { status });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.order_id === orderId
            ? { ...order, order_status: status }
            : order
        )
      );

      setMessage(`Order #${orderId} status updated to ${status}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="p-10 text-center">Loading orders...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">

        <div className="mb-10">
          <p className="mb-2 text-xs tracking-[3px] text-[#987b5d]">
            LUMIÈRE ADMINISTRATION
          </p>
          <h1 className="font-serif text-4xl text-[#29251f]">
            Manage Orders
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View customer orders and update their status.
          </p>
        </div>

        {message && (
          <p className="mb-5 border border-green-200 bg-white p-4 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-5 border border-red-200 bg-white p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-2xl">
            All Orders ({orders.length})
          </h2>

          <button
            onClick={() => {
              setLoading(true);
              setError("");
              fetchOrders();
            }}
            className="border border-[#29251f] px-5 py-2 text-xs tracking-widest hover:bg-[#29251f] hover:text-white"
          >
            REFRESH
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="border border-[#e5ddd2] bg-white p-10 text-center text-gray-500">
            No orders found.
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#e5ddd2] bg-white">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-[#f0ebe4]">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.order_id} className="border-t border-[#eee6dc]">
                    <td className="p-4 font-medium">#{order.order_id}</td>

                    <td className="p-4">
                      {order.full_name}
                    </td>

                    <td className="p-4">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>

                    <td className="p-4">
                      Rs. {Number(order.total_amount).toLocaleString("en-PK")}
                    </td>

                    <td className="p-4">
                      <p className="uppercase">{order.payment_method}</p>
                      <p className="text-xs text-gray-500">
                        {order.payment_status}
                      </p>
                    </td>

                    <td className="p-4 capitalize font-medium text-[#987b5d]">
                      {order.order_status}
                    </td>

                    <td className="p-4">
                      <select
                        value={order.order_status}
                        disabled={updatingId === order.order_id}
                        onChange={(e) =>
                          updateStatus(order.order_id, e.target.value)
                        }
                        className="border border-[#ded5c9] bg-white p-2 text-xs capitalize disabled:opacity-50"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {updatingId === order.order_id && (
                        <p className="mt-1 text-xs text-gray-500">Updating...</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
