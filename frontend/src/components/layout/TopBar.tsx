import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { findNavItem } from '../../lib/nav';
import NotificationDropdown from '../shared/NotificationDropdown';

interface TopBarProps {
  onMenuClick: () => void;
  sidebarCollapsed?: boolean;
}

const roleLabels: Record<string, string> = {
  student: 'Student',
  faculty: 'Faculty Advisor',
  mentor: 'Industry Mentor',
  coordinator: 'Coordinator',
  admin: 'Admin',
  auditor: 'Auditor',
};

function getInitials(name: string) {
  return name
    .replace(/^((Prof|Dr|Engr|Md)\.\s+)+/, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

const TopBar: React.FC<TopBarProps> = ({ onMenuClick, sidebarCollapsed = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, currentRole, notifications, logout } = useApp();

  const roleDashboards: Record<string, string> = {
    student: '/student/dashboard',
    faculty: '/faculty/dashboard',
    mentor: '/mentor/dashboard',
    coordinator: '/coordinator/dashboard',
    admin: '/admin/taxonomy',
    auditor: '/auditor/trail',
  };

  const dashboardPath = roleDashboards[currentRole] || '/student/dashboard';

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const { item: navItem, subLabel } = findNavItem(location.pathname);
  const breadcrumb = [navItem?.label, subLabel].filter(Boolean).join(' / ');

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/student/discovery?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = currentUser ? getInitials(currentUser.name) : 'UE';
  const displayName = currentUser?.name ?? 'User';

  return (
    <header
      className={`fixed top-0 left-0 right-0 h-16 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] flex items-center justify-between px-4 sm:px-6 gap-4 transition-all duration-300 ${
        sidebarCollapsed ? 'md:left-16' : 'md:left-64'
      }`}
    >
      {/* Left: hamburger + mobile brand + desktop breadcrumb */}
      <div className="flex items-center gap-3 flex-shrink-0 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-xl text-[#475569] hover:bg-[#F1F5F9] transition-colors"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {/* Mobile-only brand mark (desktop sidebar owns brand) */}
        <button
          type="button"
          onClick={() => navigate(dashboardPath)}
          className="md:hidden flex items-center gap-2 hover:opacity-90 transition-opacity"
          title="Go to Dashboard"
        >
          <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
            <Sparkles size={15} />
          </div>
          <span className="hidden sm:block text-base font-bold text-[#0F172A] tracking-tight">
            Uni<span className="text-[#2563EB]">Expert</span>
          </span>
        </button>

        {breadcrumb && (
          <div className="hidden md:flex items-center gap-2 text-xs text-[#64748B]">
            <span className="text-[#94A3B8]">{roleLabels[currentRole]}</span>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#0F172A] font-medium truncate">{breadcrumb}</span>
          </div>
        )}
      </div>

      {/* Center: Search */}
      {currentRole === 'student' ? (
        <form onSubmit={handleSearch} className="flex-1 min-w-0 max-w-md mx-auto">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search experts..."
              aria-label="Search experts, domains and skills"
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white focus:bg-white text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] transition-all"
            />
          </div>
        </form>
      ) : (
        <div className="flex-1" />
      )}

      {/* Right: Notifications & User profile */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            className="p-2 rounded-xl text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors relative"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#2563EB] text-white text-[10px] font-semibold rounded-full flex items-center justify-center border border-white">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotifications && (
            <NotificationDropdown onClose={() => setShowNotifications(false)} />
          )}
        </div>

        {/* User avatar & dropdown */}
        <div className="relative" ref={userRef}>
          <button
            type="button"
            onClick={() => setShowUserMenu((v) => !v)}
            className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-[#F8FAFC] transition-all border border-transparent hover:border-[#E2E8F0]"
            aria-label="User menu"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[#0F172A] leading-tight truncate max-w-[110px]">
                {displayName.replace(/^((Prof|Dr|Engr|Md)\.\s+)+/, '').split(' ')[0]}
              </p>
              <p className="text-[11px] text-[#64748B] leading-tight">
                {roleLabels[currentRole]}
              </p>
            </div>
            <ChevronDown size={13} className="text-[#94A3B8] hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-lg border border-[#E2E8F0] py-1.5 z-50">
              <div className="px-4 py-2.5 border-b border-[#F1F5F9]">
                <p className="text-xs font-semibold text-[#0F172A] truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                  {currentUser?.email}
                </p>
                <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8] font-medium mt-1.5 border border-[#BFDBFE]">
                  {roleLabels[currentRole]}
                </span>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    const profilePath = currentRole === 'student' ? '/student/profile' :
                      currentRole === 'faculty' ? '/faculty/portfolio' :
                      currentRole === 'mentor' ? '/mentor/profile' :
                      currentRole === 'coordinator' ? '/coordinator/dashboard' :
                      currentRole === 'admin' ? '/admin/taxonomy' : '/auditor/trail';
                    navigate(profilePath);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                >
                  My Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    const workspacePath = currentRole === 'faculty' ? '/faculty/workspace' :
                      currentRole === 'mentor' ? '/mentor/dashboard' :
                      currentRole === 'coordinator' ? '/coordinator/dashboard' :
                      currentRole === 'admin' ? '/admin/taxonomy' :
                      currentRole === 'auditor' ? '/auditor/trail' : '/student/workspace';
                    navigate(workspacePath);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
                >
                  Active Workspace
                </button>
                <button
                  type="button"
                  onClick={() => { setShowUserMenu(false); handleLogout(); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors border-t border-[#F1F5F9] mt-1 pt-2"
                >
                  <LogOut size={13} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
