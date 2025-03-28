import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import Hive from "./../assets/images/hive.png"
import Logo from "./../assets/images/logo-studyhive.png"
import axios from 'axios'

const Login = () => {
  const [email,setEmail]=useState("");

  const  loginwithgoogle = ()=>{
    window.open("http://localhost:6005/auth/google/callback","_self")
  }

  const handleLogin=async (e) => {
    e.preventDefault();

    try{
      const response=await axios.post("http://localhost:6005/login",
        {email},
      { withCredentials:true}
      );
      console.log("Login Success:",response.data);
      window.location.href="/";
    }catch(error) {
      alert("Login Failed:",error.response?.data || error);
    }
  };
  return (
    <div className="relative w-full h-screen flex justify-center overflow-y-hidden items-center bg-white px-4">
      
      <img
        src={Hive}
        alt="hives"
        className="absolute top-[-100px] left-[-100px] w-56 md:w-64 lg:w-72"
      />

      
      <div className="bg-white p-8 w-full max-w-md text-center ">
    
        <img
          src={Logo}
          alt="StudyHive Logo"
          className="mx-auto mb-0 w-24 md:w-28"
        />

        <h1 className="text-2xl font-bold mb-2">Sign in</h1>
        <p className="text-gray-600 mb-6">to continue to your StudyHive account.</p>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            placeholder="Email address or Username"
            value={email}
            onChange={(e)=> setEmail(e.target.value)}
            className="w-full px-4 py-2 border-[3px] mb-3 border-dotted border-gray-800 rounded-md placeholder-[#7B7777] bg-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <button
            type="submit"
            className="w-full bg-yellow-500 border-[3px] mb-3 border-gray-800 text-black font-semibold py-2 rounded-md hover:bg-yellow-500 hover:shadow-[5px_8px_0px_#000000] transition-shadow duration-300"
          >
            Continue
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-4">
          <hr className="flex-grow border-t border-gray-300" />
          <span className="mx-2 text-gray-400">or</span>
          <hr className="flex-grow border-t border-gray-300" />
        </div>

        {/* Google Sign-in Button */}
        <button
          onClick={loginwithgoogle}
          className="w-full border border-gray-300 py-2 rounded-md mb-3 text-[#7B7777] flex items-center justify-center hover:bg-gray-100 transition duration-300"
        >
          <img src="https://img.icons8.com/color/24/google-logo.png" alt="Google Logo" className="mr-2" />
          Continue with Google
        </button>

        {/* Sign-up Link */}
        <p className="text-sm text-gray-600 mt-4">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-blue-600 hover:underline">
            Sign up
          </Link>
        </p>
      </div>

      {/* Hive Image - Bottom Right (Half Outside) */}
      <img
        src={Hive}
        alt="hives"
        className="absolute bottom-[-100px] right-[-100px] w-56 md:w-64 lg:w-72"
      />
    </div>
  )
}

export default Login
