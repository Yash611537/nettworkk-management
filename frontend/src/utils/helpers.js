import { format, formatDistanceToNow, differenceInDays, isAfter, isBefore } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  try { return format(new Date(date), 'MMM dd, yyyy'); } catch { return '—'; }
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  try { return format(new Date(date), 'MMM dd, yyyy HH:mm'); } catch { return '—'; }
};

export const timeAgo = (date) => {
  if (!date) return '—';
  try { return formatDistanceToNow(new Date(date), { addSuffix: true }); } catch { return '—'; }
};

export const daysUntil = (date) => {
  if (!date) return null;
  return differenceInDays(new Date(date), new Date());
};

export const daysOpen = (createdAt) => {
  if (!createdAt) return 0;
  return Math.max(0, differenceInDays(new Date(), new Date(createdAt)));
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'Completed') return false;
  return isBefore(new Date(dueDate), new Date());
};

export const isDueSoon = (dueDate, status) => {
  if (!dueDate || status === 'Completed') return false;
  const days = daysUntil(dueDate);
  return days !== null && days >= 0 && days <= 3;
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

export const truncate = (str, len = 60) => {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
};

export const getProgressColor = (progress) => {
  if (progress >= 100) return 'bg-green-500';
  if (progress >= 70) return 'bg-blue-500';
  if (progress >= 40) return 'bg-amber-500';
  return 'bg-red-400';
};

export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

export const getAvatarBg = (name) => {
  const colors = [
    'bg-violet-500', 'bg-blue-500', 'bg-green-500', 'bg-amber-500',
    'bg-red-500', 'bg-pink-500', 'bg-indigo-500', 'bg-cyan-500',
  ];
  if (!name) return colors[0];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
};
