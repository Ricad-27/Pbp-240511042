import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, clearCsrfToken } from '../services/apiClient';
import { todayISO } from '../utils/bmi';

const AppContext = createContext(null);

const EMPTY_DATA = {
  user: null,
  logs: [],
  calories: [],
  program: null,
  habits: {}
};

export function AppProvider({ children }) {
  const [data, setData] = useState(EMPTY_DATA);
  const [toast, setToast] = useState('');
  const [initializing, setInitializing] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2800);
  }, []);

  const loadPrivateData = useCallback(async () => {
    const [profileResult, weightResult, calorieResult, programResult, habitResult] = await Promise.all([
      apiRequest('/users/me'),
      apiRequest('/weight-logs'),
      apiRequest('/calorie-logs'),
      apiRequest('/programs/current'),
      apiRequest(`/habits/today?date=${todayISO()}`)
    ]);
    const next = {
      user: profileResult.user,
      logs: (weightResult.logs || []).slice().sort((a, b) => a.date.localeCompare(b.date)),
      calories: calorieResult.logs || [],
      program: programResult.program || null,
      habits: habitResult.habits || {}
    };
    setData(next);
    return next;
  }, []);

  useEffect(() => {
    let mounted = true;
    async function initialize() {
      setInitializing(true);
      try {
        await apiRequest('/auth/csrf');
        const session = await apiRequest('/auth/session');
        if (!mounted) return;
        if (session.authenticated) await loadPrivateData();
        else setData(EMPTY_DATA);
        if (mounted) setBackendAvailable(true);
      } catch (error) {
        if (mounted) {
          setData(EMPTY_DATA);
          setBackendAvailable(false);
        }
      } finally {
        if (mounted) setInitializing(false);
      }
    }
    initialize();
    return () => { mounted = false; };
  }, [loadPrivateData]);

  const activeUser = data.user;
  const logs = data.logs;
  const calories = data.calories;
  const program = data.program;
  const habits = data.habits;

  const register = useCallback(async (payload) => {
    const email = String(payload.email || '').trim().toLowerCase();
    if (!String(payload.name || '').trim()) throw new Error('Nama lengkap wajib diisi.');
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Format email belum benar.');
    if (payload.password !== payload.passwordConfirm) throw new Error('Konfirmasi password tidak sama.');
    if (!payload.terms) throw new Error('Persetujuan syarat dan ketentuan wajib dicentang.');
    await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: payload.name, email, password: payload.password,
        passwordConfirm: payload.passwordConfirm,
        birthDate: payload.birthDate || '', gender: payload.gender || '',
        heightCm: Number(payload.heightCm), weight: Number(payload.weight),
        targetWeight: payload.targetWeight ? Number(payload.targetWeight) : Number(payload.weight),
        terms: Boolean(payload.terms)
      }
    });
    await loadPrivateData();
    notify('Akun berhasil dibuat. Selamat datang!');
    return true;
  }, [loadPrivateData, notify]);

  const login = useCallback(async (emailInput, password, remember = true) => {
    const email = String(emailInput || '').trim().toLowerCase();
    await apiRequest('/auth/login', { method: 'POST', body: { email, password, remember } });
    await loadPrivateData();
    notify('Berhasil masuk. Selamat datang kembali!');
    return true;
  }, [loadPrivateData, notify]);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', body: {} });
    } finally {
      clearCsrfToken();
      setData(EMPTY_DATA);
      notify('Anda sudah keluar.');
    }
  }, [notify]);

  const saveWeight = useCallback(async ({ id, date, weight, note = '' }) => {
    if (!activeUser) throw new Error('Silakan masuk terlebih dahulu.');
    const numericWeight = Number(weight);
    if (!Number.isFinite(numericWeight) || numericWeight < 10 || numericWeight > 350) throw new Error('Berat badan harus antara 10–350 kg.');
    await apiRequest(id ? `/weight-logs/${id}` : '/weight-logs', {
      method: id ? 'PUT' : 'POST',
      body: { date, weight: numericWeight, note: String(note || '').trim() }
    });
    await loadPrivateData();
    notify(id ? 'Catatan penimbangan diperbarui.' : 'Berat badan berhasil disimpan.');
  }, [activeUser, loadPrivateData, notify]);

  const deleteWeight = useCallback(async (id) => {
    if (!activeUser) throw new Error('Silakan masuk terlebih dahulu.');
    await apiRequest(`/weight-logs/${id}`, { method: 'DELETE' });
    await loadPrivateData();
    notify('Catatan penimbangan dihapus.');
  }, [activeUser, loadPrivateData, notify]);

  const updateTarget = useCallback(async (value) => {
    const targetWeight = Number(value);
    if (!Number.isFinite(targetWeight) || targetWeight < 10 || targetWeight > 350) throw new Error('Target berat harus antara 10–350 kg.');
    const result = await apiRequest('/users/me', { method: 'PATCH', body: { targetWeight } });
    setData(previous => ({ ...previous, user: result.user }));
    notify('Target berat berhasil diperbarui.');
  }, [notify]);

  const updateProfile = useCallback(async (payload) => {
    const result = await apiRequest('/users/me', {
      method: 'PATCH',
      body: {
        name: payload.name, bio: payload.bio, birthDate: payload.birthDate,
        gender: payload.gender, heightCm: Number(payload.heightCm),
        weight: Number(payload.weight), targetWeight: Number(payload.targetWeight),
        weightMode: payload.weightMode
      }
    });
    setData(previous => ({ ...previous, user: result.user }));
    await loadPrivateData();
    notify('Profil berhasil diperbarui.');
  }, [loadPrivateData, notify]);

  const addCalorie = useCallback(async ({ mealTime, foodName, calories: kcal }) => {
    if (!String(foodName || '').trim() || !Number.isFinite(Number(kcal)) || Number(kcal) < 1 || Number(kcal) > 5000) {
      throw new Error('Nama makanan dan kalori harus diisi dengan benar.');
    }
    const result = await apiRequest('/calorie-logs', {
      method: 'POST', body: { mealTime, foodName: String(foodName).trim(), calories: Number(kcal) }
    });
    setData(previous => ({ ...previous, calories: [...previous.calories, result.log] }));
    notify('Catatan makanan ditambahkan.');
  }, [notify]);

  const deleteCalorie = useCallback(async (id) => {
    await apiRequest(`/calorie-logs/${id}`, { method: 'DELETE' });
    setData(previous => ({ ...previous, calories: previous.calories.filter(row => row.id !== id) }));
    notify('Catatan makanan dihapus.');
  }, [notify]);

  const toggleHabit = useCallback(async (key, checked) => {
    const result = await apiRequest('/habits', {
      method: 'PUT', body: { habitKey: key, checked, date: todayISO() }
    });
    setData(previous => ({ ...previous, habits: result.habits || {} }));
  }, []);

  const startProgram = useCallback(async (type) => {
    const result = await apiRequest('/programs', { method: 'POST', body: { type } });
    setData(previous => ({ ...previous, program: result.program }));
    notify(type === 'diet' ? 'Program Diet berhasil diaktifkan.' : 'Program Penggemuk berhasil diaktifkan.');
    return result.program;
  }, [notify]);

  const updateCalorieTarget = useCallback(async (value) => {
    const calorieTarget = Number(value);
    if (!Number.isFinite(calorieTarget) || calorieTarget < 800 || calorieTarget > 6000) throw new Error('Target kalori harus antara 800–6000 kkal.');
    const result = await apiRequest('/users/me', { method: 'PATCH', body: { calorieTarget } });
    setData(previous => ({ ...previous, user: result.user }));
    notify('Target kalori berhasil diperbarui.');
  }, [notify]);

  const value = {
    activeUser, logs, calories, program, habits, toast, notify,
    initializing, backendAvailable,
    register, login, logout, saveWeight, deleteWeight, updateTarget,
    updateProfile, addCalorie, deleteCalorie, toggleHabit, startProgram,
    updateCalorieTarget, reloadData: loadPrivateData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp harus digunakan di dalam AppProvider.');
  return context;
}
