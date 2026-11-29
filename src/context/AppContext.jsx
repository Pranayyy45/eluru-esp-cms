import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from '../data/translations';
import {
  createAnnouncement,
  createComplaint,
  deleteAnnouncement,
  getAnnouncements,
  getComplaints,
  getNotifications,
  getSavedLanguage,
  getSession,
  initStorage,
  loginDemoRole,
  loginWithCredentials,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  registerCitizen,
  resetAllDemoData,
  saveLanguage,
  setSession,
  updateComplaintByAdmin,
} from '../services/storageService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [language, setLanguage] = useState(() => getSavedLanguage());
  const [user, setUser] = useState(() => {
    initStorage();
    return getSession();
  });
  const [complaints, setComplaints] = useState(() => {
    initStorage();
    return getComplaints();
  });
  const [notifications, setNotifications] = useState(() => {
    initStorage();
    return getNotifications();
  });
  const [announcements, setAnnouncements] = useState(() => {
    initStorage();
    return getAnnouncements();
  });

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    const onStorageChange = () => {
      initStorage();
      setUser(getSession());
      setComplaints(getComplaints());
      setNotifications(getNotifications());
      setAnnouncements(getAnnouncements());
    };
    window.addEventListener('storage', onStorageChange);
    return () => window.removeEventListener('storage', onStorageChange);
  }, []);

  const t = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.en, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'te' : 'en'));
  };

  const userNotifications = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'superadmin') {
      return notifications;
    }
    return notifications.filter(
      (n) => n.userId === user.id || (user.mobile && n.mobile === user.mobile)
    );
  }, [notifications, user]);

  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  const handleLogin = (identifier, password) => {
    const res = loginWithCredentials(identifier, password);
    if (res.user) {
      setUser(res.user);
    }
    return res;
  };

  const handleRegister = (formData) => {
    const res = registerCitizen(formData);
    if (res.user) {
      setUser(res.user);
    }
    return res;
  };

  const handleDemoLogin = (role) => {
    const logged = loginDemoRole(role);
    setUser(logged);
    return logged;
  };

  const handleLogout = () => {
    setSession(null);
    setUser(null);
  };

  const handleCreateComplaint = (payload) => {
    const res = createComplaint(payload, user);
    setComplaints(res.complaints);
    setNotifications(getNotifications());
    return res.complaint;
  };

  const handleUpdateComplaint = (complaintId, updateData) => {
    const res = updateComplaintByAdmin(complaintId, {
      ...updateData,
      adminName: user?.name || 'District Admin',
    });
    setComplaints(res.complaints);
    setNotifications(getNotifications());
    return res.updatedComplaint;
  };

  const handleMarkNotifRead = (id) => {
    setNotifications(markNotificationAsRead(id));
  };

  const handleMarkAllNotifsRead = () => {
    setNotifications(markAllNotificationsAsRead(user));
  };

  const handleAddAnnouncement = (payload) => {
    const updated = createAnnouncement({
      ...payload,
      postedBy: user?.name || 'District Admin (Demo)',
    });
    setAnnouncements(updated);
  };

  const handleDeleteAnnouncement = (id) => {
    setAnnouncements(deleteAnnouncement(id));
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    setUser(null);
    setComplaints(getComplaints());
    setNotifications(getNotifications());
    setAnnouncements(getAnnouncements());
  };

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    t,
    user,
    complaints,
    notifications: userNotifications,
    unreadCount,
    announcements,
    handleLogin,
    handleRegister,
    handleDemoLogin,
    handleLogout,
    handleCreateComplaint,
    handleUpdateComplaint,
    handleMarkNotifRead,
    handleMarkAllNotifsRead,
    handleAddAnnouncement,
    handleDeleteAnnouncement,
    handleResetDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
