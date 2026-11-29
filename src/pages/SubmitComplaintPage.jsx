import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FilePlus2,
  Image as ImageIcon,
  Printer,
  SearchCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPLAINT_CATEGORIES, REVENUE_DIVISIONS } from '../data/eluruData';
import { analyzeComplaintText, findPotentialDuplicates } from '../utils/aiEngine';

export default function SubmitComplaintPage() {
  const { language, t, user, complaints, handleCreateComplaint } = useApp();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'Roads';

  const [citizenName, setCitizenName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [division, setDivision] = useState('Eluru');
  const [mandal, setMandal] = useState(user?.mandal || 'Eluru');
  const [village, setVillage] = useState(user?.village || '');
  const [category, setCategory] = useState(
    COMPLAINT_CATEGORIES.some((c) => c.id === initialCategory) ? initialCategory : 'Roads'
  );
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [imageData, setImageData] = useState('');
  const [error, setError] = useState('');

  // AI States
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const divObj = REVENUE_DIVISIONS.find((d) => d.mandals.includes(mandal));
    if (divObj) {
      setDivision(divObj.id);
    }
  }, [mandal]);

  const currentDivisionMandals = useMemo(() => {
    const found = REVENUE_DIVISIONS.find((d) => d.id === division);
    return found ? found.mandals : REVENUE_DIVISIONS[0].mandals;
  }, [division]);

  const handleDivisionChange = (newDiv) => {
    setDivision(newDiv);
    const found = REVENUE_DIVISIONS.find((d) => d.id === newDiv);
    if (found && !found.mandals.includes(mandal)) {
      setMandal(found.mandals[0]);
    }
  };

  // AI Feature 1: Rule-based AI keyword analyzer
  const runAiSuggestion = () => {
    if (!subject.trim() && !description.trim()) {
      setAiSuggestion({ empty: true });
      return;
    }
    const result = analyzeComplaintText(subject, description);
    if (!result) {
      setAiSuggestion({ noMatch: true });
      return;
    }
    setAiSuggestion(result);
    setCategory(result.categoryId);
  };

  // Live subtle hint as user types
  const liveAiHint = useMemo(() => {
    if ((subject + description).trim().length < 12) return null;
    return analyzeComplaintText(subject, description);
  }, [subject, description]);

  // AI Feature 2: Duplicate detection in same Mandal & Category
  const duplicates = useMemo(
    () => findPotentialDuplicates(complaints, mandal, category, subject, description),
    [complaints, mandal, category, subject, description]
  );

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Please upload an image smaller than 1.5 MB so it stores cleanly in localStorage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageData(typeof reader.result === 'string' ? reader.result : '');
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!citizenName.trim()) {
      setError('Please enter Citizen Name.');
      return;
    }
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (subject.trim().length < 5 || description.trim().length < 15) {
      setError('Please provide a clear subject and detailed description (at least 15 characters).');
      return;
    }

    const created = handleCreateComplaint({
      citizenName,
      mobile,
      division,
      mandal,
      village,
      category,
      subject,
      description,
      landmark,
      priority,
      imageData,
    });

    setReceipt(created);
  };

  const selectedCatObj = COMPLAINT_CATEGORIES.find((c) => c.id === category);

  if (receipt) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border-2 border-emerald-500 shadow-xl overflow-hidden">
          <div className="bg-emerald-600 text-white p-6 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 mx-auto" />
            <h1 className="text-2xl font-extrabold">{t.submit.receiptTitle}</h1>
            <p className="text-sm text-emerald-100">{t.submit.receiptSub}</p>
          </div>

          <div className="p-6 space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
              <span className="text-xs font-bold uppercase text-blue-700 tracking-wider">
                Unique Complaint ID
              </span>
              <p className="text-2xl sm:text-3xl font-mono font-extrabold text-blue-900 mt-1">
                {receipt.id}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 text-xs block">Citizen Name</span>
                <span className="font-semibold text-slate-900">{receipt.citizenName}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs block">Mobile Number</span>
                <span className="font-semibold text-slate-900">{receipt.mobile}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs block">Location</span>
                <span className="font-semibold text-slate-900">
                  {receipt.village}, {receipt.mandal} ({receipt.division} Div.)
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-xs block">Category & Department</span>
                <span className="font-semibold text-slate-900">
                  {receipt.category} — {receipt.department}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 text-xs block">Subject</span>
                <span className="font-semibold text-slate-900">{receipt.subject}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 no-print">
              <Link
                to={`/track?id=${receipt.id}&mobile=${receipt.mobile}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition"
              >
                <SearchCheck className="w-4 h-4" />
                <span>Track Live Timeline</span>
              </Link>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setSubject('');
                  setDescription('');
                  setLandmark('');
                  setImageData('');
                  setAiSuggestion(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-semibold text-sm transition cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Submit Another</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.submit.title}</h1>
        <p className="text-sm text-slate-600 mt-1">{t.submit.subtitle}</p>
      </div>

      {/* AI Duplicate Check Warning Banner */}
      {duplicates.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1.5">
            <h3 className="text-sm font-bold text-amber-900">{t.submit.duplicateWarningTitle}</h3>
            <p className="text-xs text-amber-800">
              AI detected {duplicates.length} active complaint(s) already filed under{' '}
              <strong>{category}</strong> in <strong>{mandal} Mandal</strong>. You can track an
              existing issue or still proceed if yours is at a different location:
            </p>
            <div className="space-y-1 pt-1">
              {duplicates.map(({ complaint: dup, similarity }) => (
                <div
                  key={dup.id}
                  className="bg-white/80 border border-amber-200 rounded-lg px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono font-bold text-blue-800">{dup.id}</span>{' '}
                    <span className="text-slate-700 font-medium">— {dup.subject}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                      {similarity}% match • {dup.status}
                    </span>
                    <Link
                      to={`/track?id=${dup.id}&mobile=${dup.mobile}`}
                      className="text-blue-700 font-bold hover:underline"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Citizen Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.citizenName} *
            </label>
            <input
              type="text"
              required
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              placeholder="e.g. Ramesh Babu Koneru"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.mobile} *
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit mobile number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Location Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.division} *
            </label>
            <select
              value={division}
              onChange={(e) => handleDivisionChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {REVENUE_DIVISIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {language === 'te' ? d.nameTe : d.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.mandal} *
            </label>
            <select
              value={mandal}
              onChange={(e) => setMandal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {currentDivisionMandals.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.village} *
            </label>
            <input
              type="text"
              required
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. Powerpet Ward 18"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Subject & Description with AI Auto-Classification */}
        <div className="space-y-4 bg-blue-50/50 border border-blue-100 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-800">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              AI Auto-Classification Engine
            </span>
            <button
              type="button"
              onClick={runAiSuggestion}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-700 to-emerald-600 hover:from-blue-800 hover:to-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.submit.aiSuggestBtn}</span>
            </button>
          </div>

          <p className="text-xs text-slate-600">{t.submit.aiHint}</p>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.subject} *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Broken drinking water pipe and muddy tap supply"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.description} *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact problem, duration, and impact on residents..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Live or Clicked AI Output */}
          {aiSuggestion && aiSuggestion.empty && (
            <p className="text-xs text-amber-700 font-medium">
              {language === 'te'
                ? 'దయచేసి ముందుగా విషయం లేదా వివరణలో కొన్ని పదాలు టైప్ చేయండి.'
                : 'Please type a few words in Subject or Description first so the AI analyzer can inspect keywords.'}
            </p>
          )}

          {aiSuggestion && aiSuggestion.noMatch && (
            <p className="text-xs text-amber-700 font-medium">
              {language === 'te'
                ? 'నిర్దిష్ట కీవర్డ్స్ కనుగొనబడలేదు — దయచేసి రోడ్లు, తాగునీరు, విద్యుత్, డ్రైనేజీ, ఆసుపత్రి వంటి పదాలు చేర్చండి లేదా విభాగాన్ని ఎంచుకోండి.'
                : 'No specific category keywords detected yet — try adding terms like road, pothole, water, pipe, power, drain, hospital, or streetlight, or select a category below.'}
            </p>
          )}

          {aiSuggestion && !aiSuggestion.empty && !aiSuggestion.noMatch && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold">
                  AI Selected: {language === 'te' ? aiSuggestion.categoryNameTe : aiSuggestion.categoryNameEn} → {aiSuggestion.department}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-bold">
                  {aiSuggestion.confidence}% Confidence
                </span>
              </div>
              <p className="text-emerald-800">
                Matched keywords: {aiSuggestion.matchedKeywords.join(', ')}
              </p>
            </div>
          )}

          {!aiSuggestion && liveAiHint && liveAiHint.categoryId !== category && (
            <div className="bg-white border border-blue-200 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-blue-900">
                AI Hint: This looks like <strong>{liveAiHint.categoryNameEn}</strong> (
                {liveAiHint.department}).
              </span>
              <button
                type="button"
                onClick={runAiSuggestion}
                className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold cursor-pointer"
              >
                Apply Suggestion
              </button>
            </div>
          )}
        </div>

        {/* Category, Priority, Landmark */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.category} *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'te' ? c.nameTe : c.nameEn}
                </option>
              ))}
            </select>
            {selectedCatObj && (
              <p className="text-[11px] text-slate-500 mt-1">
                Dept: {selectedCatObj.department}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Urgency / Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Low">Low (Routine)</option>
              <option value="Medium">Medium (Standard)</option>
              <option value="High">High (Urgent / Safety Risk)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.submit.landmark} *
            </label>
            <input
              type="text"
              required
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. Near Sachivalayam / Bus Stand"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Optional Photo Upload */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            {t.submit.photo}
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 cursor-pointer transition">
              <Upload className="w-4 h-4 text-blue-700" />
              <span>Choose Image (JPG/PNG, &lt;1.5MB)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {imageData && (
              <div className="relative inline-block">
                <img
                  src={imageData}
                  alt="Complaint Preview"
                  className="h-20 w-28 object-cover rounded-xl border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setImageData('')}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                  aria-label="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {!imageData && (
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <ImageIcon className="w-4 h-4" /> Stored locally as Base64 in browser localStorage
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-700 to-emerald-600 hover:from-blue-800 hover:to-emerald-700 text-white font-extrabold text-sm sm:text-base shadow-md transition cursor-pointer"
        >
          {t.submit.submitBtn}
        </button>
      </form>
    </div>
  );
}
