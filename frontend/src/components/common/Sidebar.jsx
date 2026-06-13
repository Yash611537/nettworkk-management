import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, CheckSquare, Calendar,
  BarChart3, User, LogOut, ChevronLeft, ChevronRight, Network,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials, getAvatarBg } from '../../utils/helpers';

const adminNav = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/employees', icon: Users, label: 'Employees' },
  { to: '/admin/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/admin/leaves', icon: Calendar, label: 'Leaves' },
  { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
];

const employeeNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks', icon: CheckSquare, label: 'My Tasks' },
  { to: '/leaves', icon: Calendar, label: 'My Leaves' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const navItems = user?.role === 'superadmin' ? adminNav : employeeNav;
  const avatarBg = getAvatarBg(user?.name);

  return (
    <div
      className={`h-full bg-[#1e293b] flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-slate-700/50">
        <div className={`flex items-center gap-2.5 ${collapsed ? 'hidden' : ''}`}>
          <div className="p-1.5 bg-primary-600 rounded-lg">
            <Network size={16} className="text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-sm tracking-wide">Nettworkk</span>
            <p className="text-slate-400 text-[10px] leading-none mt-0.5">Management</p>
          </div>
        </div>
        {collapsed && (
          <div className="mx-auto p-1.5 bg-primary-600 rounded-lg">
            <Network size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={onToggle}
          className={`p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors ${
            collapsed ? 'hidden' : ''
          }`}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-700/60 hover:text-white'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className="border-t border-slate-700/50 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-full ${avatarBg} flex items-center justify-center shrink-0`}>
              <span className="text-white text-xs font-semibold">{getInitials(user?.name)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
              <p className="text-slate-400 text-[10px] truncate capitalize">{user?.role === 'superadmin' ? 'Super Admin' : user?.department || 'Employee'}</p>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex justify-center p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>

      {/* Collapse toggle when collapsed */}
      {collapsed && (
        <button
          onClick={onToggle}
          className="p-3 flex justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors border-t border-slate-700/50"
        >
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}
