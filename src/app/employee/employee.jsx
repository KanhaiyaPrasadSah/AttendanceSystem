"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EmployeeDashboard() {
    const router = useRouter();
    
    const [activeEmployee, setActiveEmployee] = useState(null);
    const [hasCheckedIn, setHasCheckedIn] = useState(false);
    const [checkedInLog, setCheckedInLog] = useState(null);

    // 1. Fetch current logged-in employee session from storage
    useEffect(() => {
        const storedData = localStorage.getItem("user");
        if (storedData) {
            try {
                const parsedData = JSON.parse(storedData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    // Match the latest registered non-admin staff member, fallback to head
                    const currentStaff = parsedData.filter(u => u.employeeType !== "Admin").pop();
                    if (currentStaff) {
                        setActiveEmployee(currentStaff);
                    } else {
                        setActiveEmployee(parsedData[0]);
                    }
                } else if (!Array.isArray(parsedData)) {
                    setActiveEmployee(parsedData);
                }
            } catch (err) {
                console.error("Error parsing user data from storage", err);
            }
        }
    }, []);

    // 2. Validate against today's logs to lock/unlock interactive state
    useEffect(() => {
        if (activeEmployee) {
            const todayDate = new Date().toLocaleDateString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
            });

            // Read directly from isolated local sheets storage
            const storedLogs = localStorage.getItem("attendance_sheets");
            const localLogsArray = storedLogs ? JSON.parse(storedLogs) : [];

            const existingLog = localLogsArray.find(
                (log) => log.empId === activeEmployee.empId && log.date === todayDate
            );

            if (existingLog) {
                setHasCheckedIn(true);
                setCheckedInLog(existingLog);
            }
        }
    }, [activeEmployee]);

    const handleClockIn = () => {
        if (!activeEmployee) {
            alert("No registered employee profile found. Please register an account via Admin Panel.");
            return;
        }

        // Generate explicit log markers
        const clockTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        const clockDate = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

        const newLogRecord = {
            logId: Date.now().toString(),
            empId: activeEmployee.empId || "EMP-REG",
            name: activeEmployee.name,
            employeeType: activeEmployee.employeeType || "Staff",
            time: clockTime,
            date: clockDate,
            status: "Present"
        };

        // Fetch current logs list from localStorage and update safely
        const currentStoredSheets = localStorage.getItem("attendance_sheets");
        const existingSheetsArray = currentStoredSheets ? JSON.parse(currentStoredSheets) : [];
        
        // Final sanity check to avoid structural item collisions on repetitive inputs
        if (!existingSheetsArray.some(l => l.empId === newLogRecord.empId && l.date === newLogRecord.date)) {
            const updatedSheets = [newLogRecord, ...existingSheetsArray];
            localStorage.setItem("attendance_sheets", JSON.stringify(updatedSheets));
        }

        setHasCheckedIn(true);
        setCheckedInLog(newLogRecord);
        alert(`Attendance marked successfully as ${newLogRecord.status}!`);
    };

    const handleLogout = () => {
        router.push("/authentication/loginPage");
    };

    if (!activeEmployee) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-sm border border-gray-200">
                    <p className="text-gray-500 mb-4">No active employee session found. Please register a staff member via the Admin Dashboard first.</p>
                    <button onClick={handleLogout} className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 transition text-sm">
                        Back to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            <div className="bg-blue-600 text-white py-4 px-6 shadow-md flex justify-between items-center">
                <h1 className="text-xl font-bold tracking-wide">Workspace Portal</h1>
                <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-md text-sm font-medium transition">
                    Logout
                </button>
            </div>

            <div className="max-w-4xl mx-auto mt-8 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* PROFILE CARD */}
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 h-fit">
                    <div className="flex flex-col items-center text-center mb-4">
                        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold mb-3 uppercase">
                            {activeEmployee.name ? activeEmployee.name.charAt(0) : "E"}
                        </div>
                        <h2 className="text-xl font-bold text-gray-800">{activeEmployee.name}</h2>
                        <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-medium mt-1">
                            {activeEmployee.employeeType || "Staff"}
                        </span>
                    </div>

                    <div className="border-t pt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-400">ID Reference:</span>
                            <span className="font-mono text-gray-700 font-bold">{activeEmployee.empId || "N/A"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Email:</span>
                            <span className="text-gray-700 break-all pl-2">{activeEmployee.email}</span>
                        </div>
                    </div>
                </div>

                {/* CHECK-IN CORE INTERACTION */}
                <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 md:col-span-2 flex flex-col justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Daily Attendance Check-In</h3>
                        <p className="text-sm text-gray-400 mb-6">
                            Today's Date: <span className="text-gray-600 font-medium">{new Date().toDateString()}</span>
                        </p>

                        {!hasCheckedIn ? (
                            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6 text-center my-4">
                                <p className="text-blue-800 font-medium mb-2">Ready to mark attendance?</p>
                                <p className="text-xs text-blue-600 max-w-sm mx-auto mb-6">
                                    Clicking the action check button logs your identifier status instantly onto the admin attendance stream.
                                </p>
                                <button
                                    onClick={handleClockIn}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-blue-200 transition transform active:scale-95"
                                >
                                    🔘 Click to Mark Attendance
                                </button>
                            </div>
                        ) : (
                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center my-4">
                                <div className="text-3xl mb-2">✅</div>
                                <h4 className="text-emerald-900 font-bold text-lg">Logged for Today!</h4>
                                <p className="text-xs text-emerald-600 mt-1">Your check-in status has successfully populated into the control deck roster.</p>
                                
                                <div className="mt-4 inline-grid grid-cols-2 gap-x-6 text-left bg-white px-6 py-3 rounded-lg border border-emerald-200 text-sm font-medium text-gray-700 shadow-sm">
                                    <div>Timestamp: <span className="text-slate-500 font-normal">{checkedInLog?.time || "--:--"}</span></div>
                                    <div>Status: <span className={`font-bold ${checkedInLog?.status === "Present" ? "text-green-600" : "text-amber-500"}`}>{checkedInLog?.status || "Present"}</span></div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="border-t pt-4 text-xs text-gray-400 text-center">
                        Operational logs sync automatically via isolated local storage bridges.
                    </div>
                </div>
            </div>
        </div>
    );
}