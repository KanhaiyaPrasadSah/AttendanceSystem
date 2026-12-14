"use client";
import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegistrationForm() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [adminId, setAdminId] = useState(""); // 🆔 New state for dynamic Admin ID
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [address, setAddress] = useState("");

    const handleOnSubmit = (e) => {
        e.preventDefault();

        // Explicitly defining employeeType as Admin
        const adminUser = {
            id: Date.now().toString(),
            empId: adminId.trim() || "ADMIN-01",
            name,
            email,
            password,
            phoneNumber,
            address,
            employeeType: "Admin",
            registeredAt: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };

        // Fetch existing users array
        const storedData = localStorage.getItem("user");
        let userList = [];
        if (storedData) {
            try {
                const parsed = JSON.parse(storedData);
                userList = Array.isArray(parsed) ? parsed : [parsed];
            } catch (error) {
                userList = [];
            }
        }

        // ✅ Duplicate check
        const isDuplicate = userList.some(
            (user) => user.email === adminUser.email || user.empId === adminUser.empId
        );

        if (isDuplicate) {
            alert("⚠️ Admin with same Email or ID already exists!");
            return; // Stop execution if duplicate found
        }

        // Save new admin if unique
        userList.push(adminUser);
        localStorage.setItem("user", JSON.stringify(userList));

        alert(`Registration successful for Admin: ${name}!`);

        // Redirect to Admin Dashboard
        router.push("/Admin");

        // Clear inputs
        // setName("");
        // setAdminId("");
        // setEmail("");
        // setPassword("");
        // setPhoneNumber("");
        // setAddress("");
    };

    return (
        <div className="bg-[url('https://png.pngtree.com/thumb_back/fh260/background/20190221/ourmid/pngtree-blue-blue-background-sign-in-attendance-wall-image_22083.jpg')] bg-cover bg-center h-screen w-full flex items-center justify-center">
            <form onSubmit={handleOnSubmit} className='flex flex-col items-center justify-center bg-white p-10 rounded-lg shadow-lg max-w-sm w-full mx-4 max-h-[95vh] overflow-y-auto'>
                <h1 className='text-2xl font-bold mb-6 text-gray-800 text-center'>Registration Form for Admin</h1>

                <input type="text" placeholder='Enter Name' value={name} onChange={(e) => setName(e.target.value)} required className='mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500' />

                {/* ✅ NEW: Admin ID Input Field */}
                <input type="text" placeholder='Enter Admin ID (e.g. 101, ADM-45)' value={adminId} onChange={(e) => setAdminId(e.target.value)} required className='mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500' />

                <input type="email" placeholder='Enter Email' value={email} onChange={(e) => setEmail(e.target.value)} required className='mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500' />
                <input type="password" placeholder='Enter Password' value={password} onChange={(e) => setPassword(e.target.value)} required className='mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500' />
                <input type="text" placeholder='Enter Phone Number' value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required className='mb-4 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500' />
                <input type="text" placeholder='Enter Address' value={address} onChange={(e) => setAddress(e.target.value)} required className='mb-6 p-3 border border-gray-300 rounded bg-white w-full focus:outline-blue-500' />

                <button type="submit" className='bg-blue-600 text-white w-full py-3 rounded font-semibold hover:bg-blue-700 transition duration-200 shadow-md mb-4'>
                    Submit & Open Dashboard
                </button>

                <p className="text-sm text-gray-600 mt-2 text-center">
                    Already have an account?{" "}
                    <Link
                        href="/authentication/loginPage"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        Login here
                    </Link>
                </p>
            </form>
        </div>
    );
}