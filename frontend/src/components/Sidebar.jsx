import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Dumbbell, 
  Users, 
  UserCheck, 
  Calendar, 
  CreditCard, 
  Activity, 
  ClipboardList, 
  Utensils, 
  Wrench, 
  LogOut, 
  LayoutDashboard,
  QrCode,
  LineChart
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define navigation based on role
  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return [
          { path: '/admin-dashboard', name: 'Dashboard', icon: LayoutDashboard },
          { path: '/members', name: 'Members', icon: Users },
          { path: '/trainers', name: 'Trainers', icon: UserCheck },
          { path: '/memberships', name: 'Memberships', icon: CreditCard },
          { path: '/attendance', name: 'Attendance QR', icon: QrCode },
          { path: '/payments', name: 'Payments', icon: CreditCard },
          { path: '/bookings', name: 'Bookings', icon: Calendar },
          { path: '/equipment', name: 'Equipment', icon: Wrench },
        ];
      case 'trainer':
        return [
          { path: '/trainer-dashboard', name: 'Dashboard', icon: LayoutDashboard },
          { path: '/members', name: 'My Members', icon: Users },
          { path: '/bookings', name: 'Schedule', icon: Calendar },
          { path: '/attendance', name: 'Attendance Logs', icon: QrCode },
        ];
      case 'member':
        return [
          { path: '/member-dashboard', name: 'Dashboard', icon: LayoutDashboard },
          { path: '/bookings', name: 'Book Session', icon: Calendar },
          { path: '/payments', name: 'Payments', icon: CreditCard },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const activeStyle = "flex items-center gap-3 px-4 py-3 rounded-xl bg-brand-500 text-white font-medium shadow-md shadow-brand-500/20 transition-all duration-200";
  const inactiveStyle = "flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100 font-medium transition-all duration-200";

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/60 dark:border-slate-800/40 bg-white dark:bg-slate-900 px-4 py-6 transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="flex items-center gap-2 px-3 py-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-500/30">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none bg-gradient-to-r from-brand-500 to-brand-600 bg-clip-text text-transparent">SMART GYM</h1>
            <span className="text-[10px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Management</span>
          </div>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-950 p-3 mb-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-bold border border-brand-200/40 dark:border-brand-800/30">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-slate-400 capitalize">{user.role}</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => { if (window.innerWidth < 1024) toggleSidebar(); }}
                className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3 mt-6 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 font-medium transition-all duration-200"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
