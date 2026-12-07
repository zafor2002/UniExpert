import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';
import { navConfig, findNavItem } from '../../lib/nav';
import { ChevronRight, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

const roleTitles: Record<UserRole, string> = {
  student: 'Student Workspace',
  faculty: 'Faculty Workspace',
  mentor: 'Industry Mentor',
  coordinator: 'Coordinator Portal',
  admin: 'System Administrator',
  auditor: 'Auditor & Compliance',
};

const roleDashboards: Record<UserRole, string> = {
  student: '/student/dashboard',
  faculty: '/faculty/dashboard',
  mentor: '/mentor/dashboard',
  coordinator: '/coordinator/dashboard',
  admin: '/admin/taxonomy',
  auditor: '/auditor/trail',
};

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen = false,
  onMobileClose,
  collapsed: controlledCollapsed,
  onToggleCollapse,
}) => {
  const { currentRole } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = navConfig[currentRole] ?? [];
  const activePath = findNavItem(location.pathname).item?.path;
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const collapsed = controlledCollapsed ?? internalCollapsed;
  const handleToggleCollapse = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed((c) => !c);
    }
  };
  const dashboardPath = roleDashboards[currentRole] || '/student/dashboard';

  const sidebarContent = (
    <div
      className={clsx(
        'h-full flex flex-col bg-white border-r border-[#E2E8F0] transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-3.5 border-b border-[#E2E8F0] flex-shrink-0 bg-white">
        {!collapsed ? (
          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
            className="flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity"
            title="Go to Dashboard"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
              <Sparkles size={15} />
            </div>
            <span className="text-base font-bold text-[#0F172A] select-none tracking-tight">
              Uni<span className="text-[#2563EB]">Expert</span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
            className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] mx-auto hover:opacity-90 transition-opacity"
            title="Go to Dashboard"
          >
            <Sparkles size={15} />
          </button>
        )}
        <button
          type="button"
          onClick={handleToggleCollapse}
          className="hidden md:inline-flex p-1.5 rounded-lg text-[#94A3B8] hover:text-[#334155] hover:bg-[#F1F5F9] transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronRight
            size={16}
            className={clsx('transition-transform duration-300', !collapsed && 'rotate-180')}
          />
        </button>
      </div>

      {/* Role context label */}
      {!collapsed && (
        <div className="px-4 py-2.5 border-b border-[#F1F5F9]">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]">
            {roleTitles[currentRole]}
          </span>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive = activePath === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] transition-colors duration-150',
                isActive
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'text-[#475569] font-medium hover:bg-[#F1F5F9] hover:text-[#0F172A]',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? item.label : undefined}
              onClick={onMobileClose}
            >
              <Icon size={17} className={clsx('flex-shrink-0', isActive ? 'text-[#2563EB]' : 'text-[#64748B]')} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Subtle DIU academic badge */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-[#F1F5F9]">
          <p className="text-[11px] text-[#64748B] font-medium">Daffodil Int. University</p>
          <p className="text-[11px] text-[#94A3B8]">SE 331 Capstone Platform</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={clsx(
        'hidden md:block fixed top-0 left-0 h-full z-30 transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}>
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
            onClick={onMobileClose}
          />
          <aside className="fixed top-0 left-0 h-full z-50 w-64 md:hidden shadow-soft">
            {sidebarContent}
          </aside>
        </>
      )}
    </>
  );
};

export default Sidebar;
