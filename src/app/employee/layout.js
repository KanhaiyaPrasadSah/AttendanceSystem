export const metadata = {
  title: "Employee Portal | Workspace Dashboard",
  description: "Daily Check-In & Profile Portal",
};

export default function EmployeeLayout({ children }) {
  return (
    <div className="employee-portal-wrapper min-h-screen bg-gray-50 antialiased">
      {/* You can inject reusable structural components here if needed,
        such as a secondary sidebar, common footers, or sub-navigation banners.
      */}
      <main className="w-full">
        {children}
      </main>
    </div>
  );
}