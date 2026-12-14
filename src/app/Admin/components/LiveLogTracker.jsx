 import React from 'react'
 
 export default function LiveLogTracker() {
   return (
     <div>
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
   )
 }
 