import { useForm, useWatch } from 'react-hook-form';
import { LEAVE_TYPES } from '../../utils/constants';
import { differenceInDays } from 'date-fns';
import { format } from 'date-fns';

export default function LeaveForm({ leave, onSubmit, onCancel, loading }) {
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    defaultValues: leave
      ? {
          leaveType: leave.leaveType,
          startDate: format(new Date(leave.startDate), 'yyyy-MM-dd'),
          endDate: format(new Date(leave.endDate), 'yyyy-MM-dd'),
          reason: leave.reason,
        }
      : { leaveType: 'Casual Leave' },
  });

  const startDate = useWatch({ control, name: 'startDate' });
  const endDate = useWatch({ control, name: 'endDate' });

  const numDays = startDate && endDate
    ? Math.max(1, differenceInDays(new Date(endDate), new Date(startDate)) + 1)
    : 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="form-label">Leave Type *</label>
        <select {...register('leaveType', { required: true })} className="form-input">
          {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Start Date *</label>
          <input
            type="date"
            {...register('startDate', { required: 'Start date is required' })}
            className="form-input"
          />
          {errors.startDate && <p className="form-error">{errors.startDate.message}</p>}
        </div>
        <div>
          <label className="form-label">End Date *</label>
          <input
            type="date"
            {...register('endDate', { required: 'End date is required' })}
            className="form-input"
          />
          {errors.endDate && <p className="form-error">{errors.endDate.message}</p>}
        </div>
      </div>

      {numDays > 0 && (
        <div className="bg-primary-50 border border-primary-100 rounded-lg px-4 py-2.5 text-sm text-primary-700">
          Duration: <strong>{numDays} day{numDays > 1 ? 's' : ''}</strong>
        </div>
      )}

      <div>
        <label className="form-label">Reason *</label>
        <textarea
          {...register('reason', { required: 'Please provide a reason' })}
          rows={4}
          className="form-input resize-none"
          placeholder="Please provide a reason for your leave..."
        />
        {errors.reason && <p className="form-error">{errors.reason.message}</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60"
        >
          {loading ? 'Submitting...' : leave ? 'Update Application' : 'Apply for Leave'}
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
