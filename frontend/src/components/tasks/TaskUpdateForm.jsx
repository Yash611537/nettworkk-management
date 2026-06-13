import { useForm } from 'react-hook-form';
import { format } from 'date-fns';

export default function TaskUpdateForm({ task, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      progress: task?.progress || 0,
      notes: '',
      updateDate: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const progress = watch('progress', task?.progress || 0);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="bg-slate-50 rounded-lg p-3 mb-2">
        <p className="text-xs text-slate-500">Task</p>
        <p className="text-sm font-semibold text-slate-900 mt-0.5">{task?.taskName}</p>
        <p className="text-xs text-slate-400 mt-0.5">Current progress: {task?.progress}%</p>
      </div>

      <div>
        <label className="form-label">New Progress: {progress}%</label>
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
        <input
          type="number"
          min="0"
          max="100"
          {...register('progress', { valueAsNumber: true, min: 0, max: 100 })}
          className="form-input mt-2 w-24 text-center"
        />
      </div>

      <div>
        <label className="form-label">Update Date</label>
        <input type="date" {...register('updateDate')} className="form-input" />
      </div>

      <div>
        <label className="form-label">Update Notes *</label>
        <textarea
          {...register('notes', { required: 'Please add update notes' })}
          rows={4}
          className="form-input resize-none"
          placeholder="What did you accomplish today? e.g. Completed initial draft, reviewed with team..."
        />
        {errors.notes && <p className="form-error">{errors.notes.message}</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60"
        >
          {loading ? 'Saving...' : 'Save Update'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg text-sm font-medium"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
