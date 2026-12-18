import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Megaphone,
  Briefcase,
  Calendar,
  PackageSearch,
  MessageSquare,
} from 'lucide-react';
import { getToken } from '../api/authApi';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notificationApi';

const TYPE_META = {
  Notice: {
    Icon: Megaphone,
    style: 'border-electric-indigo/30 bg-electric-indigo/15 text-indigo-300',
  },
  Placement: {
    Icon: Briefcase,
    style: 'border-gold-amber/30 bg-gold-amber/15 text-amber-300',
  },
  Event: {
    Icon: Calendar,
    style: 'border-verified-emerald/30 bg-verified-emerald/15 text-emerald-300',
  },
  LostFound: {
    Icon: PackageSearch,
    style: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  },
  Comment: {
    Icon: MessageSquare,
    style: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  },
};

const formatNotifTime = (dateValue) =>
  new Date(dateValue).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

/**
 * Navbar notification bell with unread badge, 30s polling, and interactive dropdown.
 */
function NotificationBell() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const loadNotifications = async () => {
    if (!getToken()) return;
    try {
      const data = await fetchNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    loadNotifications();
    const intervalId = setInterval(loadNotifications, 30000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const handleItemClick = async (notif) => {
    if (!notif.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      try {
        await markNotificationRead(notif._id);
      } catch (err) {
        console.error('Failed to mark notification as read:', err);
      }
    }

    setIsOpen(false);
    navigate(notif.link || '/dashboard');
  };

  const handleToggleDropdown = () => {
    if (!isOpen) {
      loadNotifications();
    }
    setIsOpen((prev) => !prev);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleDropdown}
        title="Notifications"
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated/80 text-slate-200 transition hover:border-slate-600 hover:bg-surface-elevated hover:text-white"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-[0_0_12px_rgba(244,63,94,0.7)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] max-h-96 overflow-y-auto rounded-2xl border border-[#1F2937] bg-[#111827] shadow-2xl">
          {/* Dropdown Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#1F2937] bg-[#111827]/95 px-4 py-3 backdrop-blur">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Notifications
            </span>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-400 transition hover:text-indigo-300"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List or Empty State */}
          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell className="mx-auto h-6 w-6 text-slate-600" />
              <p className="mt-2 text-xs font-medium text-slate-300">
                All caught up!
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                New campus notices, drives, and events will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1F2937]">
              {notifications.map((notif) => {
                const meta = TYPE_META[notif.type] || TYPE_META.Notice;
                const TypeIcon = meta.Icon;

                return (
                  <button
                    key={notif._id}
                    type="button"
                    onClick={() => handleItemClick(notif)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-surface-elevated/70 ${
                      !notif.isRead ? 'bg-electric-indigo/5' : ''
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${meta.style}`}
                    >
                      <TypeIcon className="h-3.5 w-3.5" />
                    </div>

                    <div className="min-w-0 flex-1 whitespace-normal">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-white">
                          {notif.title}
                        </p>
                        {!notif.isRead && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-electric-indigo" />
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                        {notif.message}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {formatNotifTime(notif.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
