import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Image from "./../assets/images/pattern.jpg";
import Logo from "./../assets/images/logo-studyhive.png";
import axios from "axios";
import toast from "react-hot-toast";

const Register = () => {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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

  const handleRegister = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!displayName.trim() || displayName.length < 3) {
      return toast.error("Username must be at least 3 characters");
    }

    if (!email.trim()) {
      return toast.error("Email is required");
    }

    if (!emailRegex.test(email)) {
      return toast.error("Please enter a valid email address");
    }

    if (!password) {
      return toast.error("Password is required");
    }

    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters long");
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasLetter) {
      return toast.error("Password must include at least one letter");
    }

    if (!hasNumber) {
      return toast.error("Password must include at least one number");
    }

    if (!hasSpecialChar) {
      return toast.error(
        "Password must include at least one special character"
      );
    }

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      const res = await axios.post(
        "http://localhost:6005/api/register",
        { displayName, email, password },
        { withCredentials: true }
      );

      toast.success(res.data.message || "Registration successful!");
      window.location.href = "/login";
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full overflow-hidden">
      <div className="flex flex-col justify-center font-customs items-center w-full lg:w-1/2 p-8 dark:bg-black z-10 relative ">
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

          <h1 className="text-2xl font-customs mb-2">Register Now</h1>
          <p className="text-[#6F1AB6] mb-6 font-scustoms">
            to continue to your StudyHive account.
          </p>
          <form onSubmit={handleRegister} className="space-y-4">
            <input
              type="text"
              placeholder="UserName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2 border-[3px] mb-1 text-black dark:text-gray-400 border-gray-800 dark:border-gray-400 rounded-md placeholder-gray-500 dark:bg-neutral-900 focus:outline-none  focus:bg-gray-200"
            />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border-[3px] mb-1 text-black dark:text-gray-400 border-gray-800 dark:border-gray-400 rounded-md placeholder-gray-500 dark:bg-neutral-900 focus:outline-none  focus:bg-gray-200"
            />
            <div className="relative mb-3">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border-[3px] mb-1 text-black dark:text-gray-400 border-gray-800 dark:border-gray-400 rounded-md placeholder-gray-500 dark:bg-neutral-900 focus:outline-none  focus:bg-gray-200"
              />
              <span
                className="absolute top-3 right-4 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border-[3px] mb-1 text-black dark:text-gray-400 border-gray-800 dark:border-gray-400 rounded-md placeholder-gray-500 dark:bg-neutral-900 focus:outline-none  focus:bg-gray-200"
              />
              <span
                className="absolute top-3 right-4 cursor-pointer"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            <button
              type="submit"
              className="w-full bg-[#6F1AB6] border-[3px] mb-3 border-gray-800 text-white font-customs py-2 rounded-md hover:bg-purple-600"
            >
              Continue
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
            Have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right: Image */}
      <div className="hidden lg:block lg:w-full h-full relative">
        {/* Back to Home Link */}

        {/* Image with inner border and spacing */}
        <div className="w-full h-full border-l-4 bg-white border-[#6F1AB6]">
          <img
            src={Image}
            alt="Pattern"
            className="w-full h-full object-cover "
          />
        </div>
      </div>
    </div>
  );
};

export default Register;
