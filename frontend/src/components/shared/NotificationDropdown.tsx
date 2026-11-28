import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatDistanceToNow } from 'date-fns';
import { Bell, Calendar, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import type { Notification } from '../../types';

interface NotificationDropdownProps {
  onClose: () => void;
}

function getNotifIcon(type: Notification['type']) {
  switch (type) {
    case 'fsm_transition':
      return <Bell size={14} className="text-[#2563EB]" />;
    case 'consultation':
      return <Calendar size={14} className="text-[#6366F1]" />;
    case 'quota_change':
      return <AlertTriangle size={14} className="text-[#D97706]" />;
    case 'evaluation':
      return <CheckCircle2 size={14} className="text-[#0F766E]" />;
    case 'system':
    default:
      return <Info size={14} className="text-[#64748B]" />;
  }
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();

  const recent = notifications.slice(0, 5);
  const hasUnread = recent.some((n) => !n.read);

  const handleClick = (n: Notification) => {
    markNotificationRead(n.id);
    onClose();
    if (n.link) navigate(n.link);
  };

  return (
    <div className="absolute right-0 top-full mt-2 w-80 sm:w-84 bg-white rounded-2xl shadow-lg border border-[#E2E8F0] z-50 overflow-hidden animate-in fade-in-50 zoom-in-95">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F5F9] bg-[#F8FAFC]">
        <span className="text-xs font-semibold text-[#0F172A]">
          Notifications
        </span>
        {hasUnread && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs text-[#2563EB] hover:underline font-medium"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-[#F1F5F9]">
        {recent.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[#64748B]">
            No recent notifications
          </div>
        ) : (
          recent.map((n) => (
            <button
              type="button"
              key={n.id}
              onClick={() => handleClick(n)}
              className={`w-full text-left px-4 py-3 hover:bg-[#F8FAFC] transition-colors flex gap-3 items-start ${
                !n.read ? 'bg-[#EFF6FF]/40' : 'bg-white'
              }`}
            >
              {/* Unread indicator icon */}
              <div className="relative mt-0.5 flex-shrink-0">
                <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
                  {getNotifIcon(n.type)}
                </div>
                {!n.read && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#2563EB] rounded-full border-2 border-white" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs leading-snug truncate ${
                    n.read
                      ? 'text-[#334155]'
                      : 'font-semibold text-[#0F172A]'
                  }`}
                >
                  {n.title}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2 leading-relaxed">
                  {n.message}
                </p>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  {formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}
                </p>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      {notifications.length > 5 && (
        <div className="border-t border-[#F1F5F9] px-4 py-2.5 text-center bg-[#F8FAFC]">
          <button
            type="button"
            onClick={() => { onClose(); navigate('/student/proposals'); }}
            className="text-xs text-[#2563EB] hover:underline font-medium"
          >
            View all {notifications.length} alerts
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
