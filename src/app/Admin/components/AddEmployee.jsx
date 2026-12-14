import React,{useState} from 'react'

export default function AddEmployee() {

     const [localEmployees, setLocalEmployees] = useState([]);
        const [localAttendanceLogs, setLocalAttendanceLogs] = useState([]); 
    
        const [name, setName] = useState("");
        const [empId, setEmpId] = useState("");
        const [email, setEmail] = useState("");
        const [employeeType, setEmployeeType] = useState("");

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

  return (
    <div>
      {/* LEFT COLUMN: Entry Form */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 h-fit">
                <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-2">Add New Employee</h2>
                <form onSubmit={handleAddEmployee} className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Employee ID</label>
                        <input 
                            type="text" placeholder="e.g. EMP102" value={empId} 
                            onChange={(e) => setEmpId(e.target.value)} required 
                            className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-blue-500 bg-white text-gray-800 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
                        <input 
                            type="text" placeholder="John Doe" value={name} 
                            onChange={(e) => setName(e.target.value)} required 
                            className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-blue-500 bg-white text-gray-800 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Email Address</label>
                        <input 
                            type="email" placeholder="john@company.com" value={email} 
                            onChange={(e) => setEmail(e.target.value)} required 
                            className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-blue-500 bg-white text-gray-800 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Employee Type</label>
                        <select 
                            value={employeeType} onChange={(e) => setEmployeeType(e.target.value)} required 
                            className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-blue-500 bg-white text-gray-700 text-sm"
                        >
                            <option value="">Select Type</option>
                            <option value="Staff">Staff</option>
                            <option value="User">User</option>
                        </select>
                    </div>
                    <button type="submit" className="mt-2 bg-blue-600 text-white py-2.5 rounded-md font-semibold hover:bg-blue-700 transition shadow-sm text-sm">
                        Add Employee
                    </button>
                </form>
            </div>
    </div>
  )
}
