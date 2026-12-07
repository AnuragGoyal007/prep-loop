import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth, questions, scheduler, isBackendOnline, getToken } from '../utils/api';
import { useToast } from './ToastContext';
import { normalizeTime } from '../utils/scheduler';

const AppContext = createContext(null);

const THEME_KEY = 'prepLoop.theme.v2';
const CS_PROGRESS_KEY = 'prepLoop.csCoreProgress';
const GOOGLE_CLIENT_ID = '58800374773-d75om7gtvtvasnc4m1jfej1u20nusmek.apps.googleusercontent.com';

export function AppProvider({ children }) {
  const { showToast } = useToast();

  // Screen and Tab state
  const [screen, setScreen] = useState('landing'); // 'landing' | 'app'
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'questions' | 'cs-core' | 'schedule'

  // User & Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Theme State (dark-first obsidian-forest default, toggleable to light)
  const [theme, setThemeState] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Backend Connectivity
  const [backendOnline, setBackendOnline] = useState(true);

  // Questions and Scheduler Lists
  const [questionsList, setQuestionsList] = useState([]);
  const [slotsList, setSlotsList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);

  // CS Core progress tracking (persisted locally + synced with user)
  const [csProgress, setCsProgress] = useState(() => {
    try {
      const saved = localStorage.getItem(CS_PROGRESS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackBookingId, setFeedbackBookingId] = useState(null);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleModalMsg, setGoogleModalMsg] = useState('');
  const [googlePendingAuth, setGooglePendingAuth] = useState(null);

  // Apply theme to document.body
  useEffect(() => {
    const isDark = theme === 'dark';
    document.body.classList.toggle('theme-dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore storage quota errors */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Save CS progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CS_PROGRESS_KEY, JSON.stringify(csProgress));
    } catch {
      /* ignore storage quota errors */
    }
  }, [csProgress]);

  // Load scheduler slots and bookings
  const loadScheduler = useCallback(async () => {
    try {
      const [slotsRes, bookingsRes] = await Promise.all([
        scheduler.getSlots(),
        scheduler.getBookings()
      ]);

      if (slotsRes && slotsRes.success && Array.isArray(slotsRes.data)) {
        const formattedSlots = slotsRes.data.map((s) => {
          const rawDay = String(s.day || '').trim();
          const normDay = rawDay.length >= 3
            ? rawDay.charAt(0).toUpperCase() + rawDay.slice(1, 3).toLowerCase()
            : rawDay;

          return {
            ...s,
            id: String(s._id || s.id),
            _id: String(s._id || s.id),
            day: normDay,
            time: normalizeTime(s.time),
            topic: s.topic || s.tag || '',
            tag: s.tag || s.topic || 'DSA',
            duration: Number(s.duration) || 60,
            isBooked: Boolean(s.isBooked)
          };
        });
        setSlotsList(formattedSlots);
      }

      if (bookingsRes && bookingsRes.success && Array.isArray(bookingsRes.data)) {
        const formattedBookings = bookingsRes.data.map((b) => {
          const slotIdVal = b.slotId?._id ? String(b.slotId._id) : (b.slotId ? String(b.slotId) : '');
          return {
            ...b,
            id: String(b._id || b.id),
            _id: String(b._id || b.id),
            slotId: slotIdVal,
            status: b.status || 'confirmed'
          };
        });
        setBookingsList(formattedBookings);
      }
      return Boolean(slotsRes?.success && bookingsRes?.success);
    } catch (err) {
      console.warn('Failed to load scheduler:', err);
      return false;
    }
  }, []);

  // Load questions
  const loadQuestions = useCallback(async () => {
    if (!getToken()) {
      setQuestionsList([]);
      return;
    }
    try {
      const res = await questions.getAll();
      if (res && res.success && Array.isArray(res.data)) {
        const formatted = res.data.map((q) => ({
          ...q,
          id: String(q._id || q.id),
          _id: String(q._id || q.id)
        }));
        setQuestionsList(formatted);
      }
    } catch (err) {
      console.warn('Failed to load questions:', err);
    }
  }, []);

  // Check backend health
  const checkHealth = useCallback(async () => {
    const online = await isBackendOnline();
    setBackendOnline(online);
  }, []);

  // Restore authenticated user on app load
  useEffect(() => {
    checkHealth();
    const healthInterval = setInterval(checkHealth, 15000);

    // Always pre-load public scheduler slots
    loadScheduler();

    const token = getToken();
    if (token) {
      auth.getMe().then((res) => {
        if (res && res.success && res.data) {
          const u = res.data;
          setCurrentUser({
            id: u._id,
            name: u.name,
            email: u.email,
            university: u.university || '',
            course: u.course || '',
            year: u.year || '',
            leetcode: u.leetcode || '',
            gfg: u.gfg || '',
            github: u.github || '',
            isGoogle: u.isGoogle || false,
            avatar: u.avatar || ''
          });
          setScreen('app');
          loadQuestions();
        } else {
          auth.logout();
          setCurrentUser(null);
          setScreen('landing');
        }
      }).catch(() => {
        setCurrentUser(null);
        setScreen('landing');
      }).finally(() => {
        setAuthLoading(false);
      });
    } else {
      setAuthLoading(false);
    }

    return () => clearInterval(healthInterval);
  }, [checkHealth, loadScheduler, loadQuestions]);

  // Complete session state without full-page reload
  const completeAuthSession = useCallback(async (u, fallbackData = {}, message) => {
    const userObj = {
      id: u._id,
      name: u.name || fallbackData.name || '',
      email: u.email || fallbackData.email || '',
      university: u.university || fallbackData.university || '',
      course: u.course || fallbackData.course || '',
      year: u.year || fallbackData.year || '',
      leetcode: u.leetcode || fallbackData.leetcode || '',
      gfg: u.gfg || fallbackData.gfg || '',
      github: u.github || fallbackData.github || '',
      isGoogle: u.isGoogle || Boolean(fallbackData.isGoogle),
      avatar: u.avatar || fallbackData.avatar || ''
    };

    setCurrentUser(userObj);
    setGooglePendingAuth(null);
    setActiveTab('dashboard');
    setAuthModalOpen(false);
    setGoogleModalOpen(false);
    setScreen('app');
    showToast(message || `Welcome back, ${userObj.name || 'there'}!`);

    await Promise.all([loadQuestions(), loadScheduler()]);
    return true;
  }, [loadQuestions, loadScheduler, showToast]);

  // Auth actions
  const login = useCallback(async (email, password) => {
    showToast('Signing in to MongoDB Atlas...');
    const res = await auth.login({ email, password });
    if (!res.success || !res.data) {
      showToast(res.error || 'Invalid email or password.');
      return false;
    }

    return await completeAuthSession(res.data, {}, `Welcome back, ${res.data.name || 'there'}!`);
  }, [completeAuthSession, showToast]);

  const register = useCallback(async (userData) => {
    showToast('Creating account in MongoDB Atlas...');
    const res = await auth.register(userData);
    if (!res.success || !res.data) {
      showToast(res.error || 'Registration failed.');
      return false;
    }

    return await completeAuthSession(
      res.data,
      userData,
      `Account created for ${res.data.name || userData.name}! Welcome to Prep Loop.`
    );
  }, [completeAuthSession, showToast]);

  const logout = useCallback(() => {
    auth.logout();
    setCurrentUser(null);
    setQuestionsList([]);
    setScreen('landing');
    showToast('Logged out successfully.');
  }, [showToast]);

  const updateProfile = useCallback(async (profileData) => {
    showToast('Saving profile changes...');
    const res = await auth.updateProfile(profileData);
    if (res.success && res.data) {
      const u = res.data;
      setCurrentUser((prev) => ({
        ...prev,
        ...u,
        id: u._id
      }));
      setProfileModalOpen(false);
      showToast('Profile updated successfully.');
      return true;
    } else {
      showToast(res.error || 'Failed to update profile.');
      return false;
    }
  }, [showToast]);

  // Tab navigation
  const switchTab = useCallback((tabName) => {
    setActiveTab(tabName);
    if (tabName === 'schedule') {
      loadScheduler();
    }
    if (tabName === 'questions') {
      loadQuestions();
    }
  }, [loadScheduler, loadQuestions]);

  // CS Core handlers
  const toggleCompleteTopic = useCallback((topicId) => {
    setCsProgress((prev) => {
      const current = prev[topicId] || {};
      const isCompleted = !current.completed;
      return {
        ...prev,
        [topicId]: {
          ...current,
          completed: isCompleted,
          completedAt: isCompleted ? Date.now() : null
        }
      };
    });
  }, []);

  const toggleBookmarkTopic = useCallback((topicId) => {
    setCsProgress((prev) => {
      const current = prev[topicId] || {};
      const isBookmarked = !current.bookmarked;
      return {
        ...prev,
        [topicId]: {
          ...current,
          bookmarked: isBookmarked
        }
      };
    });
  }, []);

  const saveTopicNotes = useCallback((topicId, notes) => {
    setCsProgress((prev) => {
      const current = prev[topicId] || {};
      return {
        ...prev,
        [topicId]: {
          ...current,
          notes: String(notes || '')
        }
      };
    });
  }, []);

  const linkTopicToSm2 = useCallback((topicId, sm2Id) => {
    setCsProgress((prev) => {
      const current = prev[topicId] || {};
      return {
        ...prev,
        [topicId]: {
          ...current,
          sm2Id,
          lastReviewed: new Date().toISOString().split('T')[0]
        }
      };
    });
  }, []);

  // Modal controls
  const openAuth = useCallback((mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const openFeedback = useCallback((bookingId) => {
    setFeedbackBookingId(bookingId);
    setFeedbackModalOpen(true);
  }, []);

  const closeFeedback = useCallback(() => {
    setFeedbackBookingId(null);
    setFeedbackModalOpen(false);
  }, []);

  const openGoogleModal = useCallback((msg = '') => {
    setGoogleModalMsg(msg);
    setGoogleModalOpen(true);
  }, []);

  const closeGoogleModal = useCallback(() => {
    setGoogleModalOpen(false);
  }, []);

  const value = {
    screen,
    setScreen,
    activeTab,
    switchTab,
    currentUser,
    authLoading,
    theme,
    toggleTheme,
    backendOnline,
    questionsList,
    setQuestionsList,
    loadQuestions,
    slotsList,
    setSlotsList,
    bookingsList,
    setBookingsList,
    loadScheduler,
    csProgress,
    toggleCompleteTopic,
    toggleBookmarkTopic,
    saveTopicNotes,
    linkTopicToSm2,
    login,
    register,
    completeAuthSession,
    logout,
    updateProfile,
    authModalOpen,
    authMode,
    setAuthMode,
    openAuth,
    closeAuth,
    profileModalOpen,
    setProfileModalOpen,
    feedbackModalOpen,
    feedbackBookingId,
    openFeedback,
    closeFeedback,
    googleModalOpen,
    googleModalMsg,
    openGoogleModal,
    closeGoogleModal,
    googlePendingAuth,
    setGooglePendingAuth,
    GOOGLE_CLIENT_ID
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
