import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { t, handleResetDemo } = useApp();

  return (
    <footer className="bg-slate-900 text-slate-300 mt-16 border-t-4 border-emerald-600 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Academic Disclaimer Box */}
        <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-4 mb-8 flex flex-col sm:flex-row items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider">
              {t.footer.disclaimerTitle}
            </h3>
            <p className="text-xs sm:text-sm text-amber-100/90 mt-1 leading-relaxed">
              {t.footer.disclaimerText}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <span>{t.brandShort} — Eluru District</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              B.Tech AI & ML Community Service Project (CSP) demonstrating AI-assisted civic
              grievance classification, duplicate detection, and transparent redressal tracking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link to="/" className="hover:text-white transition">
              {t.nav.home}
            </Link>
            <Link to="/submit" className="hover:text-white transition">
              {t.nav.submit}
            </Link>
            <Link to="/track" className="hover:text-white transition">
              {t.nav.track}
            </Link>
            <Link to="/directory" className="hover:text-white transition">
              {t.nav.directory}
            </Link>
            <Link to="/auth" className="hover:text-white transition">
              {t.nav.login}
            </Link>
            <Link to="/admin" className="hover:text-white transition">
              {t.nav.admin}
            </Link>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.footer.resetDemo}</span>
            </button>
            <span className="text-xs text-slate-500">
              Pure Frontend React + Vite + Tailwind CSS • 100% localStorage
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
