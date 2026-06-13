import { STATUS_COLORS, PRIORITY_COLORS, LEAVE_STATUS_COLORS, LEAVE_TYPE_COLORS } from '../../utils/constants';

export default function Badge({ label, type = 'status' }) {
  const colorMap = {
    status: STATUS_COLORS,
    priority: PRIORITY_COLORS,
    leave: LEAVE_STATUS_COLORS,
    leaveType: LEAVE_TYPE_COLORS,
  };

  const colors = colorMap[type] || {};
  const cls = colors[label] || 'bg-slate-100 text-slate-600';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
