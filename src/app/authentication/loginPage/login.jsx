"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginForm() {
  const [employeeType, setEmployeeType] = useState("");
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState(""); // This will accept the Employee ID for staff/users

  const router = useRouter();

  const handleOnSubmit = (e) => {
    e.preventDefault();
    
    // Retrieve whatever data exists in localStorage
    const storedData = localStorage.getItem("user");
    let isAuthenticated = false;

    if (storedData) {
      const parsedData = JSON.parse(storedData);

      // Check if it's an array of users (best practice)
      if (Array.isArray(parsedData)) {
        isAuthenticated = parsedData.some((u) => {
          // 🔑 CONDITION GATEWAY: Check credentials based on account role type
          if (employeeType === "Admin") {
            // Admin logs in with their standard email and password
            return u.email === email && u.password === password && u.employeeType === "Admin";
          } else {
            // Staff/User logs in with their email and uses their unique Employee ID as the password
            return u.email === email && (u.empId === password || u.id === password);
          }
        });
      } else {
        // Fallback for your single-object storage test
        if (employeeType === "Admin") {
          isAuthenticated = parsedData.email === email && parsedData.password === password;
        } else {
          isAuthenticated = parsedData.email === email && parsedData.empId === password;
        }
      }
    }

    if (isAuthenticated) {
      alert(`Login successful for ${email} as ${employeeType}!`);
      
      // Route routing strictly matching your case-sensitive folder trees
      if (employeeType === "Admin") {
        router.push("/Admin");
      } else {
        router.push("/employee");
      }

       
    } else {
      alert(
        employeeType === "Admin" 
          ? "Invalid admin email or password. Please try again."
          : "Invalid credentials. For Staff/User accounts, please use your Employee ID as the password."
      );
    }
  };

  return (
    <div className="bg-[url('https://png.pngtree.com/thumb_back/fh260/background/20190221/ourmid/pngtree-blue-blue-background-sign-in-attendance-wall-image_22083.jpg')] bg-cover bg-center h-screen w-full flex items-center justify-center">
      <form
        onSubmit={handleOnSubmit}
        className="flex flex-col items-center justify-center bg-white p-10 rounded-lg shadow-lg max-w-sm w-full mx-4"
      >
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Login</h1>

        <select
          value={employeeType}
          onChange={(e) => setEmployeeType(e.target.value)}
          required
          className="mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500 text-gray-700 text-sm"
        >
          <option value="">Select Account Type</option>
          <option value="Admin">Admin</option>
          <option value="User">User</option>
          <option value="Staff">Staff</option>
        </select>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500 text-gray-800 text-sm"
        />

        <input
          type="password"
          // Dynamic placeholder guidance depending on selected drop-down category value
          placeholder={employeeType === "Admin" || !employeeType ? "Enter Password" : "Enter Employee ID as Password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mb-6 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500 text-gray-800 text-sm font-mono tracking-wide"
        />

        <button
          type="submit"
          className="bg-blue-500 text-white w-full py-3 rounded font-semibold hover:bg-blue-700 transition duration-200 shadow-md mb-4 text-sm"
        >
          Login
        </button>

        <p className="text-sm text-gray-600 mt-2 text-center" >
          Don't have an account?{" "}
          <Link 
            href="/authentication/RegistrationForm" 
            className="text-blue-600 font-semibold hover:underline"
          >
            Register here
          </Link>
        </p>
      </form>
    </div>
  );
}