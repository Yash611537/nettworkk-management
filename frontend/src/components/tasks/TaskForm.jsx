import { useForm } from 'react-hook-form';
import { TASK_STATUSES, TASK_PRIORITIES } from '../../utils/constants';
import { format } from 'date-fns';

export default function TaskForm({ task, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: task
      ? {
          taskName: task.taskName,
          description: task.description,
          priority: task.priority,
          category: task.category,
          status: task.status,
          progress: task.progress,
          startDate: task.startDate ? format(new Date(task.startDate), 'yyyy-MM-dd') : '',
          dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
        }
      : { priority: 'Medium', status: 'Not Started', progress: 0 },
  });

  const progress = watch('progress', 0);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="form-label">Task Name *</label>
        <input
          {...register('taskName', { required: 'Task name is required' })}
          className="form-input"
          placeholder="e.g. Create Instagram Content Calendar"
        />
        {errors.taskName && <p className="form-error">{errors.taskName.message}</p>}
      </div>

      <div>
        <label className="form-label">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          className="form-input resize-none"
          placeholder="Task description..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Priority *</label>
          <select {...register('priority')} className="form-input">
            {TASK_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Status</label>
          <select {...register('status')} className="form-input">
            {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="form-label">Category</label>
        <input
          {...register('category')}
          className="form-input"
          placeholder="e.g. Social Media, Development, Design"
        />
      </div>

      <div>
        <label className="form-label">Progress: {progress}%</label>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          {...register('progress', { valueAsNumber: true })}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Start Date</label>
          <input type="date" {...register('startDate')} className="form-input" />
        </div>
        <div>
          <label className="form-label">Due Date</label>
          <input type="date" {...register('dueDate')} className="form-input" />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60 transition-colors"
        >
          {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
