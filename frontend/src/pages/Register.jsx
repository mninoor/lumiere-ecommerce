import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/register", {
        full_name: fullName,
        email,
        password,
      });

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }

      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }

      alert("Account created successfully!");
      navigate(response.data.token ? "/profile" : "/login");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <section className="flex min-h-[75vh] items-center justify-center bg-[#faf8f4] px-5 py-16">
        <form
          onSubmit={handleRegister}
          className="w-full max-w-md bg-white p-8 shadow-sm sm:p-12"
        >
          <h1 className="mb-3 text-center font-serif text-3xl">
            Create Account
          </h1>

          <p className="mb-8 text-center text-sm text-gray-500">
            Join the world of LUMIÈRE
          </p>

          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="mb-4 w-full border border-[#ded5ca] p-3 outline-none"
          />

          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="mb-4 w-full border border-[#ded5ca] p-3 outline-none"
          />

          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (minimum 8 characters)"
            className="mb-5 w-full border border-[#ded5ca] p-3 outline-none"
          />

          {error && (
            <p className="mb-4 text-sm text-red-600">{error}</p>
          )}

          <button
            disabled={loading}
            className="w-full bg-[#29251f] py-4 text-xs tracking-[3px] text-white disabled:opacity-50"
          >
            {loading ? "PLEASE WAIT..." : "CREATE ACCOUNT"}
          </button>

          <p className="mt-6 text-center text-sm">
            Already registered?{" "}
            <Link to="/login" className="text-[#9b8062]">
              Login
            </Link>
          </p>
        </form>
      </section>

      <Footer />
    </>
  );
}

export default Register;