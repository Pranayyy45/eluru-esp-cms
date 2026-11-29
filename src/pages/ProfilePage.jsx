import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, FilePlus2, MapPin, Phone, SearchCheck, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';

export default function ProfilePage() {
  const { t, user, complaints, notifications, handleMarkNotifRead, handleMarkAllNotifsRead } =
    useApp();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <User className="w-12 h-12 text-blue-700 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">{t.profile.signInHeading}</h2>
        <p className="text-sm text-slate-600">{t.profile.signInSub}</p>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 text-white font-semibold text-sm"
        >
          {t.profile.goToLogin}
        </Link>
      </div>
    );
  }

  const myComplaints = complaints.filter(
    (c) => c.citizenId === user.id || (user.mobile && c.mobile === user.mobile)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Citizen Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-700 to-emerald-600 text-white flex items-center justify-center font-extrabold text-xl">
            {user.name?.charAt(0) || 'C'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold capitalize">
                Role: {user.role}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 mt-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> {user.mobile}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {user.mandal} Mandal
                {user.village ? ` • ${user.village}` : ''}
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>{t.profile.newComplaint}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* My Complaints */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            {t.profile.myComplaints} ({myComplaints.length})
          </h2>

          {myComplaints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.profile.noComplaints}
            </div>
          ) : (
            <div className="space-y-3">
              {myComplaints.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg">
                      {c.id}
                    </span>
                    <StatusBadge status={c.status} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">{c.subject}</h3>
                  <p className="text-xs text-slate-500">
                    {c.category} • {c.mandal} Mandal ({c.village})
                  </p>
                  <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                    <span className="text-xs text-slate-400">
                      Updated: {new Date(c.updatedAt).toLocaleDateString()}
                    </span>
                    <Link
                      to={`/track?id=${c.id}&mobile=${c.mobile}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                    >
                      <SearchCheck className="w-3.5 h-3.5" />
                      {t.profile.viewTimeline}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-700" />
              <span>{t.profile.notifications}</span>
            </h2>
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={handleMarkAllNotifsRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                {t.profile.markAllRead}
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
            {notifications.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">{t.profile.noNotifications}</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleMarkNotifRead(n.id)}
                  className={`p-4 cursor-pointer hover:bg-slate-50 transition ${
                    !n.read ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-900">{n.title}</span>
                    {!n.read && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
