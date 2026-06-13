export const TASK_STATUSES = ['Not Started', 'In Progress', 'Completed', 'On Hold'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Emergency Leave', 'Work From Home'];
export const LEAVE_STATUSES = ['Pending', 'Approved', 'Rejected'];
export const DEPARTMENTS = [
  'Management', 'Marketing', 'Development', 'Design',
  'HR', 'Finance', 'Operations', 'Sales',
];

export const STATUS_COLORS = {
  'Not Started': 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'Completed': 'bg-green-100 text-green-700',
  'On Hold': 'bg-amber-100 text-amber-700',
};

export const STATUS_DOT = {
  'Not Started': 'bg-slate-400',
  'In Progress': 'bg-blue-500',
  'Completed': 'bg-green-500',
  'On Hold': 'bg-amber-500',
};

export const PRIORITY_COLORS = {
  'Low': 'bg-green-100 text-green-700',
  'Medium': 'bg-amber-100 text-amber-700',
  'High': 'bg-red-100 text-red-700',
};

export const LEAVE_STATUS_COLORS = {
  'Pending': 'bg-amber-100 text-amber-700',
  'Approved': 'bg-green-100 text-green-700',
  'Rejected': 'bg-red-100 text-red-700',
};

export const LEAVE_TYPE_COLORS = {
  'Sick Leave': 'bg-red-50 text-red-600',
  'Casual Leave': 'bg-blue-50 text-blue-600',
  'Emergency Leave': 'bg-orange-50 text-orange-600',
  'Work From Home': 'bg-purple-50 text-purple-600',
};

export const CHART_COLORS = {
  'Not Started': '#94a3b8',
  'In Progress': '#3b82f6',
  'Completed': '#22c55e',
  'On Hold': '#f59e0b',
  primary: '#6366f1',
};
