
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total_users: 0,
    total_products: 0,
    total_orders: 0,
    total_sales: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

    const fetchStats = async () => {
      try {
        const response = await api.get("/admin/stats");
        setStats(response.data.dashboard);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [navigate]);

  const cards = [
    {
      title: "Total Users",
      value: stats.total_users,
      description: "Registered customers",
    },
    {
      title: "Total Products",
      value: stats.total_products,
      description: "Products in store",
    },
    {
      title: "Total Orders",
      value: stats.total_orders,
      description: "Customer orders",
    },
    {
      title: "Total Sales",
      value: `Rs. ${Number(stats.total_sales).toLocaleString("en-PK")}`,
      description: "Sales from non-cancelled orders",
    },
  ];

  if (loading) {
    return <div className="p-10 text-center">Loading dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="mb-2 text-xs tracking-[3px] text-[#987b5d]">
            LUMIÈRE ADMINISTRATION
          </p>
          <h1 className="font-serif text-4xl text-[#29251f]">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage and monitor your online store.
          </p>
        </div>

        {error ? (
          <p className="border border-red-200 bg-white p-5 text-red-600">
            {error}
          </p>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((card) => (
                <div
                  key={card.title}
                  className="border border-[#e5ddd2] bg-white p-6"
                >
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <h2 className="my-4 font-serif text-3xl text-[#29251f]">
                    {card.value}
                  </h2>
                  <p className="text-xs text-gray-400">{card.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 border border-[#e5ddd2] bg-white p-6">
              <h2 className="mb-3 font-serif text-2xl">
                Store Overview
              </h2>
              <p className="text-sm leading-7 text-gray-500">
                Welcome to the LUMIÈRE administration panel. Here you can
                monitor your customers, products, orders and sales.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
