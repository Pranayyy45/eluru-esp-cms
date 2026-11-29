import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogIn, Shield, UserCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_MANDALS } from '../data/eluruData';

export default function AuthPage() {
  const { t, handleLogin, handleRegister, handleDemoLogin } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState('login');
  const [error, setError] = useState('');

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register state
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [mandal, setMandal] = useState('Eluru');
  const [village, setVillage] = useState('');

  const submitLogin = (e) => {
    e.preventDefault();
    setError('');
    const res = handleLogin(identifier, password);
    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.user.role === 'admin' || res.user.role === 'superadmin') {
      navigate('/admin');
    } else {
      navigate('/profile');
    }
  };

  const submitRegister = (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (regPassword.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    const res = handleRegister({
      name,
      mobile,
      email,
      password: regPassword,
      mandal,
      village,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate('/profile');
  };

  const quickLogin = (role) => {
    const logged = handleDemoLogin(role);
    if (!logged) return;
    if (role === 'admin' || role === 'superadmin') {
      navigate('/admin');
    } else {
      navigate('/profile');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Auth Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-6">
            <h1 className="text-2xl font-extrabold">{t.auth.title}</h1>
            <p className="text-sm text-blue-100 mt-1">{t.auth.subtitle}</p>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`py-3.5 text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                tab === 'login'
                  ? 'bg-white text-blue-800 border-b-2 border-blue-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>{t.auth.loginTab}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`py-3.5 text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                tab === 'register'
                  ? 'bg-white text-emerald-700 border-b-2 border-emerald-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>{t.auth.registerTab}</span>
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                {error}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={submitLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    {t.auth.emailOrPhone}
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="9848012345 or ramesh.citizen@example.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    {t.auth.password}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition cursor-pointer"
                >
                  {t.auth.signInBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={submitRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.auth.fullName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sita Ramaiah"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.auth.mobile} *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="citizen@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.auth.mandal}
                    </label>
                    <select
                      value={mandal}
                      onChange={(e) => setMandal(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {ALL_MANDALS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      Village / Ward
                    </label>
                    <input
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder="e.g. Sanivarapupeta Ward 12"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {t.auth.password} *
                    </label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 4 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer"
                >
                  {t.auth.registerBtn}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right 1-Click Demo Access Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-br from-emerald-50 via-white to-blue-50 rounded-2xl border border-emerald-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-emerald-900">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="font-extrabold text-lg">{t.auth.demoTitle}</h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Evaluating this CSP project? Skip manual registration and jump directly into any
              user role using the 1-click demo buttons below:
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => quickLogin('citizen')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  {t.auth.demoCitizen}
                </span>
                <span className="text-xs font-normal text-blue-200">Role 1</span>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('admin')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  {t.auth.demoAdmin}
                </span>
                <span className="text-xs font-normal text-emerald-100">Role 2</span>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('superadmin')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm shadow-sm transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  {t.auth.demoSuperAdmin}
                </span>
                <span className="text-xs font-normal text-slate-300">Role 3</span>
              </button>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {t.auth.noAdminSignup}
            </div>

            <div className="text-xs text-slate-500 space-y-1 pt-1 border-t border-slate-200">
              <p>
                <strong>Sample Citizen:</strong> 9848012345 / demo123
              </p>
              <p>
                <strong>Sample Admin:</strong> admin.eluru@example.edu / admin123
              </p>
              <p>
                <strong>Sample Super Admin:</strong> superadmin.eluru@example.edu / super123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
