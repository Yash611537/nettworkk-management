import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ProgressBar from '../../components/common/ProgressBar';
import Badge from '../../components/common/Badge';
import { getDailyReport, getWeeklyReport, getMonthlyReport, exportReport } from '../../services/reportService';
import { getAllUsers } from '../../services/userService';
import { downloadBlob, formatDate } from '../../utils/helpers';
import { Download, FileText, BarChart3, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminReports() {
  const [activeTab, setActiveTab] = useState('daily');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  // Daily
  const [dailyDate, setDailyDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  // Weekly
  const [weekStart, setWeekStart] = useState(format(new Date(Date.now() - 7 * 86400000), 'yyyy-MM-dd'));
  const [weekEnd, setWeekEnd] = useState(format(new Date(), 'yyyy-MM-dd'));
  // Monthly
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  // Export
  const [exportType, setExportType] = useState('tasks');
  const [exportFormat, setExportFormat] = useState('xlsx');
  const [exportEmployee, setExportEmployee] = useState('');
  const [exportStart, setExportStart] = useState('');
  const [exportEnd, setExportEnd] = useState('');

  const generateReport = async () => {
    setLoading(true);
    setReportData(null);
    try {
      let res;
      if (activeTab === 'daily') res = await getDailyReport({ date: dailyDate });
      else if (activeTab === 'weekly') res = await getWeeklyReport({ startDate: weekStart, endDate: weekEnd });
      else res = await getMonthlyReport({ month, year });
      setReportData(res.data.data);
    } catch { toast.error('Failed to generate report'); }
    finally { setLoading(false); }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const params = { type: exportType, format: exportFormat };
      if (exportEmployee) params.userId = exportEmployee;
      if (exportStart) params.startDate = exportStart;
      if (exportEnd) params.endDate = exportEnd;
      const res = await exportReport(params);
      downloadBlob(res.data, `${exportType}_report.${exportFormat}`);
      toast.success('Report exported!');
    } catch { toast.error('Export failed'); }
    finally { setExportLoading(false); }
  };

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  return (
    <DashboardLayout title="Reports">
      {/* Report Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-6">
        <div className="flex border-b border-slate-200 px-6">
          {['daily', 'weekly', 'monthly'].map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setReportData(null); }}
              className={`py-4 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)} Report
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Date Pickers */}
          <div className="flex flex-wrap gap-3 mb-4">
            {activeTab === 'daily' && (
              <div>
                <label className="form-label">Date</label>
                <input type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} className="form-input" />
              </div>
            )}
            {activeTab === 'weekly' && (
              <>
                <div>
                  <label className="form-label">Start Date</label>
                  <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="form-input" />
                </div>
                <div>
                  <label className="form-label">End Date</label>
                  <input type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)} className="form-input" />
                </div>
              </>
            )}
            {activeTab === 'monthly' && (
              <>
                <div>
                  <label className="form-label">Month</label>
                  <select value={month} onChange={(e) => setMonth(e.target.value)} className="form-input">
                    {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Year</label>
                  <select value={year} onChange={(e) => setYear(e.target.value)} className="form-input">
                    {[2023, 2024, 2025, 2026].map((y) => <option key={y}>{y}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="flex items-end">
              <button
                onClick={generateReport}
                disabled={loading}
                className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60"
              >
                {loading ? <Loader2 size={15} className="animate-spin" /> : <BarChart3 size={15} />}
                Generate Report
              </button>
            </div>
          </div>

          {/* Report Results */}
          {loading && <LoadingSpinner />}
          {reportData && !loading && (
            <div className="mt-4 fade-in">
              {activeTab === 'daily' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-blue-700">{reportData.tasksCreated?.length || 0}</p>
                    <p className="text-xs text-blue-600 mt-1">Tasks Created</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-green-700">{reportData.updatesAdded?.length || 0}</p>
                    <p className="text-xs text-green-600 mt-1">Updates Added</p>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-amber-700">{reportData.leavesApplied?.length || 0}</p>
                    <p className="text-xs text-amber-600 mt-1">Leaves Applied</p>
                  </div>
                  {reportData.tasksCreated?.length > 0 && (
                    <div className="col-span-3">
                      <h4 className="text-sm font-semibold text-slate-900 mb-2">Tasks Created</h4>
                      <div className="space-y-2">
                        {reportData.tasksCreated.map((t) => (
                          <div key={t._id} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg text-sm">
                            <span className="font-medium">{t.taskName}</span>
                            <Badge label={t.priority} type="priority" />
                            <span className="text-slate-400 text-xs ml-auto">{t.userId?.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'weekly' && (
                <div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-blue-700">{reportData.tasksCreated}</p>
                      <p className="text-xs text-blue-600 mt-1">Tasks Created</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-green-700">{reportData.tasksCompleted}</p>
                      <p className="text-xs text-green-600 mt-1">Tasks Completed</p>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-amber-700">{reportData.leavesApplied}</p>
                      <p className="text-xs text-amber-600 mt-1">Leave Applications</p>
                    </div>
                  </div>
                  {reportData.tasksByEmployee?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 mb-2">Employee Activity</h4>
                      <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full data-table">
                          <thead><tr><th>Employee</th><th>Dept</th><th>Tasks Created</th><th>Completed</th></tr></thead>
                          <tbody>
                            {reportData.tasksByEmployee.map((e) => (
                              <tr key={e._id}>
                                <td className="font-medium">{e.user?.name}</td>
                                <td>{e.user?.department}</td>
                                <td>{e.total}</td>
                                <td className="text-green-600 font-semibold">{e.completed}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'monthly' && (
                <div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {(reportData.taskStats || []).map((s) => (
                      <div key={s._id} className="bg-slate-50 rounded-lg p-3 text-center">
                        <p className="text-xl font-bold text-slate-900">{s.count}</p>
                        <p className="text-xs text-slate-500">{s._id}</p>
                      </div>
                    ))}
                  </div>
                  {reportData.employeeStats?.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full data-table">
                        <thead><tr><th>Employee</th><th>Department</th><th>Leaves</th></tr></thead>
                        <tbody>
                          {reportData.employeeStats.slice(0, 10).map((e) => (
                            <tr key={e._id}>
                              <td className="font-medium">{e.name}</td>
                              <td>{e.department}</td>
                              <td>{e.leavesCount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-5">
          <Download size={18} className="text-primary-600" />
          <h3 className="text-base font-semibold text-slate-900">Export Reports</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div>
            <label className="form-label">Export Type</label>
            <select value={exportType} onChange={(e) => setExportType(e.target.value)} className="form-input">
              <option value="tasks">Tasks</option>
              <option value="leaves">Leaves</option>
              <option value="employees">Employees</option>
            </select>
          </div>
          <div>
            <label className="form-label">Format</label>
            <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)} className="form-input">
              <option value="xlsx">Excel (.xlsx)</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
          <div>
            <label className="form-label">Start Date</label>
            <input type="date" value={exportStart} onChange={(e) => setExportStart(e.target.value)} className="form-input" />
          </div>
          <div>
            <label className="form-label">End Date</label>
            <input type="date" value={exportEnd} onChange={(e) => setExportEnd(e.target.value)} className="form-input" />
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={exportLoading}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium disabled:opacity-60"
        >
          {exportLoading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
          {exportLoading ? 'Exporting...' : `Export ${exportType} as ${exportFormat.toUpperCase()}`}
        </button>
      </div>
    </DashboardLayout>
  );
}
