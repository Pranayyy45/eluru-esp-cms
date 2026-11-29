import {
  SEED_ANNOUNCEMENTS,
  SEED_COMPLAINTS,
  SEED_NOTIFICATIONS,
  SEED_USERS,
} from '../data/seedData.js';
import { COMPLAINT_CATEGORIES } from '../data/eluruData.js';

const KEYS = {
  USERS: 'esp_cms_users',
  SESSION: 'esp_cms_session',
  COMPLAINTS: 'esp_cms_complaints',
  NOTIFICATIONS: 'esp_cms_notifications',
  ANNOUNCEMENTS: 'esp_cms_announcements',
  LANGUAGE: 'esp_cms_language',
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isValidStoredArray(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed);
  } catch {
    return false;
  }
}

export function initStorage() {
  if (!isValidStoredArray(KEYS.USERS)) {
    safeWrite(KEYS.USERS, SEED_USERS);
  }
  if (!isValidStoredArray(KEYS.COMPLAINTS)) {
    safeWrite(KEYS.COMPLAINTS, SEED_COMPLAINTS);
  }
  if (!isValidStoredArray(KEYS.NOTIFICATIONS)) {
    safeWrite(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  }
  if (!isValidStoredArray(KEYS.ANNOUNCEMENTS)) {
    safeWrite(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
  }
}

export function resetAllDemoData() {
  safeWrite(KEYS.USERS, SEED_USERS);
  safeWrite(KEYS.COMPLAINTS, SEED_COMPLAINTS);
  safeWrite(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  safeWrite(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
  try {
    localStorage.removeItem(KEYS.SESSION);
  } catch {
    // Ignore storage removal errors
  }
}

export function getSavedLanguage() {
  try {
    const lang = localStorage.getItem(KEYS.LANGUAGE);
    return lang === 'te' ? 'te' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(KEYS.LANGUAGE, lang);
  } catch {
    // Ignore storage write errors
  }
}

// --- Users & Auth ---
export function getUsers() {
  return safeRead(KEYS.USERS, SEED_USERS);
}

export function getSession() {
  return safeRead(KEYS.SESSION, null);
}

export function setSession(user) {
  if (user) {
    const { password: _pw, ...safeUser } = user;
    safeWrite(KEYS.SESSION, safeUser);
    return safeUser;
  }
  try {
    localStorage.removeItem(KEYS.SESSION);
  } catch {
    // Ignore storage removal errors
  }
  return null;
}

export function registerCitizen({ name, mobile, email, password, mandal, village }) {
  const users = getUsers();
  const cleanMobile = (mobile || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  const duplicate = users.find(
    (u) => u.mobile === cleanMobile || (cleanEmail && u.email.toLowerCase() === cleanEmail)
  );
  if (duplicate) {
    return { error: 'An account with this mobile number or email already exists.' };
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    mobile: cleanMobile,
    email: cleanEmail || `${cleanMobile}@citizen.demo`,
    password,
    role: 'citizen', // Only Role 1 can self-register
    mandal: mandal || 'Eluru',
    village: village || '',
    createdAt: new Date().toISOString(),
  };

  const updated = [...users, newUser];
  safeWrite(KEYS.USERS, updated);
  const safeUser = setSession(newUser);
  return { user: safeUser };
}

export function loginWithCredentials(identifier, password) {
  const users = getUsers();
  const cleanId = (identifier || '').trim().toLowerCase();
  const matched = users.find(
    (u) =>
      (u.mobile === cleanId || u.email.toLowerCase() === cleanId) &&
      u.password === password
  );

  if (!matched) {
    return { error: 'Invalid mobile/email or password.' };
  }

  return { user: setSession(matched) };
}

export function loginDemoRole(role) {
  const users = getUsers();
  const target = users.find((u) => u.role === role) || SEED_USERS.find((u) => u.role === role);
  if (!target) return null;
  return setSession(target);
}

// --- Complaints ---
export function getComplaints() {
  return safeRead(KEYS.COMPLAINTS, SEED_COMPLAINTS);
}

function generateComplaintId(existingComplaints) {
  const numbers = existingComplaints
    .map((c) => {
      const match = c.id.match(/ELR-2026-(\d+)/);
      return match ? parseInt(match[1], 10) : 1000;
    })
    .filter((n) => !Number.isNaN(n));
  const nextNum = (numbers.length ? Math.max(...numbers) : 1000) + 1;
  return `ELR-2026-${nextNum}`;
}

export function createComplaint(payload, currentUser) {
  const complaints = getComplaints();
  const catInfo = COMPLAINT_CATEGORIES.find((c) => c.id === payload.category);
  const newId = generateComplaintId(complaints);
  const now = new Date().toISOString();

  const newComplaint = {
    id: newId,
    citizenId: currentUser?.id || `guest-${payload.mobile}`,
    citizenName: payload.citizenName.trim(),
    mobile: payload.mobile.trim(),
    division: payload.division,
    mandal: payload.mandal,
    village: payload.village.trim(),
    category: payload.category,
    department: catInfo ? catInfo.department : 'District Collectorate Control Cell',
    subject: payload.subject.trim(),
    description: payload.description.trim(),
    landmark: payload.landmark.trim(),
    imageData: payload.imageData || '',
    status: 'Submitted',
    priority: payload.priority || 'Medium',
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        status: 'Submitted',
        timestamp: now,
        remarks: 'Complaint registered via ESP CMS Web Portal.',
        updatedBy: currentUser ? currentUser.name : payload.citizenName.trim(),
      },
    ],
  };

  let updatedComplaints = [newComplaint, ...complaints];
  const saved = safeWrite(KEYS.COMPLAINTS, updatedComplaints);
  if (!saved && newComplaint.imageData) {
    // Fallback if localStorage quota is tight because of a large base64 image
    newComplaint.imageData = '';
    updatedComplaints = [newComplaint, ...complaints];
    safeWrite(KEYS.COMPLAINTS, updatedComplaints);
  }

  // Trigger confirmation notification
  addNotification({
    userId: newComplaint.citizenId,
    mobile: newComplaint.mobile,
    complaintId: newComplaint.id,
    title: `Complaint Registered (${newComplaint.id})`,
    message: `Your ${newComplaint.category} complaint in ${newComplaint.mandal} Mandal has been routed to ${newComplaint.department}.`,
  });

  return { complaint: newComplaint, complaints: updatedComplaints };
}

export function updateComplaintByAdmin(complaintId, { status, department, remarks, adminName }) {
  const complaints = getComplaints();
  const now = new Date().toISOString();
  let updatedTarget = null;

  const updatedComplaints = complaints.map((c) => {
    if (c.id !== complaintId) return c;
    const historyEntry = {
      status,
      timestamp: now,
      remarks: remarks?.trim() || `Status updated to ${status}.`,
      updatedBy: adminName || 'District Admin',
    };
    updatedTarget = {
      ...c,
      status,
      department: department || c.department,
      updatedAt: now,
      statusHistory: [...(c.statusHistory || []), historyEntry],
    };
    return updatedTarget;
  });

  safeWrite(KEYS.COMPLAINTS, updatedComplaints);

  if (updatedTarget) {
    addNotification({
      userId: updatedTarget.citizenId,
      mobile: updatedTarget.mobile,
      complaintId: updatedTarget.id,
      title: `Status Updated: ${status}`,
      message: `${updatedTarget.id} (${updatedTarget.category} in ${updatedTarget.mandal}): ${remarks?.trim() || `Updated to ${status}`}`,
    });
  }

  return { updatedComplaint: updatedTarget, complaints: updatedComplaints };
}

// --- Notifications ---
export function getNotifications() {
  return safeRead(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
}

export function addNotification({ userId, mobile, complaintId, title, message }) {
  const list = getNotifications();
  const entry = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    mobile,
    complaintId,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...list];
  safeWrite(KEYS.NOTIFICATIONS, updated);
  return updated;
}

export function markNotificationAsRead(notifId) {
  const list = getNotifications();
  const updated = list.map((n) => (n.id === notifId ? { ...n, read: true } : n));
  safeWrite(KEYS.NOTIFICATIONS, updated);
  return updated;
}

export function markAllNotificationsAsRead(user) {
  const list = getNotifications();
  const updated = list.map((n) => {
    if (!user) return n;
    const belongs = n.userId === user.id || n.mobile === user.mobile;
    return belongs ? { ...n, read: true } : n;
  });
  safeWrite(KEYS.NOTIFICATIONS, updated);
  return updated;
}

// --- Announcements ---
export function getAnnouncements() {
  return safeRead(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
}

export function createAnnouncement({ type, severity, titleEn, bodyEn, mandal, postedBy }) {
  const list = getAnnouncements();
  const entry = {
    id: `ann-${Date.now()}`,
    type: type || 'announcement',
    severity: severity || 'info',
    titleEn: `[DEMO NOTICE] ${titleEn.trim()}`,
    titleTe: `[డెమో ప్రకటన] ${titleEn.trim()}`,
    bodyEn: bodyEn.trim(),
    bodyTe: bodyEn.trim(),
    mandal: mandal || 'District-Wide',
    createdAt: new Date().toISOString(),
    postedBy: postedBy || 'District Admin (Demo)',
  };
  const updated = [entry, ...list];
  safeWrite(KEYS.ANNOUNCEMENTS, updated);
  return updated;
}

export function deleteAnnouncement(annId) {
  const list = getAnnouncements();
  const updated = list.filter((a) => a.id !== annId);
  safeWrite(KEYS.ANNOUNCEMENTS, updated);
  return updated;
}
