import { formatDate } from '../../utils/helpers';
import { getProgressColor } from '../../utils/helpers';
import ProgressBar from '../common/ProgressBar';

export default function TaskTimeline({ task, updates = [] }) {
  const allEvents = [
    { date: task.createdAt, progress: 0, notes: 'Task created', isCreation: true },
    ...updates.map((u) => ({ date: u.updateDate || u.createdAt, progress: u.progress, notes: u.notes })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div>
      <div className="bg-slate-50 rounded-lg p-4 mb-4">
        <h4 className="font-semibold text-slate-900 text-sm mb-1">{task.taskName}</h4>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>Created: {formatDate(task.createdAt)}</span>
          {task.dueDate && <span>Due: {formatDate(task.dueDate)}</span>}
          {task.completedAt && <span className="text-green-600">Completed: {formatDate(task.completedAt)}</span>}
        </div>
        <div className="mt-3">
          <ProgressBar progress={task.progress} size="md" showLabel />
        </div>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />

        <div className="space-y-4">
          {allEvents.map((event, idx) => (
            <div key={idx} className="flex gap-4 relative pl-10">
              {/* Dot */}
              <div className={`absolute left-2.5 top-1 w-3 h-3 rounded-full border-2 border-white ${
                event.isCreation ? 'bg-slate-400' :
                event.progress === 100 ? 'bg-green-500' :
                event.progress >= 70 ? 'bg-blue-500' :
                event.progress >= 40 ? 'bg-amber-500' : 'bg-red-400'
              }`} />

              <div className="flex-1 bg-white border border-slate-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">{formatDate(event.date)}</span>
                  {!event.isCreation && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      event.progress >= 100 ? 'bg-green-100 text-green-700' :
                      event.progress >= 70 ? 'bg-blue-100 text-blue-700' :
                      event.progress >= 40 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'
                    }`}>
                      {event.progress}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{event.notes}</p>
                {!event.isCreation && idx > 0 && allEvents[idx - 1] && !allEvents[idx - 1].isCreation && (
                  <p className="text-[10px] text-slate-400 mt-1">
                    +{event.progress - allEvents[idx - 1].progress}% from previous update
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
