import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  SearchCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STATUS_FLOW } from '../data/eluruData';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

export default function TrackComplaintPage() {
  const { t, complaints } = useApp();
  const [searchParams] = useSearchParams();

  const [complaintId, setComplaintId] = useState(searchParams.get('id') || '');
  const [mobile, setMobile] = useState(searchParams.get('mobile') || '');
  const [searched, setSearched] = useState(false);
  const [matchedId, setMatchedId] = useState(null);

  const result = matchedId ? complaints.find((c) => c.id === matchedId) || null : null;

  const performLookup = (idVal, mobVal) => {
    const cleanId = (idVal || '').trim().toUpperCase();
    const cleanMob = (mobVal || '').trim();
    const exactMatch = complaints.find(
      (c) => c.id.toUpperCase() === cleanId && c.mobile === cleanMob
    );
    setMatchedId(exactMatch ? exactMatch.id : null);
    setSearched(true);
  };

  useEffect(() => {
    const paramId = searchParams.get('id');
    const paramMob = searchParams.get('mobile');
    if (paramId) {
      setComplaintId(paramId);
      if (paramMob) {
        setMobile(paramMob);
        performLookup(paramId, paramMob);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, complaints]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!complaintId.trim() || !mobile.trim()) {
      setMatchedId(null);
      setSearched(true);
      return;
    }
    performLookup(complaintId, mobile);
  };

  const quickFillSample = (c) => {
    setComplaintId(c.id);
    setMobile(c.mobile);
    performLookup(c.id, c.mobile);
  };

  const isRejected = result?.status === 'Rejected';
  const currentFlowIndex = result ? STATUS_FLOW.indexOf(result.status) : -1;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.track.title}</h1>
        <p className="text-sm text-slate-600 mt-1">{t.track.subtitle}</p>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              {t.track.complaintId} *
            </label>
            <input
              type="text"
              required
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder="e.g. ELR-2026-1001"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              {t.track.mobile} *
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 9848012345"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{t.track.searchBtn}</span>
            </button>
          </div>
        </form>

        {/* Quick-Pick Demo Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-semibold">{t.track.sampleIds}</span>
          {complaints.slice(0, 7).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => quickFillSample(c)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 text-blue-900 font-mono font-semibold transition cursor-pointer"
            >
              {c.id} ({c.status})
            </button>
          ))}
        </div>
      </div>

      {/* Not Found State */}
      {searched && !result && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2">
          <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold text-rose-800">{t.track.notFound}</p>
        </div>
      )}

      {/* Result & Timeline */}
      {result && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-900 font-mono font-extrabold text-sm">
                  {result.id}
                </span>
                <PriorityBadge priority={result.priority} />
              </div>
              <StatusBadge status={result.status} />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-900">{result.subject}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{result.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs sm:text-sm">
              <div>
                <span className="text-slate-400 block text-xs">Citizen</span>
                <span className="font-semibold text-slate-800">{result.citizenName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Location</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  {result.village}, {result.mandal}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Assigned Department</span>
                <span className="font-semibold text-slate-800">{result.department}</span>
              </div>
            </div>

            {result.imageData && (
              <div className="pt-2">
                <span className="text-xs font-semibold text-slate-500 block mb-1.5">
                  Attached Citizen Photo:
                </span>
                <img
                  src={result.imageData}
                  alt="Complaint Attachment"
                  className="max-h-56 rounded-xl border border-slate-200 object-contain"
                />
              </div>
            )}
          </div>

          {/* Visual Step-by-Step Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <SearchCheck className="w-5 h-5 text-blue-700" />
              <span>{t.track.timelineTitle}</span>
            </h3>

            {isRejected ? (
              <div className="bg-rose-50 border border-rose-300 rounded-xl p-4 flex items-start gap-3">
                <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-rose-900 text-sm">
                    Complaint Status: {t.statuses.Rejected}
                  </h4>
                  <p className="text-xs sm:text-sm text-rose-800 mt-1">
                    {result.statusHistory?.[result.statusHistory.length - 1]?.remarks ||
                      'Rejected by department reviewer.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {STATUS_FLOW.map((step, idx) => {
                  const completed = idx <= currentFlowIndex;
                  const active = idx === currentFlowIndex;
                  return (
                    <div
                      key={step}
                      className={`rounded-xl p-3 border text-center transition ${
                        completed
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      } ${active ? 'ring-2 ring-emerald-500 shadow-sm' : ''}`}
                    >
                      <div className="flex justify-center mb-1.5">
                        {completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Clock className="w-5 h-5 text-slate-300" />
                        )}
                      </div>
                      <p className="text-xs font-bold">{t.statuses[step] || step}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Detailed Audit Log */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Department Action History
              </h4>
              <div className="border-l-2 border-blue-200 ml-3 pl-5 space-y-4">
                {(result.statusHistory || [])
                  .slice()
                  .reverse()
                  .map((entry, idx) => (
                    <div key={`${entry.status}-${idx}`} className="relative">
                      <span
                        className={`absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          entry.status === 'Rejected'
                            ? 'bg-rose-500'
                            : entry.status === 'Resolved'
                            ? 'bg-emerald-600'
                            : 'bg-blue-600'
                        }`}
                      />
                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge status={entry.status} />
                          <span className="text-[11px] text-slate-500">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 mt-1.5">{entry.remarks}</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Updated by: {entry.updatedBy}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
