"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const LIVE_KEY = "live_locations";
const MIN_INTERVAL = 5000;  // write at most once every 5 seconds
const HEARTBEAT = 20000;    // re-write last position every 20s while standing still

// ---- localStorage helpers ----
const readLive = () => {
    try {
        return JSON.parse(localStorage.getItem(LIVE_KEY)) || {};
    } catch {
        return {};
    }
};

const writeLive = (data) => localStorage.setItem(LIVE_KEY, JSON.stringify(data));

const saveLocation = (emp, pos) => {
    const all = readLive();
    all[emp.empId || "EMP-REG"] = {
        empId: emp.empId || "EMP-REG",
        name: emp.name,
        lat: pos.lat,
        lng: pos.lng,
        accuracy: pos.accuracy,
        online: true,
        updatedAt: Date.now(),
    };
    writeLive(all);
};

const markOffline = (empId) => {
    const all = readLive();
    if (all[empId]) {
        all[empId] = { ...all[empId], online: false, updatedAt: Date.now() };
        writeLive(all);
    }
};

export default function EmployeeDashboard() {
    const router = useRouter();

    const [activeEmployee, setActiveEmployee] = useState(null);
    const [hasCheckedIn, setHasCheckedIn] = useState(false);
    const [checkedInLog, setCheckedInLog] = useState(null);

    // Live location state
    const [isSharing, setIsSharing] = useState(false);
    const [myCoords, setMyCoords] = useState(null);
    const [locError, setLocError] = useState("");

    const watchIdRef = useRef(null);
    const lastWriteRef = useRef(0);
    const lastPosRef = useRef(null);
    const heartbeatRef = useRef(null);
    const empRef = useRef(null);

    // 1. Fetch current logged-in employee session from storage
    useEffect(() => {
        const storedData = localStorage.getItem("user");
        if (storedData) {
            try {
                const parsedData = JSON.parse(storedData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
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
            empRef.current = activeEmployee;

            const todayDate = new Date().toLocaleDateString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
            });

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

    // 3. Live location: start / stop
    const startSharing = () => {
        setLocError("");

        if (!activeEmployee) return setLocError("No employee profile found.");
        if (!("geolocation" in navigator)) {
            return setLocError("Geolocation is not supported by this browser.");
        }

        watchIdRef.current = navigator.geolocation.watchPosition(
            (p) => {
                const pos = {
                    lat: p.coords.latitude,
                    lng: p.coords.longitude,
                    accuracy: p.coords.accuracy,
                };
                lastPosRef.current = pos;
                setMyCoords(pos);

                if (Date.now() - lastWriteRef.current >= MIN_INTERVAL) {
                    saveLocation(activeEmployee, pos);
                    lastWriteRef.current = Date.now();
                }
            },
            (err) => {
                if (err.code === 1) setLocError("Location permission denied. Allow it in your browser settings.");
                else if (err.code === 2) setLocError("Position unavailable. Check GPS or network.");
                else setLocError("Location request timed out.");
            },
            { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
        );

        // Heartbeat so the admin still sees "last seen" updating while you stand still
        heartbeatRef.current = setInterval(() => {
            if (lastPosRef.current && Date.now() - lastWriteRef.current >= HEARTBEAT) {
                saveLocation(activeEmployee, lastPosRef.current);
                lastWriteRef.current = Date.now();
            }
        }, 5000);

        setIsSharing(true);
    };

    const stopSharing = () => {
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        clearInterval(heartbeatRef.current);

        if (empRef.current) markOffline(empRef.current.empId || "EMP-REG");

        lastPosRef.current = null;
        setIsSharing(false);
        setMyCoords(null);
    };

    // 4. Mark offline when the tab closes or the component unmounts
    useEffect(() => {
        const onPageHide = () => {
            if (watchIdRef.current !== null && empRef.current) {
                markOffline(empRef.current.empId || "EMP-REG");
            }
        };
        window.addEventListener("pagehide", onPageHide);

        return () => {
            window.removeEventListener("pagehide", onPageHide);
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                clearInterval(heartbeatRef.current);
                if (empRef.current) markOffline(empRef.current.empId || "EMP-REG");
            }
        };
    }, []);

    const handleClockIn = () => {
        if (!activeEmployee) {
            alert("No registered employee profile found. Please register an account via Admin Panel.");
            return;
        }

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

        const currentStoredSheets = localStorage.getItem("attendance_sheets");
        const existingSheetsArray = currentStoredSheets ? JSON.parse(currentStoredSheets) : [];

        if (!existingSheetsArray.some(l => l.empId === newLogRecord.empId && l.date === newLogRecord.date)) {
            const updatedSheets = [newLogRecord, ...existingSheetsArray];
            localStorage.setItem("attendance_sheets", JSON.stringify(updatedSheets));
        }

        setHasCheckedIn(true);
        setCheckedInLog(newLogRecord);
        alert(`Attendance marked successfully as ${newLogRecord.status}!`);
    };

    const handleLogout = () => {
        if (isSharing) stopSharing();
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

                {/* RIGHT COLUMN */}
                <div className="md:col-span-2 flex flex-col gap-6">
                    {/* CHECK-IN CORE INTERACTION */}
                    <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 flex flex-col justify-between">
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
                    </div>

                    {/* LIVE LOCATION CARD */}
                    <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xl font-bold text-gray-800">Live Location</h3>
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${isSharing ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                                {isSharing ? "● Sharing" : "Not sharing"}
                            </span>
                        </div>
                        <p className="text-sm text-gray-400 mb-4">
                            Share your current position with the admin while you are on duty. You can stop at any time.
                        </p>

                        {isSharing && myCoords && (
                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4 text-sm text-gray-700 space-y-1">
                                <div>Latitude: <span className="font-mono">{myCoords.lat.toFixed(6)}</span></div>
                                <div>Longitude: <span className="font-mono">{myCoords.lng.toFixed(6)}</span></div>
                                <div>Accuracy: <span className="font-mono">±{Math.round(myCoords.accuracy)} m</span></div>
                            </div>
                        )}

                        {isSharing && !myCoords && (
                            <p className="text-sm text-blue-600 mb-4">Waiting for the first GPS fix...</p>
                        )}

                        {locError && <p className="text-sm text-red-500 mb-4">{locError}</p>}

                        <button
                            onClick={isSharing ? stopSharing : startSharing}
                            className={`px-6 py-3 rounded-xl font-bold text-white shadow transition active:scale-95 ${isSharing ? "bg-red-500 hover:bg-red-600" : "bg-emerald-600 hover:bg-emerald-700"}`}
                        >
                            {isSharing ? "⏹ Stop Sharing Location" : "📍 Start Sharing Location"}
                        </button>
                    </div>

                    <div className="text-xs text-gray-400 text-center">
                        Operational logs sync automatically via isolated local storage bridges.
                    </div>
                </div>
            </div>
        </div>
    );
}