import { useState } from 'react';
import { Eye, Edit2, UserX, ChevronUp, ChevronDown } from 'lucide-react';
import { getInitials, getAvatarBg, formatDate } from '../../utils/helpers';
import SearchBar from '../common/SearchBar';

export default function EmployeeTable({ employees = [], onView, onEdit, onDeactivate, loading }) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = employees
    .filter((e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      (e.department || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const aVal = (a[sortField] || '').toString().toLowerCase();
      const bVal = (b[sortField] || '').toString().toLowerCase();
      return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const sort = (field) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }) =>
    sortField === field ? (
      sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
    ) : null;

  return (
    <div>
      <div className="mb-4">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search employees..." className="max-w-xs" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full data-table">
          <thead>
            <tr>
              <th><button className="flex items-center gap-1" onClick={() => sort('name')}>Name <SortIcon field="name" /></button></th>
              <th className="hidden md:table-cell"><button className="flex items-center gap-1" onClick={() => sort('department')}>Department <SortIcon field="department" /></button></th>
              <th className="hidden lg:table-cell">Email</th>
              <th>Role</th>
              <th>Status</th>
              <th className="hidden xl:table-cell">Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <td key={j}><div className="h-4 bg-slate-100 animate-pulse rounded w-full" /></td>
                  ))}
                </tr>
              ))
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">No employees found</td>
              </tr>
            ) : (
              paginated.map((emp) => (
                <tr key={emp._id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full ${getAvatarBg(emp.name)} flex items-center justify-center shrink-0`}>
                        <span className="text-white text-xs font-semibold">{getInitials(emp.name)}</span>
                      </div>
                      <span className="font-medium text-slate-900">{emp.name}</span>
                    </div>
                  </td>
                  <td className="hidden md:table-cell">{emp.department || '—'}</td>
                  <td className="hidden lg:table-cell text-slate-500">{emp.email}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      emp.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {emp.role === 'superadmin' ? 'Admin' : 'Employee'}
                    </span>
                  </td>
                  <td>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      emp.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${emp.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                      {emp.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="hidden xl:table-cell text-slate-500">{formatDate(emp.createdAt)}</td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => onView(emp._id)} className="p-1.5 rounded hover:bg-blue-50 text-blue-500 hover:text-blue-700" title="View">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => onEdit(emp)} className="p-1.5 rounded hover:bg-amber-50 text-amber-500 hover:text-amber-700" title="Edit">
                        <Edit2 size={14} />
                      </button>
                      {emp.isActive && (
                        <button onClick={() => onDeactivate(emp._id)} className="p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600" title="Deactivate">
                          <UserX size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-slate-500">
          <span>Showing {((page - 1) * perPage) + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length}</span>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium ${
                  p === page ? 'bg-primary-600 text-white' : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
