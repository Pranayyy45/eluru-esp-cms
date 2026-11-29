import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Construction,
  Eye,
  FileText,
  Megaphone,
  PieChart as PieChartIcon,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ALL_MANDALS,
  ALL_STATUSES,
  COMPLAINT_CATEGORIES,
  DEPARTMENTS,
} from '../data/eluruData';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { summarizeComplaint } from '../utils/aiEngine';

const DONUT_COLORS = [
  '#1D4ED8',
  '#15803D',
  '#0284C7',
  '#D97706',
  '#7C3AED',
  '#DC2626',
  '#0F766E',
  '#475569',
];

export default function AdminDashboardPage() {
  const {
    t,
    user,
    complaints,
    announcements,
    handleUpdateComplaint,
    handleAddAnnouncement,
    handleDeleteAnnouncement,
    handleDemoLogin,
  } = useApp();

  // Table Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Detail Modal State
  const [selectedId, setSelectedId] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [newDept, setNewDept] = useState('');
  const [remarks, setRemarks] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');

  // Announcement Form State
  const [annType, setAnnType] = useState('announcement');
  const [annMandal, setAnnMandal] = useState('District-Wide');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annFeedback, setAnnFeedback] = useState('');

  const isAuthorized = user && (user.role === 'admin' || user.role === 'superadmin');

  const selectedComplaint = useMemo(
    () => complaints.find((c) => c.id === selectedId) || null,
    [complaints, selectedId]
  );

  // KPI Metrics
  const kpis = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter(
      (c) => c.status === 'Submitted' || c.status === 'Under Review'
    ).length;
    const inProgress = complaints.filter(
      (c) => c.status === 'Assigned' || c.status === 'In Progress'
    ).length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    return { total, pending, inProgress, resolved };
  }, [complaints]);

  // Chart Data: Category
  const categoryStats = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...COMPLAINT_CATEGORIES.map(
        (cat) => complaints.filter((c) => c.category === cat.id).length
      )
    );
    return COMPLAINT_CATEGORIES.map((cat) => {
      const count = complaints.filter((c) => c.category === cat.id).length;
      return {
        id: cat.id,
        label: cat.id,
        color: cat.color,
        count,
        pct: Math.round((count / maxCount) * 100),
      };
    });
  }, [complaints]);

  // Chart Data: Mandal Donut
  const mandalStats = useMemo(() => {
    const counts = {};
    complaints.forEach((c) => {
      counts[c.mandal] = (counts[c.mandal] || 0) + 1;
    });
    const total = Math.max(1, complaints.length);
    const entries = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([mandal, count], idx) => ({
        mandal,
        count,
        pct: Math.round((count / total) * 100),
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }));

    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return entries.map((item) => {
      const fraction = item.count / total;
      const strokeLength = fraction * circumference;
      const offset = cumulative;
      cumulative += strokeLength;
      return {
        ...item,
        radius,
        circumference,
        strokeDasharray: `${strokeLength} ${circumference - strokeLength}`,
        strokeDashoffset: -offset,
      };
    });
  }, [complaints]);

  // Filtered Table
  const filteredComplaints = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return complaints.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchCategory = categoryFilter === 'All' || c.category === categoryFilter;
      const matchQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.mandal.toLowerCase().includes(q) ||
        c.citizenName.toLowerCase().includes(q);
      return matchStatus && matchCategory && matchQuery;
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter]);

  if (!isAuthorized) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Admin & Super Admin Access Required
        </h1>
        <p className="text-sm text-slate-600">
          This dashboard is restricted to Role 2 (Department Admin) and Role 3 (District Super
          Admin). Use a 1-click demo login below or visit the Login page.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => handleDemoLogin('admin')}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
          >
            Demo Admin Login (Role 2)
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin('superadmin')}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm cursor-pointer"
          >
            Demo Super Admin Login (Role 3)
          </button>
          <Link
            to="/auth"
            className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm"
          >
            Go to Login Page
          </Link>
        </div>
      </div>
    );
  }

  const openModal = (complaint) => {
    setSelectedId(complaint.id);
    setNewStatus(complaint.status);
    setNewDept(complaint.department);
    setRemarks('');
    setAiSummary('');
    setUpdateSuccess('');
  };

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    handleUpdateComplaint(selectedComplaint.id, {
      status: newStatus,
      department: newDept,
      remarks: remarks || `Updated status to ${newStatus}.`,
    });
    setRemarks('');
    setUpdateSuccess('Status updated, citizen timeline refreshed, and notification sent!');
  };

  const handlePostAnnouncement = (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    handleAddAnnouncement({
      type: annType,
      severity: annType === 'weather' ? 'warning' : 'info',
      titleEn: annTitle,
      bodyEn: annBody,
      mandal: annMandal,
    });
    setAnnTitle('');
    setAnnBody('');
    setAnnFeedback('Demo announcement published to the Home Page banner!');
    setTimeout(() => setAnnFeedback(''), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 to-emerald-800 text-white rounded-2xl p-6 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            {user.role === 'superadmin' ? 'Role 3: District Super Admin' : 'Role 2: Department Admin'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">{t.admin.title}</h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">{t.admin.subtitle}</p>
        </div>
        <div className="text-left sm:text-right text-xs text-blue-100">
          <p className="font-bold text-white text-sm">{user.name}</p>
          <p>{user.department || 'Eluru Collectorate'}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>{t.admin.kpiTotal}</span>
            <FileText className="w-5 h-5 text-blue-700" />
          </div>
          <p className="text-3xl font-extrabold text-blue-900 mt-2">{kpis.total}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>{t.admin.kpiPending}</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">{kpis.pending}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>{t.admin.kpiInProgress}</span>
            <Construction className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold text-indigo-700 mt-2">{kpis.inProgress}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>{t.admin.kpiResolved}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-700 mt-2">{kpis.resolved}</p>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-700" />
              <span>{t.admin.chartCategory}</span>
            </h2>
            <span className="text-xs text-slate-400">Live localStorage analytics</span>
          </div>

          <div className="space-y-3 pt-1">
            {categoryStats.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700">{item.label}</span>
                  <span className="text-slate-900 font-bold">{item.count}</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.count === 0 ? 0 : Math.max(6, item.pct)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mandal Donut / Pie Chart */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-emerald-600" />
              <span>{t.admin.chartMandal}</span>
            </h2>
            <span className="text-xs text-slate-400">{complaints.length} total</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
            <svg viewBox="0 0 140 140" className="w-40 h-40 shrink-0 -rotate-90">
              <circle
                cx="70"
                cy="70"
                r="54"
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="22"
              />
              {mandalStats.map((seg) => (
                <circle
                  key={seg.mandal}
                  cx="70"
                  cy="70"
                  r={seg.radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="22"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                />
              ))}
            </svg>

            <div className="flex-1 w-full space-y-2">
              {mandalStats.map((seg) => (
                <div key={seg.mandal} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="font-medium text-slate-700">{seg.mandal}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {seg.count} ({seg.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="font-extrabold text-slate-900 text-lg">{t.admin.manageTitle}</h2>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.admin.searchPlaceholder}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
            >
              <option value="All">{t.admin.allStatuses}</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t.statuses[s] || s}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
            >
              <option value="All">{t.admin.allCategories}</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Citizen & Mandal</th>
                <th className="py-3.5 px-4">Category & Subject</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredComplaints.map((c) => (
                <tr key={c.id} className="hover:bg-blue-50/30 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-900 whitespace-nowrap">
                    {c.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{c.citizenName}</p>
                    <p className="text-xs text-slate-500">
                      {c.mandal} • {c.mobile}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <span className="text-[11px] font-bold text-emerald-700 uppercase">
                      {c.category}
                    </span>
                    <p className="font-medium text-slate-800 truncate">{c.subject}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <PriorityBadge priority={c.priority} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openModal(c)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.admin.inspectAct}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredComplaints.length === 0 && (
            <p className="p-8 text-center text-sm text-slate-500">
              No complaints match your filter criteria.
            </p>
          )}
        </div>
      </div>

      {/* Announcements Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-blue-700" />
            <span>{t.admin.announcementsTitle}</span>
          </h2>

          {annFeedback && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              {annFeedback}
            </div>
          )}

          <form onSubmit={handlePostAnnouncement} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Alert Type</label>
                <select
                  value={annType}
                  onChange={(e) => setAnnType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="announcement">Public Announcement</option>
                  <option value="weather">Weather / Disaster Alert</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Target Area</label>
                <select
                  value={annMandal}
                  onChange={(e) => setAnnMandal(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="District-Wide">District-Wide</option>
                  {ALL_MANDALS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Headline *</label>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="e.g. Drinking water maintenance in Eluru Ward 10-15"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Details *</label>
              <textarea
                rows={3}
                required
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Write public notice details..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.admin.publishAlert}</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-900">
            {t.admin.activeAlerts} ({announcements.length})
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase text-blue-700">
                    {ann.type} • {ann.mandal}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5">{ann.titleEn}</h4>
                  <p className="text-xs text-slate-600 mt-1">{ann.bodyEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAnnouncement(ann.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  title="Delete announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Complaint Detail & Action Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-extrabold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-lg text-sm">
                  {selectedComplaint.id}
                </span>
                <StatusBadge status={selectedComplaint.status} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {selectedComplaint.subject}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedComplaint.citizenName} ({selectedComplaint.mobile}) •{' '}
                  {selectedComplaint.village}, {selectedComplaint.mandal} Mandal
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                {selectedComplaint.description}
              </div>

              {/* AI Feature 3: 1-Sentence Summarizer */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setAiSummary(summarizeComplaint(selectedComplaint))}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-700 to-emerald-600 hover:from-blue-800 hover:to-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.admin.aiSummarizeBtn}</span>
                </button>

                {aiSummary && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-emerald-950 font-medium leading-relaxed">
                    {aiSummary}
                  </div>
                )}
              </div>

              {selectedComplaint.imageData && (
                <img
                  src={selectedComplaint.imageData}
                  alt="Evidence"
                  className="max-h-48 rounded-xl border border-slate-200 object-contain"
                />
              )}

              {/* Update Status Form */}
              <form
                onSubmit={handleSaveUpdate}
                className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-4"
              >
                <h4 className="font-bold text-sm text-blue-950">Update Status & Department</h4>

                {updateSuccess && (
                  <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-bold">
                    {updateSuccess}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      New Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Assigned Department
                    </label>
                    <select
                      value={newDept}
                      onChange={(e) => setNewDept(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Officer Remarks / Resolution Note (Shown on Citizen Timeline)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. Junior Engineer inspected site; repair crew scheduled for tomorrow morning."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition cursor-pointer"
                >
                  {t.admin.updateStatusBtn}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
