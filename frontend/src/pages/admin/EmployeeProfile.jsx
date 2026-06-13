import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import TaskStatusChart from '../../components/charts/TaskStatusChart';
import EmptyState from '../../components/common/EmptyState';
import { getUserById, getUserStats } from '../../services/userService';
import { getTasks } from '../../services/taskService';
import { getLeaves } from '../../services/leaveService';
import { getInitials, getAvatarBg, formatDate, daysUntil, isOverdue } from '../../utils/helpers';
import { ArrowLeft, Mail, Phone, Building2, Calendar, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminEmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks');

  useEffect(() => {
    const load = async () => {
      try {
        const [userRes, statsRes, tasksRes, leavesRes] = await Promise.all([
          getUserById(id),
          getUserStats(id),
          getTasks({ userId: id }),
          getLeaves({ userId: id }),
        ]);
        setEmployee(userRes.data.data);
        setStats(statsRes.data.data);
        setTasks(tasksRes.data.data || []);
        setLeaves(leavesRes.data.data || []);
      } catch {
        toast.error('Failed to load employee profile');
        navigate('/admin/employees');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <DashboardLayout title="Employee Profile"><LoadingSpinner /></DashboardLayout>;
  if (!employee) return null;

  const avatarBg = getAvatarBg(employee.name);

  return (
    <DashboardLayout title="Employee Profile">
      <button
        onClick={() => navigate('/admin/employees')}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft size={15} /> Back to Employees
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <div className={`w-16 h-16 rounded-2xl ${avatarBg} flex items-center justify-center shrink-0`}>
            <span className="text-white text-2xl font-bold">{getInitials(employee.name)}</span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-slate-900">{employee.name}</h2>
            <p className="text-sm text-slate-500">{employee.email}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {employee.department && (
                <span className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-full font-medium">{employee.department}</span>
              )}
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${employee.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {employee.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          {[
            { icon: Mail, label: 'Email', value: employee.email },
            { icon: Phone, label: 'Phone', value: employee.phone || '—' },
            { icon: Building2, label: 'Department', value: employee.department || '—' },
            { icon: Calendar, label: 'Joined', value: formatDate(employee.createdAt) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label}>
              <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                <Icon size={12} />
                <span className="text-xs">{label}</span>
              </div>
              <p className="text-sm font-medium text-slate-900">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Tasks', value: stats?.totalTasks ?? 0, color: 'bg-indigo-50 text-indigo-700' },
          { label: 'Completed', value: stats?.completedTasks ?? 0, color: 'bg-green-50 text-green-700' },
          { label: 'In Progress', value: stats?.inProgressTasks ?? 0, color: 'bg-blue-50 text-blue-700' },
          { label: 'Completion Rate', value: `${stats?.completionRate ?? 0}%`, color: 'bg-purple-50 text-purple-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-xl p-4 ${color}`}>
            <p className="text-xs font-medium opacity-70">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex border-b border-slate-200 px-6">
          {['tasks', 'leaves', 'performance'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'tasks' && (
            tasks.length === 0 ? (
              <EmptyState title="No tasks found" icon={CheckSquare} />
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <div key={task._id} className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 hover:bg-slate-50">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{task.taskName}</p>
                        {task.category && <p className="text-xs text-slate-400">{task.category}</p>}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="w-24">
                          <ProgressBar progress={task.progress} size="sm" showLabel={false} />
                        </div>
                        <span className="text-xs text-slate-500 w-8">{task.progress}%</span>
                        <Badge label={task.status} type="status" />
                        <Badge label={task.priority} type="priority" />
                        {task.dueDate && (
                          <span className={`text-xs w-20 text-right ${overdue ? 'text-red-500' : 'text-slate-400'}`}>
                            {overdue ? 'Overdue' : formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {activeTab === 'leaves' && (
            leaves.length === 0 ? (
              <EmptyState title="No leave records" icon={Calendar} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full data-table">
                  <thead>
                    <tr>
                      <th>Leave Type</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Days</th>
                      <th>Reason</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map((leave) => (
                      <tr key={leave._id}>
                        <td><Badge label={leave.leaveType} type="leaveType" /></td>
                        <td>{formatDate(leave.startDate)}</td>
                        <td>{formatDate(leave.endDate)}</td>
                        <td className="font-semibold">{leave.numberOfDays}</td>
                        <td className="max-w-xs truncate text-slate-500">{leave.reason}</td>
                        <td><Badge label={leave.status} type="leave" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {activeTab === 'performance' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3">Tasks by Status</h4>
                <TaskStatusChart data={[
                  { _id: 'Completed', count: stats?.completedTasks || 0 },
                  { _id: 'In Progress', count: stats?.inProgressTasks || 0 },
                  { _id: 'Not Started', count: stats?.notStartedTasks || 0 },
                  { _id: 'On Hold', count: stats?.onHoldTasks || 0 },
                ]} />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3">Leave Balance</h4>
                <div className="space-y-3">
                  {employee.leaveBalance && Object.entries({
                    sick: { label: 'Sick Leave', max: 12 },
                    casual: { label: 'Casual Leave', max: 12 },
                    emergency: { label: 'Emergency', max: 5 },
                    wfh: { label: 'Work From Home', max: 24 },
                  }).map(([key, { label, max }]) => {
                    const remaining = employee.leaveBalance[key] ?? max;
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-xs text-slate-600 mb-1">
                          <span>{label}</span>
                          <span className="font-semibold">{remaining}/{max}</span>
                        </div>
                        <ProgressBar progress={Math.round((remaining / max) * 100)} size="sm" showLabel={false} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
