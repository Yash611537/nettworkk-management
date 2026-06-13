import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TaskStatusChart from '../../components/charts/TaskStatusChart';
import ProgressChart from '../../components/charts/ProgressChart';
import LeaveApprovalCard from '../../components/admin/LeaveApprovalCard';
import { getDashboardStats } from '../../services/dashboardService';
import { updateLeaveStatus } from '../../services/leaveService';
import { Users, UserCheck, UserMinus, ListTodo, CheckSquare, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStats(); }, []);

  const handleApprove = async (id) => {
    try {
      await updateLeaveStatus(id, { status: 'Approved' });
      toast.success('Leave approved!');
      loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve leave');
    }
  };

  const handleReject = async (id, reason) => {
    try {
      await updateLeaveStatus(id, { status: 'Rejected', rejectionReason: reason });
      toast.success('Leave rejected');
      loadStats();
    } catch {
      toast.error('Failed to reject leave');
    }
  };

  if (loading) return <DashboardLayout title="Admin Dashboard"><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
        <p className="text-slate-500 text-sm mt-0.5">Here's your organization overview.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatsCard title="Total Employees" value={stats?.totalEmployees ?? 0} icon={Users} color="indigo" />
        <StatsCard title="Active Employees" value={stats?.activeEmployees ?? 0} icon={UserCheck} color="green" />
        <StatsCard title="On Leave Today" value={stats?.employeesOnLeaveToday ?? 0} icon={UserMinus} color="yellow" />
        <StatsCard title="Open Tasks" value={stats?.totalOpenTasks ?? 0} icon={ListTodo} color="blue" />
        <StatsCard title="Completed (Month)" value={stats?.completedTasksThisMonth ?? 0} icon={CheckSquare} color="purple" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Tasks by Status</h3>
          <TaskStatusChart data={stats?.tasksByStatus || []} />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Monthly Task Trend</h3>
          <ProgressChart data={stats?.monthlyTrend || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Leave Requests */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Pending Leave Requests</h3>
            {stats?.pendingLeaveRequests?.length > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">
                {stats.pendingLeaveRequests.length}
              </span>
            )}
          </div>
          {!stats?.pendingLeaveRequests?.length ? (
            <div className="py-8 text-center text-slate-400 text-sm">No pending requests</div>
          ) : (
            <div className="space-y-3">
              {stats.pendingLeaveRequests.slice(0, 3).map((leave) => (
                <LeaveApprovalCard
                  key={leave._id}
                  leave={leave}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Task Insights</h3>
          <div className="space-y-3">
            {[
              { label: 'Overdue Tasks', value: stats?.overdueTasksCount || 0, color: 'text-red-600', bg: 'bg-red-50', icon: AlertTriangle },
              ...((stats?.tasksByPriority || []).map((p) => ({
                label: `${p._id} Priority`,
                value: p.count,
                color: p._id === 'High' ? 'text-red-600' : p._id === 'Medium' ? 'text-amber-600' : 'text-green-600',
                bg: p._id === 'High' ? 'bg-red-50' : p._id === 'Medium' ? 'bg-amber-50' : 'bg-green-50',
              }))),
            ].map(({ label, value, color, bg, icon: Icon }) => (
              <div key={label} className={`flex items-center justify-between p-3 ${bg} rounded-lg`}>
                <span className="text-sm text-slate-700">{label}</span>
                <span className={`text-lg font-bold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
