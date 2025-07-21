import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Image from "./../assets/images/pattern.jpg";
import Logo from "./../assets/images/logo-studyhive.png";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoPath, setLogoPath] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/settings", { withCredentials: true })
      .then((res) => {
        setLogoPath(res.data?.logo || null);
      })
      .catch((err) => {
        console.error("Failed to fetch logo:", err);
      });
  }, []);

  const loginwithgoogle = () => {
    window.open("http://localhost:6005/auth/google/callback", "_self");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      return toast.error("Email or username is required");
    }

    if (!password) {
      return toast.error("Password is required");
    }

    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters long");
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:6005/login",
        { email, password }, // email can be email or username now
        { withCredentials: true }
      );

      const user = response.data.user;

      if (!user || !user.role) {
        throw new Error("Invalid user data.");
      }

      const role = user.role.toLowerCase();
      if (role === "admin") {
        window.location.href = "/admin/dashboard";
      } else {
        window.location.href = "/";
      }
    } catch (error) {
      toast.error(
        "Login Failed: " +
          (error.response?.data?.message || error.message || "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full overflow-hidden">
      {/* Left: Login Form */}
      <div className="flex flex-col justify-center font-customs items-center w-full lg:w-1/2 p-8 dark:bg-black z-10 relative">
        <div className="w-full max-w-md text-center">
          <img
            src={
              logoPath
                ? `http://localhost:6005${logoPath}`
                : "/default-logo.svg" // fallback if logo is not set
            }
            alt="StudyHive Logo"
            className="mx-auto mb-0 w-24 md:w-28"
          />
          <h1 className="text-2xl font-customs mb-2">Sign in</h1>
          <p className="text-[#6F1AB6] mb-6 font-scustoms">
            to continue to your StudyHive account.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="text"
              placeholder="Email address or Username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border-[3px] mb-3 text-black dark:text-gray-400 border-gray-800 dark:border-gray-400 rounded-md placeholder-gray-500 dark:bg-neutral-900 focus:outline-none  focus:bg-gray-200"
            />

            <div className="relative mb-3">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border-[3px] text-black dark:text-gray-400 border-gray-800 dark:border-gray-400 rounded-md placeholder-gray-500 dark:bg-neutral-900 focus:outline-none  focus:bg-gray-200"
              />
              <span
                className="absolute top-4 right-4 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button
              type="submit"
              className="w-full bg-[#6F1AB6] border-[3px] mb-3 border-gray-800 text-white font-scustoms py-2 rounded-md flex justify-center items-center hover:bg-purple-600"
              disabled={loading}
            >
              {loading ? (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              ) : (
                "Continue"
              )}
            </button>
          </form>

          <div className="flex items-center my-4">
            <hr className="flex-grow border-t border-gray-500" />
            <span className="mx-2 text-gray-500">or</span>
            <hr className="flex-grow border-t border-gray-500" />
          </div>

          <button
            onClick={loginwithgoogle}
            className="w-full border-[2px] border-gray-300 py-2 bg-gray-200 dark:bg-neutral-900 dark:text-white rounded-md mb-3 text-[#7B7777] flex items-center justify-center hover:bg-gray-300 hover:dark:bg-neutral-800 transition duration-300"
          >
            <img
              src="https://img.icons8.com/color/24/google-logo.png"
              alt="Google Logo"
              className="mr-2"
            />
            Continue with Google
          </button>

          <p className="text-sm text-[#6F1AB6] mt-4">
            Don’t have an account?{" "}
            <Link to="/signup" className="text-blue-600 hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>

      {/* Right: Image */}
      <div className="hidden lg:block lg:w-full h-full relative">
        <div className="w-full h-full border-l-4 bg-white border-[#6F1AB6]">
          <img
            src={Image}
            alt="Pattern"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default Login;
