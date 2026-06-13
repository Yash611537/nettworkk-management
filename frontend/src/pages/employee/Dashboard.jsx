import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';
import Badge from '../../components/common/Badge';
import { getDashboardStats } from '../../services/dashboardService';
import { formatDate, daysUntil, isOverdue } from '../../utils/helpers';
import { CheckSquare, Clock, ListTodo, PauseCircle, AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getDashboardStats();
        setStats(res.data.data);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout title="Dashboard">
      {/* Welcome */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Good morning, {user?.name?.split(' ')[0]}! 👋</h2>
        <p className="text-slate-500 text-sm mt-0.5">Here's an overview of your work today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard title="Total Tasks" value={stats?.totalTasks ?? 0} icon={ListTodo} color="indigo" />
        <StatsCard title="Completed" value={stats?.completedTasks ?? 0} icon={CheckSquare} color="green" />
        <StatsCard title="In Progress" value={stats?.inProgressTasks ?? 0} icon={Activity} color="blue" />
        <StatsCard title="Pending" value={stats?.notStartedTasks ?? 0} icon={Clock} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leave Balance */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Leave Balance</h3>
          <div className="space-y-3">
            {[
              { label: 'Sick Leave', key: 'sick', total: 12, color: 'bg-red-400' },
              { label: 'Casual Leave', key: 'casual', total: 12, color: 'bg-blue-400' },
              { label: 'Emergency', key: 'emergency', total: 5, color: 'bg-orange-400' },
              { label: 'Work From Home', key: 'wfh', total: 24, color: 'bg-purple-400' },
            ].map(({ label, key, total, color }) => {
              const remaining = stats?.leaveBalance?.[key] ?? total;
              const used = total - remaining;
              const pct = Math.round((remaining / total) * 100);
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span>{label}</span>
                    <span className="font-semibold">{remaining}/{total} days</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Due Tasks */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Due Soon</h3>
          {!stats?.upcomingDueTasks?.length ? (
            <EmptyState title="No upcoming tasks" icon={CheckSquare} />
          ) : (
            <div className="space-y-3">
              {stats.upcomingDueTasks.map((task) => {
                const days = daysUntil(task.dueDate);
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <div key={task._id} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${overdue ? 'bg-red-500' : days <= 1 ? 'bg-amber-500' : 'bg-blue-400'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-900 truncate">{task.taskName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <ProgressBar progress={task.progress} size="sm" showLabel={false} />
                        <span className={`text-[10px] font-medium shrink-0 ${overdue ? 'text-red-500' : days === 0 ? 'text-amber-500' : 'text-slate-400'}`}>
                          {overdue ? 'Overdue' : days === 0 ? 'Today' : `${days}d`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Updates</h3>
          {!stats?.recentUpdates?.length ? (
            <EmptyState title="No recent activity" icon={TrendingUp} />
          ) : (
            <div className="space-y-3">
              {stats.recentUpdates.map((update) => (
                <div key={update._id} className="flex items-start gap-2.5">
                  <div className="w-7 h-7 bg-primary-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[10px] font-bold text-primary-600">{update.progress}%</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-900 leading-tight">
                      {update.taskId?.taskName || 'Task'}
                    </p>
                    {update.notes && (
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-tight line-clamp-2">{update.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* On Hold tasks warning */}
      {stats?.onHoldTasks > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle size={18} className="text-amber-500 shrink-0" />
          <p className="text-sm text-amber-700">
            You have <strong>{stats.onHoldTasks}</strong> task{stats.onHoldTasks > 1 ? 's' : ''} on hold. Review and resume them when ready.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
