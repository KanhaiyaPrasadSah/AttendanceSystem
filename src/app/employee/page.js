import EmployeeDashboard from './employee.jsx'; // Make sure the path points to your component file

// Server-side HTML metadata configuration
export const metadata = {
  title: 'Employee Portal | Attendance Management',
  description: 'Self-service dashboard for staff members to mark their attendance and view active profiles.',
};

export default function EmployeePage() {
  return (
    <main>
      {/* Renders the interactive employee dashboard check-in view */}
      <EmployeeDashboard />
    </main>
  );
}