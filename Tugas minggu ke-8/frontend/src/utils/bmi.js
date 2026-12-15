// Perhitungan BMI dan klasifikasi multi-usia mengikuti logika pada arsip revisi BMI.
export const WHO_LMS = {
  L: {
    5: [-0.7150, 15.2700, 0.08400], 6: [-0.9920, 15.3100, 0.08700],
    7: [-1.2460, 15.4800, 0.09100], 8: [-1.4670, 15.8200, 0.09500],
    9: [-1.6210, 16.1000, 0.10100], 10: [-1.7410, 16.4400, 0.10600],
    11: [-1.7862, 16.9392, 0.11070], 12: [-1.7751, 17.5334, 0.11522],
    13: [-1.7168, 18.2330, 0.11898], 14: [-1.6211, 19.0050, 0.12191],
    15: [-1.4961, 19.7744, 0.12412], 16: [-1.3529, 20.4951, 0.12579],
    17: [-1.1962, 21.1423, 0.12715], 18: [-1.0260, 21.7077, 0.12836],
    19: [-0.8419, 22.1883, 0.12948]
  },
  P: {
    5: [-1.1352, 15.2536, 0.10444], 6: [-1.1963, 15.3006, 0.10609],
    7: [-1.2693, 15.4211, 0.10792], 8: [-1.3340, 15.6322, 0.11029],
    9: [-1.3787, 15.9407, 0.11326], 10: [-1.3976, 16.3571, 0.11677],
    11: [-1.3857, 16.8901, 0.12059], 12: [-1.3411, 17.5255, 0.12437],
    13: [-1.2638, 18.2238, 0.12781], 14: [-1.1610, 18.9272, 0.13063],
    15: [-1.0418, 19.5855, 0.13271], 16: [-0.9161, 20.1581, 0.13423],
    17: [-0.7923, 20.6276, 0.13540], 18: [-0.6766, 20.9922, 0.13636],
    19: [-0.5735, 21.2673, 0.13718]
  }
};

export function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function parseBirthDateAge(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const dob = new Date(y, m - 1, d);
  if (dob.getFullYear() !== y || dob.getMonth() !== m - 1 || dob.getDate() !== d) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (dob > today) return null;
  let years = today.getFullYear() - y;
  let months = today.getMonth() - (m - 1);
  if (today.getDate() < d) months -= 1;
  if (months < 0) { years -= 1; months += 12; }
  if (years < 5 || years > 120) return null;
  const floatYears = years + months / 12;
  const group = years <= 12 ? 'anak' : years <= 18 ? 'remaja' : 'dewasa';
  const groupLabel = group === 'anak' ? 'Anak (5–12 tahun)' : group === 'remaja' ? 'Remaja (13–18 tahun)' : 'Dewasa (≥ 19 tahun)';
  return { years, floatYears, group, groupLabel };
}

export function interpolateLms(ageFloat, gender) {
  const sex = gender === 'P' ? 'P' : 'L';
  const clamped = Math.max(5, Math.min(19, ageFloat));
  const low = Math.floor(clamped);
  const high = Math.min(19, low + 1);
  const frac = clamped - low;
  const a = WHO_LMS[sex][low];
  const b = WHO_LMS[sex][high];
  return a.map((value, i) => value + (b[i] - value) * frac);
}

export function getKemenkesCategory(bmi) {
  if (bmi < 17) return { id: 'sangat-kurus', name: 'Sangat Kurus', desc: 'Kekurangan berat badan tingkat berat. Dianjurkan meningkatkan asupan nutrisi padat gizi dan berkonsultasi dengan ahli gizi.', color: '#0284c7', bg: '#dbeafe', fg: '#1e3a8a', bd: '#0284c7' };
  if (bmi < 18.5) return { id: 'kurus', name: 'Kurus', desc: 'Kekurangan berat badan tingkat ringan. Tambahkan porsi makanan seimbang dan latihan beban untuk membentuk massa otot.', color: '#38bdf8', bg: '#e0f2fe', fg: '#0c4a6e', bd: '#38bdf8' };
  if (bmi <= 25) return { id: 'normal', name: 'Normal / Ideal', desc: 'Berat badan berada pada rentang normal. Pertahankan pola makan seimbang dan aktivitas fisik teratur.', color: '#10b981', bg: '#d1fae5', fg: '#064e3b', bd: '#10b981' };
  if (bmi <= 27) return { id: 'gemuk', name: 'Gemuk', desc: 'Kelebihan berat badan tingkat ringan. Batasi konsumsi gula dan minyak, serta perbanyak aktivitas fisik.', color: '#f59e0b', bg: '#fef3c7', fg: '#78350f', bd: '#f59e0b' };
  return { id: 'obesitas', name: 'Obesitas', desc: 'Kelebihan berat badan tingkat berat. Disarankan berkonsultasi dengan dokter atau ahli gizi untuk program yang aman.', color: '#ef4444', bg: '#fee2e2', fg: '#7f1d1d', bd: '#ef4444' };
}

export function getYouthImtuCategory(bmi, ageFloat, gender) {
  const [L, M, S] = interpolateLms(ageFloat, gender);
  const zScore = (Math.pow(bmi / M, L) - 1) / (L * S);
  const bmiFromZ = z => M * Math.pow(1 + (L * S * z), 1 / L);
  let category;
  if (zScore < -3) category = { id: 'sangat-kurus', name: 'Gizi Buruk', desc: 'IMT/U di bawah -3 SD. Segera konsultasikan dengan dokter atau ahli gizi.', color: '#0284c7', bg: '#dbeafe', fg: '#1e3a8a', bd: '#0284c7' };
  else if (zScore < -2) category = { id: 'kurus', name: 'Gizi Kurang', desc: 'IMT/U antara -3 SD sampai kurang dari -2 SD. Tingkatkan asupan makanan bergizi seimbang.', color: '#38bdf8', bg: '#e0f2fe', fg: '#0c4a6e', bd: '#38bdf8' };
  else if (zScore <= 1) category = { id: 'normal', name: 'Gizi Baik / Normal', desc: 'IMT/U berada dalam rentang sehat untuk usia dan jenis kelamin ini.', color: '#10b981', bg: '#d1fae5', fg: '#064e3b', bd: '#10b981' };
  else if (zScore <= 2) category = { id: 'gemuk', name: 'Gizi Lebih', desc: 'IMT/U di atas +1 SD sampai +2 SD. Fokus pada gizi seimbang dan aktivitas fisik.', color: '#f59e0b', bg: '#fef3c7', fg: '#78350f', bd: '#f59e0b' };
  else category = { id: 'obesitas', name: 'Obesitas', desc: 'IMT/U di atas +2 SD. Konsultasikan dengan dokter anak atau ahli gizi.', color: '#ef4444', bg: '#fee2e2', fg: '#7f1d1d', bd: '#ef4444' };
  return { ...category, zScore, minBmi: bmiFromZ(-2), maxBmi: bmiFromZ(1) };
}

export function classifyBmi(bmi, heightCm, user = {}) {
  const age = user.birthDate ? parseBirthDateAge(user.birthDate) : null;
  const heightM = Number(heightCm) / 100;
  if (age && (age.group === 'anak' || age.group === 'remaja')) {
    const youth = getYouthImtuCategory(bmi, age.floatYears, user.gender || 'L');
    return { ...youth, ageInfo: age, isYouth: true, idealMin: (youth.minBmi * heightM ** 2).toFixed(1), idealMax: (youth.maxBmi * heightM ** 2).toFixed(1), normalBoundLabel: 'batas normal IMT/U -2 SD s.d. +1 SD' };
  }
  const adult = getKemenkesCategory(bmi);
  return { ...adult, ageInfo: age, isYouth: false, idealMin: (18.5 * heightM ** 2).toFixed(1), idealMax: (25 * heightM ** 2).toFixed(1), normalBoundLabel: 'batas normal 18.5–25.0' };
}

export function calculateBMI(weightKg, heightCm, user = {}) {
  const w = Number(weightKg);
  const h = Number(heightCm) / 100;
  if (!Number.isFinite(w) || !Number.isFinite(h) || w < 10 || w > 350 || h < 0.5 || h > 2.5) throw new Error('Masukkan berat 10–350 kg dan tinggi 50–250 cm.');
  const bmi = w / (h * h);
  const category = classifyBmi(bmi, heightCm, user);
  return { bmi, category, idealMin: category.idealMin, idealMax: category.idealMax };
}

export function calculateMifflinStJeor(weightKg, heightCm, ageYears, gender) {
  const offset = gender === 'P' ? -161 : 5;
  return Math.round((10 * weightKg) + (6.25 * heightCm) - (5 * ageYears) + offset);
}

export const ACTIVITY_FACTORS = [
  { value: 1.2, label: 'Sedentari / Jarang olahraga' },
  { value: 1.375, label: 'Aktivitas ringan 1–3x/minggu' },
  { value: 1.55, label: 'Aktivitas sedang 3–5x/minggu' },
  { value: 1.725, label: 'Aktivitas berat 6–7x/minggu' }
];

export function getYouthAkgEstimate(ageYears, gender) {
  const female = gender === 'P';
  if (ageYears <= 6) return { min: 1350, max: 1450 };
  if (ageYears <= 9) return { min: 1600, max: 1700 };
  if (ageYears <= 12) return female ? { min: 1850, max: 1950 } : { min: 1950, max: 2100 };
  if (ageYears <= 15) return female ? { min: 2000, max: 2150 } : { min: 2350, max: 2450 };
  return female ? { min: 2050, max: 2200 } : { min: 2550, max: 2700 };
}

export function estimateDailyCalories(user, weight, activity = 1.375, programType = 'normal') {
  const age = user?.birthDate ? parseBirthDateAge(user.birthDate) : null;
  const years = age?.years ?? 25;
  const gender = user?.gender ?? 'L';
  if (age && age.group !== 'dewasa') {
    const akg = getYouthAkgEstimate(years, gender);
    const mid = Math.round((akg.min + akg.max) / 2);
    const goal = programType === 'gemuk' ? mid + 300 : mid;
    return { bmr: null, tdee: mid, goal, label: `${akg.min.toLocaleString('id-ID')}–${akg.max.toLocaleString('id-ID')} kkal (AKG)` };
  }
  const bmr = calculateMifflinStJeor(Number(weight), Number(user?.heightCm || 165), years, gender);
  const tdee = Math.round(bmr * Number(activity));
  let goal = Math.max(1200, tdee);
  if (programType === 'diet') goal = Math.max(gender === 'P' ? 1200 : 1500, tdee - 400);
  if (programType === 'gemuk') goal = tdee + 400;
  return { bmr, tdee, goal, label: `${goal.toLocaleString('id-ID')} kkal / hari` };
}

export function formatDate(date, withYear = true) {
  if (!date) return '—';
  return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });
}

export function formatNumber(value, decimals = 1) {
  return Number(value || 0).toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
