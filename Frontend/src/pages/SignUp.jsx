import React, { useState, useContext } from "react";
import { IoMdEye } from "react-icons/io";
import { IoEyeOff } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FaAirbnb, FaUser, FaEnvelope, FaLock } from "react-icons/fa";
import axios from "axios";
import { authDataContext } from "../context/AuthContext";
import { userDataContext } from "../context/UserContext";
import { toast } from "react-toastify";

function SignUp() {
  const navigate = useNavigate();


  const {loading,setloading}=useContext(authDataContext);
const { userData, setUserData, getCurrentUser } = useContext(userDataContext);

  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "", 
  });
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    setloading(true)
    e.preventDefault();

    try {
      const result = await axios.post(
        "http://localhost:5000/api/auth/signup",
        formData,
        { withCredentials: true }
      );

      setloading(false);
      await getCurrentUser(); 
      toast.success("SignUp Successfully")
      navigate("/");
    } catch (error) {
      setloading(false);
      const message =
        error.response?.data?.message || "Signup failed. Please try again.";
      setErrorMessage(message);
        toast.error("Something went wrong")

      // Auto-hide error after 5 seconds
      setTimeout(() => {
        setErrorMessage("");
      }, 5000);

      console.error(message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#FFF1F3] px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl p-7 border border-[#ffd9df]">
        <button
          onClick={() => navigate("/")}
          className="flex items-center text-gray-600 mb-4 hover:text-black"
        >
          <FaArrowLeftLong className="mr-2" /> Back
        </button>

        <div className="w-11 h-11 rounded-full bg-[#FF385C] text-white flex items-center justify-center mx-auto mb-3">
          <FaAirbnb className="text-2xl" />
        </div>
        <h2 className="text-xl font-bold text-center mb-5">Create your account</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              name="name"
              placeholder="Name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full py-3 pl-10 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF385C] focus:border-transparent"
            />
          </div>

          <div className="relative">
            <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              name="email"
              placeholder="Email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full py-3 pl-10 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF385C] focus:border-transparent"
            />
          </div>

          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={show ? "text" : "password"}
              name="password"
              placeholder="Password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full py-3 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF385C] focus:border-transparent"
            />
            <span
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
            >
              {show ? <IoEyeOff size={20} /> : <IoMdEye size={20} />}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FF385C] text-white py-3 rounded-full font-medium hover:bg-[#e0314f] transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        {/* 🔹 Show error message */}
        {errorMessage && (
          <p className="text-red-500 text-center mt-3">{errorMessage}</p>
        )}

        <p className="text-center mt-4 text-gray-600">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-[#FF385C] font-medium cursor-pointer hover:underline"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default SignUp;