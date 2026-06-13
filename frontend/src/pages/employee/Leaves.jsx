import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LeaveCard from '../../components/leaves/LeaveCard';
import LeaveForm from '../../components/leaves/LeaveForm';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getLeaves, applyLeave, deleteLeave } from '../../services/leaveService';
import { useAuth } from '../../context/AuthContext';
import { LEAVE_TYPES } from '../../utils/constants';
import { Plus, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmployeeLeaves() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.leaveType = typeFilter;
      if (statusFilter) params.status = statusFilter;
      const res = await getLeaves(params);
      setLeaves(res.data.data || []);
    } catch {
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter]);

  useEffect(() => { loadLeaves(); }, [loadLeaves]);

  const handleApply = async (data) => {
    setActionLoading(true);
    try {
      await applyLeave(data);
      toast.success('Leave application submitted!');
      setShowApplyModal(false);
      loadLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply for leave');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Withdraw this leave application?')) return;
    try {
      await deleteLeave(id);
      toast.success('Leave application withdrawn');
      loadLeaves();
    } catch {
      toast.error('Failed to withdraw application');
    }
  };

  const balance = user?.leaveBalance || {};
  const balanceItems = [
    { label: 'Sick Leave', key: 'sick', max: 12, color: 'bg-red-100 text-red-600 border-red-200' },
    { label: 'Casual Leave', key: 'casual', max: 12, color: 'bg-blue-100 text-blue-600 border-blue-200' },
    { label: 'Emergency', key: 'emergency', max: 5, color: 'bg-orange-100 text-orange-600 border-orange-200' },
    { label: 'Work From Home', key: 'wfh', max: 24, color: 'bg-purple-100 text-purple-600 border-purple-200' },
  ];

  return (
    <DashboardLayout title="My Leaves">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-slate-500">{leaves.length} applications</p>
        <button
          onClick={() => setShowApplyModal(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus size={16} /> Apply for Leave
        </button>
      </div>

      {/* Balance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {balanceItems.map(({ label, key, max, color }) => (
          <div key={key} className={`rounded-xl border p-4 ${color}`}>
            <p className="text-xs font-medium opacity-70">{label}</p>
            <p className="text-2xl font-bold mt-1">{balance[key] ?? max}</p>
            <p className="text-[11px] opacity-60 mt-0.5">of {max} days left</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-input w-auto min-w-[160px]">
          <option value="">All Types</option>
          {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input w-auto min-w-[140px]">
          <option value="">All Status</option>
          {['Pending', 'Approved', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Leave Cards */}
      {loading ? <LoadingSpinner /> : leaves.length === 0 ? (
        <EmptyState
          title="No leave applications"
          description="Apply for leave when you need time off"
          icon={Calendar}
          action={
            <button onClick={() => setShowApplyModal(true)} className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
              Apply for Leave
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {leaves.map((leave) => (
            <LeaveCard key={leave._id} leave={leave} onDelete={handleDelete} isAdmin={false} />
          ))}
        </div>
      )}

      <Modal isOpen={showApplyModal} onClose={() => setShowApplyModal(false)} title="Apply for Leave" size="md">
        <LeaveForm onSubmit={handleApply} onCancel={() => setShowApplyModal(false)} loading={actionLoading} />
      </Modal>
    </DashboardLayout>
  );
}
