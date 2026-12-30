import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      alert("Login successful!");
      navigate("/profile");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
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
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white p-8 shadow-sm sm:p-12"
        >
          <h1 className="mb-3 text-center font-serif text-3xl">
            Welcome Back
          </h1>

          <p className="mb-8 text-center text-sm text-gray-500">
            Sign in to your LUMIÈRE account
          </p>

          <label className="text-sm">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="mb-5 mt-2 w-full border border-[#ded5ca] p-3 outline-none"
          />

          <label className="text-sm">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="mb-5 mt-2 w-full border border-[#ded5ca] p-3 outline-none"
          />

          {error && (
            <p className="mb-4 text-sm text-red-600">{error}</p>
          )}

          <button
            disabled={loading}
            className="w-full bg-[#29251f] py-4 text-xs tracking-[3px] text-white disabled:opacity-50"
          >
            {loading ? "PLEASE WAIT..." : "SIGN IN"}
          </button>

          <p className="mt-6 text-center text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="text-[#9b8062]">
              Register
            </Link>
          </p>
        </form>
      </section>

      <Footer />
    </>
  );
}

export default Login;