import { useState } from 'react';
import { CheckCircle, XCircle, Calendar, Clock } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDate, getInitials, getAvatarBg } from '../../utils/helpers';

export default function LeaveApprovalCard({ leave, onApprove, onReject }) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setLoading(true);
    await onApprove(leave._id);
    setLoading(false);
  };

  const handleReject = async () => {
    setLoading(true);
    await onReject(leave._id, reason);
    setLoading(false);
    setShowRejectForm(false);
  };

  const employee = leave.userId || {};

  return (
    <div className="bg-white rounded-xl border border-amber-200 shadow-sm p-4">
      {/* Employee info */}
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full ${getAvatarBg(employee.name)} flex items-center justify-center shrink-0`}>
          <span className="text-white text-sm font-semibold">{getInitials(employee.name)}</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{employee.name}</p>
          <p className="text-xs text-slate-400">{employee.department || 'N/A'}</p>
        </div>
        <div className="ml-auto">
          <Badge label={leave.leaveType} type="leaveType" />
        </div>
      </div>

      {/* Dates */}
      <div className="flex items-center gap-4 mb-3 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Calendar size={12} />
          <span>{formatDate(leave.startDate)}</span>
          {leave.numberOfDays > 1 && <><span>→</span><span>{formatDate(leave.endDate)}</span></>}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={12} />
          <span className="font-semibold text-slate-700">{leave.numberOfDays} day{leave.numberOfDays > 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Reason */}
      <div className="bg-slate-50 rounded-lg p-2.5 mb-3 text-xs text-slate-600 leading-relaxed">
        {leave.reason}
      </div>

      {/* Actions */}
      {!showRejectForm ? (
        <div className="flex gap-2">
          <button
            onClick={handleApprove}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
          >
            <CheckCircle size={13} /> Approve
          </button>
          <button
            onClick={() => setShowRejectForm(true)}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-lg text-xs font-semibold border border-red-200"
          >
            <XCircle size={13} /> Reject
          </button>
        </div>
      ) : (
        <div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for rejection (optional)..."
            rows={2}
            className="form-input text-xs resize-none mb-2"
          />
          <div className="flex gap-2">
            <button
              onClick={handleReject}
              disabled={loading}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
            >
              Confirm Reject
            </button>
            <button
              onClick={() => setShowRejectForm(false)}
              className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-lg text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
