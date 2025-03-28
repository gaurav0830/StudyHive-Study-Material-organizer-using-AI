import React, { useEffect, useState } from 'react'
import axios from "axios"
import { Link } from 'react-router-dom';

const Headers = () => {
  const [userData,setUserData]=useState({});
  console.log("response",userData)

  const getUser=async()=>{
    try {
      const response=await axios.get("http://localhost:6005/login/success",{withCredentials:true});
      setUserData(response.data.user)
    } catch (error) {
      console.log("error",error)
    }
  }

  //logout
  const logout=()=>{
    window.open("http://localhost:6005/logout","_self")
  }
  useEffect(()=>{
    getUser();
  },[])
  return (
    <div>
      <ul>
        <li>
          Hello,
        </li>
        {
          Object?.keys(userData)?.length > 0 ? (
            <>
            <li style={{color:"red",fontWeight:"bold"}}>{userData?.displayName}</li>
                <li>
                  <Link to="/dashboard">
                    dashboard
                  </Link>
                </li>
                <li onClick={logout}>
                  LOGOUT
                </li>
                <li>
                <img 
                    src={userData?.image} 
                    style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "50%",
                        border: "2px solid red",   // 🔎 Check visibility
                        backgroundColor: "#f0f0f0" // 🔎 Expose hidden spaces
                    }} 
                    alt="User Profile"
                />
                </li>
            </>
          ):
          <li>
            <Link to="/login">
                Login
            </Link>
          </li>
        }
      </ul>
    </div>
  )
}

export default Headers
