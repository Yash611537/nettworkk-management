import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Modal from '../../components/common/Modal';
import TaskForm from '../../components/tasks/TaskForm';
import TaskUpdateForm from '../../components/tasks/TaskUpdateForm';
import TaskTimeline from '../../components/tasks/TaskTimeline';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import SearchBar from '../../components/common/SearchBar';
import { getTasks, updateTask, deleteTask, addTaskUpdate, getTaskUpdates } from '../../services/taskService';
import { getAllUsers } from '../../services/userService';
import { exportReport } from '../../services/reportService';
import { downloadBlob, formatDate, isOverdue } from '../../utils/helpers';
import { TASK_STATUSES, TASK_PRIORITIES } from '../../utils/constants';
import { Edit2, Trash2, TrendingUp, PlusCircle, Download, CheckSquare, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminTasks() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskUpdates, setTaskUpdates] = useState([]);
  const [modal, setModal] = useState(null); // 'edit' | 'update' | 'timeline'

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (employeeFilter) params.userId = employeeFilter;
      const res = await getTasks(params);
      setTasks(res.data.data || []);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  }, [search, statusFilter, priorityFilter, employeeFilter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    getAllUsers({ role: 'employee' }).then((res) => setEmployees(res.data.data || [])).catch(() => {});
  }, []);

  const handleUpdate = async (data) => {
    setActionLoading(true);
    try {
      await updateTask(selectedTask._id, data);
      toast.success('Task updated!');
      setModal(null);
      load();
    } catch { toast.error('Failed to update task'); }
    finally { setActionLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  const handleAddUpdate = async (data) => {
    setActionLoading(true);
    try {
      await addTaskUpdate(selectedTask._id, data);
      toast.success('Progress updated!');
      setModal(null);
      load();
    } catch { toast.error('Failed to add update'); }
    finally { setActionLoading(false); }
  };

  const openTimeline = async (task) => {
    setSelectedTask(task);
    try { const res = await getTaskUpdates(task._id); setTaskUpdates(res.data.data || []); } catch { setTaskUpdates([]); }
    setModal('timeline');
  };

  const handleExport = async (format) => {
    try {
      const params = { type: 'tasks', format };
      if (employeeFilter) params.userId = employeeFilter;
      const res = await exportReport(params);
      downloadBlob(res.data, `tasks_report.${format}`);
      toast.success('Export downloaded!');
    } catch { toast.error('Export failed'); }
  };

  return (
    <DashboardLayout title="All Tasks">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-slate-500">{tasks.length} tasks found</p>
        <div className="flex gap-2">
          <button onClick={() => handleExport('xlsx')} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">
            <Download size={13} /> Excel
          </button>
          <button onClick={() => handleExport('pdf')} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">
            <Download size={13} /> PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." className="w-56" />
        <select value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)} className="form-input w-auto min-w-[160px]">
          <option value="">All Employees</option>
          {employees.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input w-auto min-w-[130px]">
          <option value="">All Status</option>
          {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="form-input w-auto min-w-[130px]">
          <option value="">All Priority</option>
          {TASK_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        {(search || statusFilter || priorityFilter || employeeFilter) && (
          <button onClick={() => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); setEmployeeFilter(''); }} className="text-xs text-slate-500 flex items-center gap-1 px-2 hover:text-slate-700">
            <Filter size={12} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? <div className="p-8"><LoadingSpinner /></div> : tasks.length === 0 ? (
          <EmptyState title="No tasks found" icon={CheckSquare} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Employee</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className="w-36">Progress</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <tr key={task._id}>
                      <td>
                        <div>
                          <p className="font-medium text-slate-900 text-sm truncate max-w-[200px]">{task.taskName}</p>
                          {task.category && <p className="text-[11px] text-slate-400">{task.category}</p>}
                        </div>
                      </td>
                      <td>
                        {task.userId && (
                          <div>
                            <p className="text-sm text-slate-700">{task.userId.name}</p>
                            <p className="text-[11px] text-slate-400">{task.userId.department}</p>
                          </div>
                        )}
                      </td>
                      <td><Badge label={task.priority} type="priority" /></td>
                      <td><Badge label={task.status} type="status" /></td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex-1"><ProgressBar progress={task.progress} size="sm" showLabel={false} /></div>
                          <span className="text-xs text-slate-500 w-8">{task.progress}%</span>
                        </div>
                      </td>
                      <td>
                        {task.dueDate ? (
                          <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-slate-500'}`}>
                            {overdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setSelectedTask(task); setModal('update'); }} className="p-1.5 rounded hover:bg-blue-50 text-blue-500" title="Add Update"><PlusCircle size={13} /></button>
                          <button onClick={() => openTimeline(task)} className="p-1.5 rounded hover:bg-purple-50 text-purple-500" title="Timeline"><TrendingUp size={13} /></button>
                          <button onClick={() => { setSelectedTask(task); setModal('edit'); }} className="p-1.5 rounded hover:bg-amber-50 text-amber-500" title="Edit"><Edit2 size={13} /></button>
                          <button onClick={() => handleDelete(task._id)} className="p-1.5 rounded hover:bg-red-50 text-red-400" title="Delete"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modal === 'edit'} onClose={() => setModal(null)} title="Edit Task" size="md">
        {selectedTask && <TaskForm task={selectedTask} onSubmit={handleUpdate} onCancel={() => setModal(null)} loading={actionLoading} />}
      </Modal>
      <Modal isOpen={modal === 'update'} onClose={() => setModal(null)} title="Add Progress Update" size="sm">
        {selectedTask && <TaskUpdateForm task={selectedTask} onSubmit={handleAddUpdate} onCancel={() => setModal(null)} loading={actionLoading} />}
      </Modal>
      <Modal isOpen={modal === 'timeline'} onClose={() => setModal(null)} title="Task Timeline" size="md">
        {selectedTask && <TaskTimeline task={selectedTask} updates={taskUpdates} />}
      </Modal>
    </DashboardLayout>
  );
}
