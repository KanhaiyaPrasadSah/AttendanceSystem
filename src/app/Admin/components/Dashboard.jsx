"use client";
import React, { useState, useEffect } from 'react';
import AddEmployee from './AddEmployee';

const STALE_MS = 60000; // no update for 60s = treat as offline

const readJSON = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

const timeAgo = (ts) => {
    const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 10) return "just now";
    if (s < 60) return `${s}s ago`;
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    return `${Math.floor(s / 3600)}h ago`;
};

// 🌍 Reverse geocoding (lat/lng -> place name) with cache + 1 req/sec queue
const geoCache = {};
const geoPending = {};
let geoQueue = Promise.resolve();

const geoKey = (lat, lng) => `${lat.toFixed(4)},${lng.toFixed(4)}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const fetchPlaceName = (lat, lng) => {
    const key = geoKey(lat, lng);
    if (geoCache[key]) return Promise.resolve(geoCache[key]);
    if (geoPending[key]) return geoPending[key];

    geoPending[key] = new Promise((resolve) => {
        // Nominatim allows max 1 request/second, so run requests one by one
        geoQueue = geoQueue.then(async () => {
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=17&addressdetails=1&accept-language=en`
                );
                const data = await res.json();
                const a = data.address || {};
                const name =
                    [
                        a.road || a.neighbourhood || a.suburb,
                        a.city || a.town || a.village || a.county,
                        a.state,
                    ]
                        .filter(Boolean)
                        .join(", ") ||
                    data.display_name ||
                    "Unknown location";
                geoCache[key] = name;
                resolve(name);
            } catch {
                resolve(null); // don't cache failures, retry next time
            } finally {
                delete geoPending[key];
                await sleep(1100);
            }
        });
    });

    return geoPending[key];
};

function LocationName({ lat, lng }) {
    const key = geoKey(lat, lng);
    const [name, setName] = useState(geoCache[key] || null);

    useEffect(() => {
        let cancelled = false;
        if (geoCache[key]) {
            setName(geoCache[key]);
            return;
        }
        fetchPlaceName(lat, lng).then((n) => {
            if (!cancelled && n) setName(n);
        });
        return () => {
            cancelled = true;
        };
    }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

    return <span>{name || "Locating..."}</span>;
}

export default function Dashboard() {
    // 📦 Pure Local States (Zero Context Dependencies)
    const [localEmployees, setLocalEmployees] = useState([]);
    const [localAttendanceLogs, setLocalAttendanceLogs] = useState([]);

    // 📍 Live location states
    const [locations, setLocations] = useState({});
    const [selectedEmpId, setSelectedEmpId] = useState(null);
    const [, setTick] = useState(0); // re-render so "x ago" and stale checks stay fresh

    const [name, setName] = useState("");
    const [empId, setEmpId] = useState("");
    const [email, setEmail] = useState("");
    const [employeeType, setEmployeeType] = useState("");

    // 🔄 Helpers to pull the latest data from localStorage
    const refreshEmployees = () => {
        const parsed = readJSON("user", []);
        setLocalEmployees(Array.isArray(parsed) ? parsed : [parsed]);
    };

    const refreshAttendanceLogs = () => {
        const parsed = readJSON("attendance_sheets", []);
        setLocalAttendanceLogs(Array.isArray(parsed) ? parsed : []);
    };

    const refreshLocations = () => {
        setLocations(readJSON("live_locations", {}));
    };

    useEffect(() => {
        // Initial loads
        refreshEmployees();
        refreshAttendanceLogs();
        refreshLocations();

        // ⚡ LIVE STORAGE LISTENER: fires when the employee tab changes storage
        const handleStorageChange = (e) => {
            if (e.key === "attendance_sheets" || e.key === null) refreshAttendanceLogs();
            if (e.key === "user" || e.key === null) refreshEmployees();
            if (e.key === "live_locations" || e.key === null) refreshLocations();
        };
        window.addEventListener("storage", handleStorageChange);

        // Safety net: reload locations every 2s in case a storage event is missed
        const timer = setInterval(() => {
            refreshLocations();
            setTick((t) => t + 1);
        }, 2000);

        return () => {
            window.removeEventListener("storage", handleStorageChange);
            clearInterval(timer);
        };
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

    // 📍 An employee counts as live only if flagged online AND updated recently
    const getLive = (id) => {
        const loc = locations[id];
        if (!loc) return null;
        const isLive = loc.online && Date.now() - loc.updatedAt < STALE_MS;
        return { ...loc, isLive };
    };

    const liveCount = Object.keys(locations).filter((id) => getLive(id)?.isLive).length;
    const selected = selectedEmpId ? getLive(selectedEmpId) : null;

    const mapSrc = selected
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng - 0.005}%2C${selected.lat - 0.003}%2C${selected.lng + 0.005}%2C${selected.lat + 0.003}&layer=mapnik&marker=${selected.lat}%2C${selected.lng}`
        : null;

    return (
        <div className="max-w-7xl mx-auto mt-6 px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">

            <AddEmployee />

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
                                        <div className="text-xs text-gray-400">Added: <span className="font-medium text-slate-600">{emp.registeredAt}</span></div>
                                    </div>
                                    <button onClick={() => handleDeleteEmployee(emp.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition ml-4 text-xs">❌</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* SECTION 2: Live Log Tracker Grid + Live Location */}
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                    <div className="flex justify-between items-center border-b pb-2 mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                Live Attendance Sheet Logs ({localAttendanceLogs.length})
                            </h2>
                            <p className="text-xs text-gray-400 mt-1">
                                📍 {liveCount} employee{liveCount === 1 ? "" : "s"} sharing live location
                            </p>
                        </div>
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
                                        <th className="p-3">Live Location</th>
                                        <th className="p-3">Current Location</th>
                                        <th className="p-3 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {localAttendanceLogs.map((log, i) => {
                                        const loc = getLive(log.empId);
                                        return (
                                            <tr key={log.logId || log.id || i} className="hover:bg-slate-50/50 transition">
                                                <td className="p-3 font-mono text-xs font-bold text-gray-700">{log.empId}</td>
                                                <td className="p-3 font-medium text-gray-900 text-sm">{log.name}</td>
                                                <td className="p-3 text-xs text-gray-500">{log.employeeType || "Staff"}</td>
                                                <td className="p-3 text-xs">
                                                    <div className="text-gray-700">{log.date}</div>
                                                    <div className="text-gray-400 font-light">{log.time}</div>
                                                </td>

                                                {/* LIVE LOCATION CELL */}
                                                <td className="p-3 text-xs">
                                                    {!loc ? (
                                                        <span className="text-gray-300">Not shared</span>
                                                    ) : (
                                                        <div>
                                                            <div className="flex items-center gap-1.5">
                                                                <span className={`inline-block w-2 h-2 rounded-full ${loc.isLive ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
                                                                <span className={loc.isLive ? "text-green-700 font-medium" : "text-gray-400"}>
                                                                    {loc.isLive ? "Live" : "Offline"}
                                                                </span>
                                                                <span className="text-gray-400">· {timeAgo(loc.updatedAt)}</span>
                                                            </div>
                                                            <div className="font-mono text-gray-600 mt-0.5">
                                                                {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}
                                                            </div>
                                                            <div className="flex gap-3 mt-1">
                                                                <button
                                                                    onClick={() => setSelectedEmpId(log.empId)}
                                                                    className="text-blue-600 hover:underline font-semibold"
                                                                >
                                                                    View map
                                                                </button>
                                                                <a
                                                                    href={`https://www.google.com/maps?q=${loc.lat},${loc.lng}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-gray-500 hover:underline"
                                                                >
                                                                    Google Maps ↗
                                                                </a>
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>

                                                {/* CURRENT LOCATION NAME CELL */}
                                                <td className="p-3 text-xs text-gray-700 max-w-[220px]">
                                                    {!loc ? (
                                                        <span className="text-gray-300">—</span>
                                                    ) : (
                                                        <LocationName lat={loc.lat} lng={loc.lng} />
                                                    )}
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
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* SECTION 3: Employees sharing location (even without a check-in) */}
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
                        Employees Sharing Location
                    </h2>
                    {Object.keys(locations).length === 0 ? (
                        <p className="text-sm text-gray-400">No one has shared a location yet.</p>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {Object.keys(locations).map((id) => {
                                const l = getLive(id);
                                return (
                                    <li key={id} className="py-3 flex justify-between items-center text-sm">
                                        <div>
                                            <span className="font-medium text-gray-900">{l.name}</span>
                                            <span className="text-gray-400 ml-2 font-mono text-xs">{id}</span>
                                            <div className="text-xs text-gray-500">
                                                {l.isLive ? "🟢 Live" : "⚪ Offline"} · {timeAgo(l.updatedAt)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                📍 <LocationName lat={l.lat} lng={l.lng} />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setSelectedEmpId(id)}
                                            className="text-blue-600 text-xs font-semibold hover:underline"
                                        >
                                            View map
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* SECTION 4: Map for the selected employee */}
                {selected && (
                    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{selected.name}'s Location</h3>
                                <p className="text-xs text-gray-400">
                                    {selected.isLive ? "Live" : "Last known position"} · updated {timeAgo(selected.updatedAt)}
                                    {selected.accuracy != null && ` · accuracy ±${Math.round(selected.accuracy)} m`}
                                </p>
                                <p className="text-xs text-gray-600 mt-1">
                                    📍 <LocationName lat={selected.lat} lng={selected.lng} />
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedEmpId(null)}
                                className="text-xs font-semibold text-gray-500 hover:text-gray-800"
                            >
                                ✕ Close
                            </button>
                        </div>

                        <iframe
                            key={`${selected.lat}-${selected.lng}`}
                            title={`Map for ${selected.name}`}
                            src={mapSrc}
                            className="w-full h-[360px] rounded-lg border border-gray-200"
                            loading="lazy"
                        />
                    </div>
                )}

            </div>
        </div>
    );
}