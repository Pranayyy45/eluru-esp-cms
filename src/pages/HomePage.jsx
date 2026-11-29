import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  Clock,
  Construction,
  Droplets,
  FilePlus2,
  Hospital,
  Landmark,
  Lightbulb,
  Megaphone,
  SearchCheck,
  ShieldAlert,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPLAINT_CATEGORIES } from '../data/eluruData';

const CATEGORY_ICONS = {
  Roads: Construction,
  'Drinking Water': Droplets,
  Electricity: Zap,
  Sanitation: Trash2,
  Hospitals: Hospital,
  Streetlights: Lightbulb,
  Revenue: Landmark,
  'Public Safety': ShieldAlert,
};

export default function HomePage() {
  const { language, t, complaints, announcements } = useApp();
  const navigate = useNavigate();
  const [quickId, setQuickId] = useState('');

  const totalCount = complaints.length;
  const pendingCount = complaints.filter(
    (c) => c.status === 'Submitted' || c.status === 'Under Review'
  ).length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'Assigned' || c.status === 'In Progress'
  ).length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (quickId.trim()) {
      navigate(`/track?id=${encodeURIComponent(quickId.trim())}`);
    } else {
      navigate('/track');
    }
  };

  return (
    <div className="space-y-14">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-emerald-800 text-white">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-emerald-200 text-xs sm:text-sm font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              {t.hero.badge}
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {t.hero.title}
            </h1>

            <p className="text-blue-100 text-base sm:text-lg max-w-2xl leading-relaxed">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/submit"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-950/30 transition"
              >
                <FilePlus2 className="w-5 h-5" />
                <span>{t.hero.ctaSubmit}</span>
              </Link>

              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-bold text-sm sm:text-base shadow-lg transition"
              >
                <SearchCheck className="w-5 h-5" />
                <span>{t.hero.ctaTrack}</span>
              </Link>

              <Link
                to="/directory"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base transition"
              >
                <Building2 className="w-4 h-4" />
                <span>{t.hero.ctaDirectory}</span>
              </Link>
            </div>
          </div>

          {/* Quick Track Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-2.5">
                <SearchCheck className="w-6 h-6 text-emerald-300" />
                <h2 className="text-lg font-bold">{t.home.quickTrackTitle}</h2>
              </div>
              <p className="text-sm text-blue-100">{t.home.quickTrackDesc}</p>
              <form onSubmit={handleQuickTrack} className="space-y-3">
                <input
                  type="text"
                  value={quickId}
                  onChange={(e) => setQuickId(e.target.value)}
                  placeholder="e.g. ELR-2026-1001"
                  className="w-full px-4 py-3 rounded-xl bg-white text-slate-900 placeholder-slate-400 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition cursor-pointer"
                >
                  <span>{t.track.searchBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              <div className="text-xs text-blue-200 flex flex-wrap gap-2 pt-1">
                <span>Demo IDs:</span>
                {complaints.slice(0, 3).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigate(`/track?id=${c.id}&mobile=${c.mobile}`)}
                    className="underline hover:text-white font-mono cursor-pointer"
                  >
                    {c.id}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Announcements & Weather/Disaster Alerts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-amber-50 to-blue-50 px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Megaphone className="w-5 h-5 text-blue-800" />
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                {t.home.alertsTitle}
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-bold">
              {t.home.alertsDisclaimer}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {announcements.slice(0, 4).map((ann) => (
              <div
                key={ann.id}
                className={`p-4 sm:px-6 flex items-start gap-3.5 ${
                  ann.type === 'weather' ? 'bg-amber-50/40' : 'bg-white'
                }`}
              >
                {ann.type === 'weather' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                ) : (
                  <BellRing className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {language === 'te' ? ann.titleTe : ann.titleEn}
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                      {ann.mandal}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    {language === 'te' ? ann.bodyTe : ann.bodyEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Statistics Counters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">{t.home.statsTitle}</h2>
            <p className="text-sm text-slate-500">{t.home.statsSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.home.statTotal}
              </span>
              <FilePlus2 className="w-5 h-5 text-blue-700" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-blue-900 mt-3">
              {totalCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.home.statPending}
              </span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-amber-600 mt-3">
              {pendingCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.home.statInProgress}
              </span>
              <Construction className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-700 mt-3">
              {inProgressCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.home.statResolved}
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-emerald-700 mt-3">
              {resolvedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Complaint Category Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">{t.home.categoriesTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.home.categoriesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {COMPLAINT_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || FilePlus2;
            const catCount = complaints.filter((c) => c.category === cat.id).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/submit?category=${encodeURIComponent(cat.id)}`)}
                className="group text-left bg-white hover:bg-blue-50/40 rounded-2xl border border-slate-200 hover:border-blue-400 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                      {catCount} {language === 'te' ? 'ఫిర్యాదులు' : 'cases'}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 group-hover:text-blue-800 transition">
                    {language === 'te' ? cat.nameTe : cat.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {language === 'te' ? cat.descriptionTe : cat.descriptionEn}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                  <span className="truncate pr-2">
                    {language === 'te' ? cat.departmentTe : cat.department}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* How It Works 3-Step Guide */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-blue-50 via-white to-emerald-50 rounded-3xl border border-blue-100 p-6 sm:p-10">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.home.howItWorksTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.home.howItWorksSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{t.home.step1Title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{t.home.step1Desc}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4">
                <SearchCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{t.home.step2Title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{t.home.step2Desc}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{t.home.step3Title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{t.home.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
