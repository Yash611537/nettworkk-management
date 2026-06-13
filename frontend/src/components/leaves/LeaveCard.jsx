import { useState } from 'react';
import { Calendar, User, Trash2, CheckCircle, XCircle } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDate } from '../../utils/helpers';

export default function LeaveCard({ leave, onApprove, onReject, onDelete, isAdmin }) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleReject = () => {
    onReject(leave._id, rejectionReason);
    setShowRejectForm(false);
  };

  return (
    <div className={`bg-white rounded-xl border shadow-sm ${
      leave.status === 'Pending' ? 'border-amber-200' :
      leave.status === 'Approved' ? 'border-green-200' : 'border-red-200'
    }`}>
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge label={leave.leaveType} type="leaveType" />
              <Badge label={leave.status} type="leave" />
            </div>
            {isAdmin && leave.userId && (
              <div className="flex items-center gap-1.5 mt-1">
                <User size={12} className="text-slate-400" />
                <span className="text-xs text-slate-600 font-medium">{leave.userId.name}</span>
                <span className="text-xs text-slate-400">— {leave.userId.department}</span>
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="text-xl font-bold text-slate-900">{leave.numberOfDays}</span>
            <p className="text-[10px] text-slate-400">day{leave.numberOfDays > 1 ? 's' : ''}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <Calendar size={12} />
          <span>{formatDate(leave.startDate)}</span>
          {leave.numberOfDays > 1 && <><span>→</span><span>{formatDate(leave.endDate)}</span></>}
        </div>

        <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5 leading-relaxed">
          {leave.reason}
        </p>

        {leave.status === 'Approved' && leave.approvedBy && (
          <p className="text-[11px] text-green-600 mt-2">
            ✓ Approved by {leave.approvedBy.name} on {formatDate(leave.approvedAt)}
          </p>
        )}

        {leave.status === 'Rejected' && leave.rejectionReason && (
          <p className="text-[11px] text-red-500 mt-2 bg-red-50 rounded p-2">
            Rejected: {leave.rejectionReason}
          </p>
        )}

        {/* Actions */}
        {isAdmin && leave.status === 'Pending' && !showRejectForm && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onApprove(leave._id)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-green-50 hover:bg-green-100 text-green-700 py-2 rounded-lg text-xs font-medium transition-colors"
            >
              <CheckCircle size={13} /> Approve
            </button>
            <button
              onClick={() => setShowRejectForm(true)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-lg text-xs font-medium transition-colors"
            >
              <XCircle size={13} /> Reject
            </button>
          </div>
        )}

        {showRejectForm && (
          <div className="mt-3">
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection (optional)"
              rows={2}
              className="form-input text-xs resize-none mb-2"
            />
            <div className="flex gap-2">
              <button onClick={handleReject} className="flex-1 bg-red-500 text-white py-1.5 rounded text-xs font-medium">Confirm Reject</button>
              <button onClick={() => setShowRejectForm(false)} className="flex-1 bg-slate-100 text-slate-600 py-1.5 rounded text-xs">Cancel</button>
            </div>
          </div>
        )}

        {!isAdmin && leave.status === 'Pending' && (
          <button
            onClick={() => onDelete(leave._id)}
            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 mt-3"
          >
            <Trash2 size={12} /> Withdraw Application
          </button>
        )}
      </div>
    </div>
  );
}
