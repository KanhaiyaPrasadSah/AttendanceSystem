import Dashboard from './components/Dashboard.jsx';

// Server-side configurations work perfectly here now!
export const metadata = {
  title: 'AdminDashboard',
  description: 'Control desk for managing, adding, and supervising company roster lists.',
};

export default function AdminPage() {
  return (
    <main className="bg-gray-50 min-h-screen pb-12">
      {/* Top Banner Bar for the Admin Panel */}
      <div className="bg-slate-800 text-white py-6 px-8 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">Control Desk</h1>
            <p className="text-xs text-slate-400 mt-1">System Management Profile</p>
          </div>
          <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-mono uppercase tracking-wider">
            Live Frontend Mode
          </span>
        </div>
      </div>

      {/* Renders the Dashboard layout safely */}
      <Dashboard />
    </main>
  );
}