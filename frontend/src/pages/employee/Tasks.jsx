import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import TaskCard from '../../components/tasks/TaskCard';
import TaskForm from '../../components/tasks/TaskForm';
import TaskUpdateForm from '../../components/tasks/TaskUpdateForm';
import TaskTimeline from '../../components/tasks/TaskTimeline';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import { getTasks, createTask, updateTask, deleteTask, addTaskUpdate, getTaskUpdates } from '../../services/taskService';
import { TASK_STATUSES, TASK_PRIORITIES } from '../../utils/constants';
import { Plus, CheckSquare, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmployeeTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showTimelineModal, setShowTimelineModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskUpdates, setTaskUpdates] = useState([]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const res = await getTasks(params);
      setTasks(res.data.data || []);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const handleCreate = async (data) => {
    setActionLoading(true);
    try {
      await createTask(data);
      toast.success('Task created!');
      setShowAddModal(false);
      loadTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setActionLoading(true);
    try {
      await updateTask(selectedTask._id, data);
      toast.success('Task updated!');
      setShowEditModal(false);
      loadTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      loadTasks();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleAddUpdate = async (data) => {
    setActionLoading(true);
    try {
      await addTaskUpdate(selectedTask._id, data);
      toast.success('Progress updated!');
      setShowUpdateModal(false);
      loadTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add update');
    } finally {
      setActionLoading(false);
    }
  };

  const openTimeline = async (task) => {
    setSelectedTask(task);
    try {
      const res = await getTaskUpdates(task._id);
      setTaskUpdates(res.data.data || []);
    } catch { setTaskUpdates([]); }
    setShowTimelineModal(true);
  };

  return (
    <DashboardLayout title="My Tasks">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-slate-500">{tasks.length} total tasks</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Add Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search tasks..."
          className="w-64"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-input w-auto min-w-[140px]"
        >
          <option value="">All Status</option>
          {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="form-input w-auto min-w-[140px]"
        >
          <option value="">All Priority</option>
          {TASK_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        {(statusFilter || priorityFilter || search) && (
          <button
            onClick={() => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); }}
            className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1 px-2"
          >
            <Filter size={13} /> Clear filters
          </button>
        )}
      </div>

      {/* Tasks Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Create your first task to get started"
          icon={CheckSquare}
          action={
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              + Add Task
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={(t) => { setSelectedTask(t); setShowEditModal(true); }}
              onDelete={handleDelete}
              onAddUpdate={(t) => { setSelectedTask(t); setShowUpdateModal(true); }}
              onViewTimeline={openTimeline}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Create New Task" size="md">
        <TaskForm onSubmit={handleCreate} onCancel={() => setShowAddModal(false)} loading={actionLoading} />
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Task" size="md">
        {selectedTask && (
          <TaskForm task={selectedTask} onSubmit={handleUpdate} onCancel={() => setShowEditModal(false)} loading={actionLoading} />
        )}
      </Modal>

      <Modal isOpen={showUpdateModal} onClose={() => setShowUpdateModal(false)} title="Add Progress Update" size="sm">
        {selectedTask && (
          <TaskUpdateForm task={selectedTask} onSubmit={handleAddUpdate} onCancel={() => setShowUpdateModal(false)} loading={actionLoading} />
        )}
      </Modal>

      <Modal isOpen={showTimelineModal} onClose={() => setShowTimelineModal(false)} title="Task Timeline" size="md">
        {selectedTask && <TaskTimeline task={selectedTask} updates={taskUpdates} />}
      </Modal>
    </DashboardLayout>
  );
}
