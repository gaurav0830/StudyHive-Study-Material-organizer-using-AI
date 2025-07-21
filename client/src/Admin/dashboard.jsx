// File: frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#10B981", "#6F1AB6"];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalUsers: 0, usage: 0 });
  const [usageByMonth, setUsageByMonth] = useState([]);
  const [userAuthMethods, setUserAuthMethods] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:6005/login/success", { withCredentials: true })
      .then((res) => setUser(res.data.user))
      .catch(() => navigate("/"));
  }, []);

  useEffect(() => {
    axios
      .get("http://localhost:6005/api/admin/dashboard", {
        withCredentials: true,
      })
      .then((res) => {
        setStats(res.data.stats);
        setUsageByMonth(res.data.usageByMonth || []);
        setUserAuthMethods(res.data.userAuthMethods || []);
      })
      .catch(console.error);
  }, []);

  const summaryChartData = [
    { name: "Users", value: stats.totalUsers },
    { name: "Cloud Usage (MB)", value: stats.usage },
  ];

  return (
    <div className="min-h-screen bg-gray-100 pt-20">
      <div className="p-6 max-w-8xl mx-auto">
        <div className="text-2xl font-semibold  mb-6 text-purple-700 font-customs">
          Admin Dashboard
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-lg shadow border-2 border-purple-700 flex flex-col items-start justify-center">
            <h2 className="text-sm font-medium text-gray-600 mb-1">
              Total Users
            </h2>
            <p className="text-5xl font-extrabold text-purple-700">
              {stats.totalUsers}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border-2 border-purple-700 flex flex-col items-start justify-center">
            <h2 className="text-sm font-medium text-gray-600 mb-1">
              Cloud Usage
            </h2>
            <p className="text-5xl font-extrabold text-purple-700">
              {stats.usage} MB
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border-2 border-purple-700 flex flex-col items-start justify-center">
            <h2 className="text-sm font-medium text-gray-600 mb-1">Status</h2>
            <p className="text-3xl font-bold text-green-600">System Operational</p>
          </div>
        </div>

        {/* Grid with two charts side by side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Usage by Month Chart */}
          <div className="bg-white p-6 rounded-lg border-2 border-purple-700 shadow">
            <h2 className="text-xl font-scustoms text-purple-700 mb-4">
              Monthly Cloud Usage (MB)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={usageByMonth}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="usage" fill="#F97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Users by Auth Method Pie Chart */}
          <div className="bg-white p-6 rounded-lg border-2 border-purple-700 shadow">
            <h2 className="text-xl font-scustoms text-purple-700 mb-4">
              User Registration Method
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={userAuthMethods}
                  dataKey="count"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {userAuthMethods.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
