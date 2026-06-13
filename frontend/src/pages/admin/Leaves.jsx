import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LeaveApprovalCard from '../../components/admin/LeaveApprovalCard';
import LeaveCard from '../../components/leaves/LeaveCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { getLeaves, updateLeaveStatus } from '../../services/leaveService';
import { getAllUsers } from '../../services/userService';
import { exportReport } from '../../services/reportService';
import { downloadBlob } from '../../utils/helpers';
import { LEAVE_TYPES } from '../../utils/constants';
import { Calendar, Download, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.leaveType = typeFilter;
      if (statusFilter) params.status = statusFilter;
      if (employeeFilter) params.userId = employeeFilter;
      const res = await getLeaves(params);
      setLeaves(res.data.data || []);
    } catch { toast.error('Failed to load leaves'); }
    finally { setLoading(false); }
  }, [typeFilter, statusFilter, employeeFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    getAllUsers({ role: 'employee' }).then((res) => setEmployees(res.data.data || [])).catch(() => {});
  }, []);

  const handleApprove = async (id) => {
    try {
      await updateLeaveStatus(id, { status: 'Approved' });
      toast.success('Leave approved!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve');
    }
  };

  const handleReject = async (id, reason) => {
    try {
      await updateLeaveStatus(id, { status: 'Rejected', rejectionReason: reason });
      toast.success('Leave rejected');
      load();
    } catch { toast.error('Failed to reject'); }
  };

  const handleExport = async (format) => {
    try {
      const params = { type: 'leaves', format };
      if (employeeFilter) params.userId = employeeFilter;
      const res = await exportReport(params);
      downloadBlob(res.data, `leaves_report.${format}`);
      toast.success('Export downloaded!');
    } catch { toast.error('Export failed'); }
  };

  const pending = leaves.filter((l) => l.status === 'Pending');
  const processed = leaves.filter((l) => l.status !== 'Pending');

  const monthStart = new Date(); monthStart.setDate(1);
  const approvedThisMonth = leaves.filter((l) => l.status === 'Approved' && new Date(l.createdAt) >= monthStart).length;
  const rejectedThisMonth = leaves.filter((l) => l.status === 'Rejected' && new Date(l.createdAt) >= monthStart).length;

  return (
    <DashboardLayout title="Leave Management">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-xs text-amber-600 font-medium">Pending Requests</p>
          <p className="text-3xl font-bold text-amber-700 mt-1">{pending.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-xs text-green-600 font-medium">Approved (Month)</p>
          <p className="text-3xl font-bold text-green-700 mt-1">{approvedThisMonth}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-xs text-red-500 font-medium">Rejected (Month)</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{rejectedThisMonth}</p>
        </div>
      </div>

      {/* Filters + Export */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)} className="form-input w-auto min-w-[160px]">
          <option value="">All Employees</option>
          {employees.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-input w-auto min-w-[160px]">
          <option value="">All Types</option>
          {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input w-auto min-w-[140px]">
          <option value="">All Status</option>
          {['Pending', 'Approved', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
        </select>
        {(typeFilter || statusFilter || employeeFilter) && (
          <button onClick={() => { setTypeFilter(''); setStatusFilter(''); setEmployeeFilter(''); }} className="text-xs text-slate-500 flex items-center gap-1 px-2">
            <Filter size={12} /> Clear
          </button>
        )}
        <div className="ml-auto flex gap-2">
          <button onClick={() => handleExport('xlsx')} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">
            <Download size={13} /> Excel
          </button>
          <button onClick={() => handleExport('pdf')} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">
            <Download size={13} /> PDF
          </button>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Pending */}
          {pending.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Pending Approval <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full ml-2">{pending.length}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {pending.map((leave) => (
                  <LeaveApprovalCard key={leave._id} leave={leave} onApprove={handleApprove} onReject={handleReject} />
                ))}
              </div>
            </div>
          )}

          {/* Processed */}
          {processed.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">All Requests</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {processed.map((leave) => (
                  <LeaveCard key={leave._id} leave={leave} isAdmin={true} />
                ))}
              </div>
            </div>
          )}

          {leaves.length === 0 && (
            <EmptyState title="No leave records" description="No leave applications match your filters" icon={Calendar} />
          )}
        </>
      )}
    </DashboardLayout>
  );
}
