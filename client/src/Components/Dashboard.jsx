import React,{useEffect,useCallback } from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Headers from './Header';

const Dashboard = () => {
  const navigate = useNavigate();
  const getUser = useCallback(async () => {  
    try {
        const response = await axios.get("http://localhost:6005/login/success", { withCredentials: true });
        console.log("response", response);
    } catch (error) {
        navigate("*");
    }
}, [navigate]); 

    useEffect(()=>{
        getUser();
      },[getUser])
  return (
  <div style={{textAlign:"center"}}>
    <Headers />
    <h1>Dashboard</h1>
  </div>
  )
}

export default Dashboard
