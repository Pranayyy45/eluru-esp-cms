import React, { useMemo, useState } from 'react';
import { AlertCircle, Building2, Clock, Mail, MapPin, Phone, Search, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DIRECTORY_DEPARTMENTS, OFFICE_DIRECTORY } from '../data/eluruData';

export default function DirectoryPage() {
  const { language, t } = useApp();
  const [search, setSearch] = useState('');
  const [selectedMandal, setSelectedMandal] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All');

  const directoryMandals = useMemo(
    () => Array.from(new Set(OFFICE_DIRECTORY.map((o) => o.mandal))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return OFFICE_DIRECTORY.filter((office) => {
      const matchMandal = selectedMandal === 'All' || office.mandal === selectedMandal;
      const matchDept = selectedDept === 'All' || office.department === selectedDept;
      const matchQuery =
        !q ||
        office.nameEn.toLowerCase().includes(q) ||
        office.nameTe.toLowerCase().includes(q) ||
        office.address.toLowerCase().includes(q) ||
        office.officerTitle.toLowerCase().includes(q) ||
        office.department.toLowerCase().includes(q);
      return matchMandal && matchDept && matchQuery;
    });
  }, [search, selectedMandal, selectedDept]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.directory.title}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{t.directory.subtitle}</p>
      </div>

      {/* Explicit Demo Notice */}
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
        <p className="text-xs sm:text-sm font-semibold text-amber-900">
          {t.directory.disclaimerBanner}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.directory.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedMandal}
            onChange={(e) => setSelectedMandal(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">{t.directory.allMandals}</option>
            {directoryMandals.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">{t.directory.allDepartments}</option>
            {DIRECTORY_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Office Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((office) => (
          <div
            key={office.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-bold">
                  {office.department}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-semibold">
                  {office.mandal} Mandal
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-base leading-snug">
                {language === 'te' ? office.nameTe : office.nameEn}
              </h3>

              <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                <p className="flex items-start gap-2">
                  <UserCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>{office.officerTitle}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{office.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-mono font-semibold">{office.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{office.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{office.timings}</span>
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900">
                <Building2 className="w-3.5 h-3.5" />
                Sample / Unverified Directory Entry for Academic Demo
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No matching offices found for the selected filters.
        </div>
      )}
    </div>
  );
}
