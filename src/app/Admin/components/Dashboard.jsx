"use client";
import React, { useState, useEffect } from 'react';
import AddEmployee from './AddEmployee';

export default function Dashboard() {
    // 📦 Pure Local States (Zero Context Dependencies)
    const [localEmployees, setLocalEmployees] = useState([]);
    const [localAttendanceLogs, setLocalAttendanceLogs] = useState([]); 

    const [name, setName] = useState("");
    const [empId, setEmpId] = useState("");
    const [email, setEmail] = useState("");
    const [employeeType, setEmployeeType] = useState("");

    // 🔄 Helper function to pull the latest logs from localStorage
    const refreshAttendanceLogs = () => {
        const storedLogs = localStorage.getItem("attendance_sheets");
        if (storedLogs) {
            try {
                const parsedLogs = JSON.parse(storedLogs);
                setLocalAttendanceLogs(Array.isArray(parsedLogs) ? parsedLogs : []);
            } catch (e) {
                console.error("Failed parsing attendance logs:", e);
            }
        } else {
            setLocalAttendanceLogs([]);
        }
    };

    useEffect(() => {
        // 1. Load Initial Roster List directly from storage
        const storedUsers = localStorage.getItem("user");
        if (storedUsers) {
            try {
                const parsed = JSON.parse(storedUsers);
                setLocalEmployees(Array.isArray(parsed) ? parsed : [parsed]);
            } catch (e) {
                console.error("Fallback storage parsing failed:", e);
            }
        }

        // 2. Load Initial Attendance Logs
        refreshAttendanceLogs();

        // ⚡ LIVE STORAGE LISTENER: Syncs data immediately if employee.jsx changes it
        const handleStorageChange = (e) => {
            if (e.key === "attendance_sheets") {
                refreshAttendanceLogs();
            }
            if (e.key === "user") {
                const storedUsers = localStorage.getItem("user");
                if (storedUsers) setLocalEmployees(JSON.parse(storedUsers));
            }
        };

        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, []);

    const handleAddEmployee = (e) => {
        e.preventDefault();

        if (localEmployees.some(emp => emp.empId === empId)) {
            alert(`Error: Employee ID "${empId}" is already registered.`);
            return;
        }

        const formattedDate = new Date().toLocaleString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true
        });

        const newEmployee = {
            id: Date.now().toString(),
            empId, name, email, employeeType,
            registeredAt: formattedDate,
            password: "password123"
        };

        const updatedList = [newEmployee, ...localEmployees];
        setLocalEmployees(updatedList);
        localStorage.setItem("user", JSON.stringify(updatedList));
        
        alert(`Employee ${name} registered successfully!`);
        setName("");
        setEmpId("");
        setEmail("");
        setEmployeeType("");
    };

    const handleDeleteEmployee = (idToDelete) => {
        const filteredList = localEmployees.filter(emp => emp.id !== idToDelete);
        setLocalEmployees(filteredList);
        localStorage.setItem("user", JSON.stringify(filteredList));
    };

    const handleClearLogs = () => {
        setLocalAttendanceLogs([]);
        localStorage.removeItem("attendance_sheets");
    };

    return (
        <div className="max-w-7xl mx-auto mt-6 px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
            
             <AddEmployee/>

            {/* RIGHT COLUMNS: Live Feeds */}
            <div className="lg:col-span-2 space-y-8">
                
                {/* SECTION 1: Registered Roster */}
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-2">
                        Registered Roster ({localEmployees.length})
                    </h2>
                    {localEmployees.length === 0 ? (
                        <div className="text-center text-gray-400 py-6 text-sm">No employees registered yet.</div>
                    ) : (
                        <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1">
                            {localEmployees.map((emp, i) => (
                                <div key={emp.id || emp.empId || i} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition shadow-sm">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                                        <div>
                                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded mr-2 uppercase">{emp.empId}</span>
                                            <span className="font-semibold text-gray-800 text-sm">{emp.name}</span>
                                        </div>
                                        <div className="text-xs text-gray-500">{emp.email}</div>
                                        <div className="text-xs text-gray-400">Role: <span className="font-medium text-gray-600">{emp.employeeType}</span></div>
                                        <div className="text-xs text-gray-400">Added: <span className="font-medium text-slate-600 ">{emp.registeredAt}</span></div>
                                    </div>
                                    <button onClick={() => handleDeleteEmployee(emp.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition ml-4 text-xs">❌</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* SECTION 2: Live Log Tracker Grid */}
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                    <div className="flex justify-between items-center border-b pb-2 mb-6">
                        <h2 className="text-xl font-bold text-gray-800">
                            Live Attendance Sheet Logs ({localAttendanceLogs.length})
                        </h2>
                        {localAttendanceLogs.length > 0 && (
                            <button onClick={handleClearLogs} className="text-xs font-semibold text-red-500 hover:underline">
                                Clear Sheet Records
                            </button>
                        )}
                    </div>

                    {localAttendanceLogs.length === 0 ? (
                        <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-100 rounded-lg text-sm">
                            No clock-in events recorded today. When an employee marks attendance on their page, it pops up here instantly!
                        </div>
                    ) : (
                        <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="text-xs text-gray-400 bg-gray-50 uppercase font-mono">
                                    <tr>
                                        <th className="p-3">ID</th>
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Role</th>
                                        <th className="p-3">Date / Time</th>
                                        <th className="p-3 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {localAttendanceLogs.map((log, i) => (
                                        <tr key={log.logId || log.id || i} className="hover:bg-slate-50/50 transition">
                                            <td className="p-3 font-mono text-xs font-bold text-gray-700">{log.empId}</td>
                                            <td className="p-3 font-medium text-gray-900 text-sm">{log.name}</td>
                                            <td className="p-3 text-xs text-gray-500">{log.employeeType || "Staff"}</td>
                                            <td className="p-3 text-xs">
                                                <div className="text-gray-700">{log.date}</div>
                                                <div className="text-gray-400 font-light">{log.time}</div>
                                            </td>
                                            <td className="p-3 text-right">
                                                <span className={`text-xs px-2.5 py-1 rounded-full font-bold shadow-sm border ${
                                                    log.status === "Present" 
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                                        : "bg-amber-50 text-amber-700 border-amber-200"
                                                }`}>
                                                    {log.status || "Present"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}