import { useState } from 'react';
import { MoreVertical, Edit2, Trash2, PlusCircle, Clock, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';
import { formatDate, daysUntil, daysOpen, isOverdue, isDueSoon, truncate } from '../../utils/helpers';

export default function TaskCard({ task, onEdit, onDelete, onAddUpdate, onViewTimeline, isAdmin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const overdue = isOverdue(task.dueDate, task.status);
  const dueSoon = isDueSoon(task.dueDate, task.status);
  const days = daysUntil(task.dueDate);

  return (
    <div className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-all ${
      overdue ? 'border-red-200' : 'border-slate-200'
    }`}>
      <div className="p-4">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 text-sm leading-tight truncate">{task.taskName}</h3>
            {task.category && (
              <span className="text-[11px] text-slate-400 mt-0.5">{task.category}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Badge label={task.priority} type="priority" />
            <div className="relative">
              <button
                onClick={() => setMenuOpen((p) => !p)}
                className="p-1 rounded hover:bg-slate-100 text-slate-400"
              >
                <MoreVertical size={15} />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-20">
                    <button
                      onClick={() => { onAddUpdate(task); setMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <PlusCircle size={13} /> Add Update
                    </button>
                    <button
                      onClick={() => { onViewTimeline(task); setMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <TrendingUp size={13} /> View Timeline
                    </button>
                    <button
                      onClick={() => { onEdit(task); setMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <Edit2 size={13} /> Edit Task
                    </button>
                    <button
                      onClick={() => { onDelete(task._id); setMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 mb-3">
          <Badge label={task.status} type="status" />
          {isAdmin && task.userId && (
            <span className="text-[11px] text-slate-400">{task.userId.name}</span>
          )}
        </div>

        {/* Progress */}
        <ProgressBar progress={task.progress} size="md" showLabel />

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
          <div className="flex items-center gap-1">
            <Clock size={11} />
            <span>{daysOpen(task.createdAt)}d open</span>
          </div>
          {task.dueDate && (
            <span className={
              overdue ? 'text-red-500 font-medium' :
              dueSoon ? 'text-amber-500 font-medium' : ''
            }>
              {overdue ? `${Math.abs(days)}d overdue` :
               days === 0 ? 'Due today' :
               days === 1 ? 'Due tomorrow' :
               `Due in ${days}d`}
            </span>
          )}
        </div>
      </div>

      {/* Description expand */}
      {task.description && (
        <div className="border-t border-slate-100 px-4">
          <button
            onClick={() => setExpanded((p) => !p)}
            className="flex items-center gap-1 py-2 text-[11px] text-slate-400 hover:text-slate-600 w-full"
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {expanded ? 'Hide' : 'Show'} description
          </button>
          {expanded && (
            <p className="text-xs text-slate-600 pb-3 leading-relaxed">{task.description}</p>
          )}
        </div>
      )}
    </div>
  );
}
