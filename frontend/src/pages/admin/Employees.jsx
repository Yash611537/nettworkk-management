import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import EmployeeTable from '../../components/admin/EmployeeTable';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getAllUsers, createUser, updateUser, deleteUser } from '../../services/userService';
import { DEPARTMENTS } from '../../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Users } from 'lucide-react';
import toast from 'react-hot-toast';

function EmployeeFormModal({ employee, onSubmit, onClose, loading }) {
  const isEdit = !!employee;
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: employee ? {
      name: employee.name,
      email: employee.email,
      department: employee.department,
      phone: employee.phone,
      role: employee.role,
    } : { role: 'employee' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="form-label">Full Name *</label>
          <input {...register('name', { required: 'Name required' })} className="form-input" />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div className="col-span-2">
          <label className="form-label">Email *</label>
          <input type="email" {...register('email', { required: 'Email required' })} className="form-input" />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
        {!isEdit && (
          <div className="col-span-2">
            <label className="form-label">Password *</label>
            <input type="password" {...register('password', { required: !isEdit && 'Password required' })} className="form-input" placeholder="Min 6 characters" />
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>
        )}
        <div>
          <label className="form-label">Department</label>
          <select {...register('department')} className="form-input">
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Role</label>
          <select {...register('role')} className="form-input">
            <option value="employee">Employee</option>
            <option value="superadmin">Super Admin</option>
          </select>
        </div>
        <div className="col-span-2">
          <label className="form-label">Phone</label>
          <input {...register('phone')} className="form-input" placeholder="+91-XXXXXXXXXX" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60">
          {loading ? 'Saving...' : isEdit ? 'Update Employee' : 'Create Employee'}
        </button>
        <button type="button" onClick={onClose} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-lg text-sm font-medium">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminEmployees() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllUsers();
      setEmployees(res.data.data || []);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data) => {
    setActionLoading(true);
    try {
      await createUser(data);
      toast.success('Employee created!');
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create employee');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setActionLoading(true);
    try {
      await updateUser(editEmployee._id, data);
      toast.success('Employee updated!');
      setEditEmployee(null);
      load();
    } catch {
      toast.error('Failed to update employee');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this employee?')) return;
    try {
      await deleteUser(id);
      toast.success('Employee deactivated');
      load();
    } catch {
      toast.error('Failed to deactivate');
    }
  };

  const activeCount = employees.filter((e) => e.isActive && e.role === 'employee').length;
  const depts = [...new Set(employees.map((e) => e.department).filter(Boolean))].length;

  return (
    <DashboardLayout title="Employees">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4 text-sm text-slate-500">
          <span>{employees.filter(e => e.role === 'employee').length} total</span>
          <span className="text-green-600 font-medium">{activeCount} active</span>
          <span>{depts} departments</span>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus size={16} /> Add Employee
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <EmployeeTable
          employees={employees}
          loading={loading}
          onView={(id) => navigate(`/admin/employees/${id}`)}
          onEdit={(emp) => setEditEmployee(emp)}
          onDeactivate={handleDeactivate}
        />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Employee" size="md">
        <EmployeeFormModal onSubmit={handleCreate} onClose={() => setShowModal(false)} loading={actionLoading} />
      </Modal>

      <Modal isOpen={!!editEmployee} onClose={() => setEditEmployee(null)} title="Edit Employee" size="md">
        {editEmployee && (
          <EmployeeFormModal employee={editEmployee} onSubmit={handleUpdate} onClose={() => setEditEmployee(null)} loading={actionLoading} />
        )}
      </Modal>
    </DashboardLayout>
  );
}
