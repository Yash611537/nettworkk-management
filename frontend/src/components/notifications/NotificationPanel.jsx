import { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Trash2, AlertCircle, Clock, Calendar, CheckCircle } from 'lucide-react';
import { getNotifications, markAllAsRead, markAsRead } from '../../services/notificationService';
import { timeAgo } from '../../utils/helpers';

const typeIcon = {
  task_due: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
  task_overdue: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
  leave_approved: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
  leave_rejected: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
  new_leave_request: { icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-50' },
  general: { icon: Bell, color: 'text-slate-500', bg: 'bg-slate-50' },
};

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const panelRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data.data || []);
      setUnread(res.data.count || 0);
    } catch {}
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const handleMarkAllRead = async () => {
    await markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
  };

  const handleMarkRead = async (id) => {
    await markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnread((c) => Math.max(0, c - 1));
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => { setOpen((p) => !p); if (!open) fetchNotifications(); }}
        className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900 text-sm">Notifications</h3>
            {unread > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
              >
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                <Bell size={24} className="mx-auto mb-2 opacity-40" />
                No notifications
              </div>
            ) : (
              notifications.slice(0, 20).map((n) => {
                const { icon: Icon, color, bg } = typeIcon[n.type] || typeIcon.general;
                return (
                  <div
                    key={n._id}
                    onClick={() => !n.isRead && handleMarkRead(n._id)}
                    className={`flex gap-3 px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${
                      !n.isRead ? 'bg-primary-50/30' : ''
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg ${bg} shrink-0 mt-0.5`}>
                      <Icon size={14} className={color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium ${!n.isRead ? 'text-slate-900' : 'text-slate-600'} leading-tight`}>
                        {n.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{timeAgo(n.createdAt)}</p>
                    </div>
                    {!n.isRead && (
                      <div className="w-2 h-2 bg-primary-500 rounded-full mt-1.5 shrink-0" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
