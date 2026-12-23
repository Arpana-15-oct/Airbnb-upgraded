import React, { useContext, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaAirbnb, FaEye, FaEyeSlash } from "react-icons/fa";
import { userDataContext } from "../context/UserContext";
import { toast } from "react-toastify";
import { authDataContext } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // ✅ New loading state
  const navigate = useNavigate();


  const { setUserData, getCurrentUser } = useContext(userDataContext); // 👈 Add getCurrentUser
  const { serverUrl } = useContext(authDataContext); // 👈 Add this



  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

      try {
       const res = await axios.post(serverUrl + "/api/auth/login", {
        email,
        password,
      }, {
        withCredentials: true  // 👈 YE BAHUT IMPORTANT HAI!
      });
      console.log("Login response:", res.data);
    console.log("Cookies after login:", document.cookie); // 👈 Debug log

    toast.success("Login Successfully");
    
    // Fetch current user data
    await getCurrentUser(); // 👈 YE LINE ADD KARO
    
    navigate("/");

    } catch (err) {
        toast.error(err.response?.data?.message || "Login failed. Please try again.")
      if (err.response && err.response.status === 401) {
        setError("Invalid email or password");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left brand panel (hidden on small screens) */}
      <div className="hidden md:flex md:w-1/2 bg-[#FF385C] text-white flex-col justify-between p-12">
        <FaAirbnb className="text-5xl" />
        <div>
          <h1 className="text-4xl font-bold leading-tight">Find your next stay</h1>
          <p className="mt-3 text-lg text-white/90">
            Homes, villas and rooms across India.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <FaAirbnb className="md:hidden text-4xl text-[#FF385C] mb-6" />
          <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
          <p className="text-gray-500 mt-1 mb-6">Log in to continue</p>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 font-medium">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF385C] focus:border-transparent"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF385C] focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading} // ✅ disable while loading
              className={`w-full text-white py-3 rounded-lg font-medium transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#FF385C] hover:bg-[#e0314f]"
              }`}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="text-center text-gray-600 mt-6">
            New here?{" "}
            <span
              className="text-[#FF385C] font-medium cursor-pointer hover:underline"
              onClick={() => navigate("/signup")}
            >
              Create an account
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
