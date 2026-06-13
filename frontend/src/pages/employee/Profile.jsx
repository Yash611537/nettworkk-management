import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TaskStatusChart from '../../components/charts/TaskStatusChart';
import { useAuth } from '../../context/AuthContext';
import { getUserStats } from '../../services/userService';
import { updateUser } from '../../services/userService';
import { changePassword } from '../../services/authService';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, Building2, Shield, Eye, EyeOff, Loader2 } from 'lucide-react';
import { getInitials, getAvatarBg, formatDate } from '../../utils/helpers';
import { DEPARTMENTS } from '../../utils/constants';
import toast from 'react-hot-toast';

export default function EmployeeProfile() {
  const { user, updateUser: updateAuthUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const { register: regProfile, handleSubmit: hsProfile, formState: { errors: pe } } = useForm({
    defaultValues: { name: user?.name, department: user?.department, phone: user?.phone },
  });
  const { register: regPwd, handleSubmit: hsPwd, reset: resetPwd, formState: { errors: we } } = useForm();

  useEffect(() => {
    if (user?._id) {
      getUserStats(user._id)
        .then((res) => setStats(res.data.data))
        .catch(() => {})
        .finally(() => setLoadingStats(false));
    }
  }, [user]);

  const handleProfileUpdate = async (data) => {
    setActionLoading(true);
    try {
      const res = await updateUser(user._id, data);
      updateAuthUser(res.data.data);
      toast.success('Profile updated!');
      setShowEditModal(false);
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePasswordChange = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setActionLoading(true);
    try {
      await changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully!');
      setShowPasswordModal(false);
      resetPwd();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setActionLoading(false);
    }
  };

  const avatarBg = getAvatarBg(user?.name);

  return (
    <DashboardLayout title="My Profile">
      <div className="max-w-4xl">
        {/* Profile Header */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl ${avatarBg} flex items-center justify-center shrink-0`}>
              <span className="text-white text-xl font-bold">{getInitials(user?.name)}</span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {user?.department && (
                  <span className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-full font-medium">{user.department}</span>
                )}
                <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-full font-medium capitalize">
                  {user?.role === 'superadmin' ? 'Super Admin' : 'Employee'}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowEditModal(true)} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                Edit Profile
              </button>
              <button onClick={() => setShowPasswordModal(true)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium">
                Change Password
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
            {[
              { icon: Mail, label: 'Email', value: user?.email },
              { icon: Phone, label: 'Phone', value: user?.phone || '—' },
              { icon: Building2, label: 'Department', value: user?.department || '—' },
              { icon: Shield, label: 'Member Since', value: formatDate(user?.createdAt) },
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

        {/* Stats */}
        {loadingStats ? <LoadingSpinner /> : stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Task Summary</h3>
              <TaskStatusChart data={[
                { _id: 'Completed', count: stats.completedTasks || 0 },
                { _id: 'In Progress', count: stats.inProgressTasks || 0 },
                { _id: 'Not Started', count: stats.notStartedTasks || 0 },
                { _id: 'On Hold', count: stats.onHoldTasks || 0 },
              ]} />
            </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Performance Metrics</h3>
              <div className="space-y-4">
                {[
                  { label: 'Total Tasks', value: stats.totalTasks, color: 'text-slate-900' },
                  { label: 'Completed', value: stats.completedTasks, color: 'text-green-600' },
                  { label: 'Completion Rate', value: `${stats.completionRate}%`, color: 'text-primary-600' },
                  { label: 'Leaves This Year', value: stats.leavesTakenThisYear, color: 'text-amber-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-slate-50">
                    <span className="text-sm text-slate-600">{label}</span>
                    <span className={`text-lg font-bold ${color}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Profile" size="sm">
        <form onSubmit={hsProfile(handleProfileUpdate)} className="space-y-4">
          <div>
            <label className="form-label">Full Name</label>
            <input {...regProfile('name', { required: 'Name is required' })} className="form-input" />
            {pe.name && <p className="form-error">{pe.name.message}</p>}
          </div>
          <div>
            <label className="form-label">Department</label>
            <select {...regProfile('department')} className="form-input">
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Phone</label>
            <input {...regProfile('phone')} className="form-input" placeholder="+91-XXXXXXXXXX" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={actionLoading} className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60">
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-lg text-sm font-medium">Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password" size="sm">
        <form onSubmit={hsPwd(handlePasswordChange)} className="space-y-4">
          {[
            { name: 'currentPassword', label: 'Current Password', show: showCurrent, toggle: () => setShowCurrent(p => !p) },
            { name: 'newPassword', label: 'New Password', show: showNew, toggle: () => setShowNew(p => !p) },
            { name: 'confirmPassword', label: 'Confirm New Password', show: showNew, toggle: () => setShowNew(p => !p) },
          ].map(({ name, label, show, toggle }) => (
            <div key={name}>
              <label className="form-label">{label}</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  {...regPwd(name, { required: `${label} is required`, minLength: { value: 6, message: 'Min 6 characters' } })}
                  className="form-input pr-10"
                />
                <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {we[name] && <p className="form-error">{we[name].message}</p>}
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={actionLoading} className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60">
              {actionLoading ? <Loader2 size={15} className="animate-spin mx-auto" /> : 'Update Password'}
            </button>
            <button type="button" onClick={() => setShowPasswordModal(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-lg text-sm font-medium">Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
