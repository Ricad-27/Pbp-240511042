import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock3, Flame, Heart, Moon, ShieldAlert, Utensils, Dumbbell, Droplets, Activity } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { ACTIVITY_FACTORS, estimateDailyCalories, formatDate, parseBirthDateAge } from '../utils/bmi';

const DIET_PRINCIPLES = [
  { title: 'Isi Piringku', icon: Utensils, text: 'Separuh piring diisi sayur dan buah, separuh lainnya makanan pokok dan lauk pauk.' },
  { title: 'Batasi Gula, Garam, Lemak', icon: Heart, text: 'Perhatikan konsumsi gula, garam, dan minyak setiap hari serta batasi makanan tinggi gula.' },
  { title: 'Cukup Air Putih', icon: Droplets, text: 'Minum air putih secara teratur dan batasi minuman manis.' },
  { title: 'Makan Teratur', icon: Clock3, text: 'Tiga kali makan utama dan satu hingga dua camilan sehat. Jangan melewatkan sarapan.' }
];
const GAIN_PRINCIPLES = [
  { title: 'Makan Lebih Sering', icon: Clock3, text: 'Tiga kali makan utama ditambah dua hingga tiga camilan bergizi, dengan jarak sekitar 2–3 jam.' },
  { title: 'Pilih Makanan Padat Gizi', icon: Heart, text: 'Utamakan alpukat, kacang-kacangan, telur, susu, ikan, dan sumber protein lainnya.' },
  { title: 'Latihan Beban', icon: Dumbbell, text: 'Latihan beban membantu membangun massa otot. Naikkan beban atau repetisi secara bertahap.' },
  { title: 'Tidur dan Pemulihan', icon: Moon, text: 'Tidur cukup dan beri jeda pemulihan di antara sesi latihan untuk kelompok otot yang sama.' }
];
const DIET_PHASES = [
  ['Minggu 1–2', 'Adaptasi', 'Catat makanan, kurangi minuman manis dan gorengan.', 'Jalan cepat 20 menit, 4 kali seminggu.'],
  ['Minggu 3–6', 'Pembentukan Kebiasaan', 'Terapkan Isi Piringku dan atur porsi makan.', 'Kardio 30 menit, 3 kali, plus latihan kekuatan.'],
  ['Minggu 7–10', 'Penguatan', 'Perbanyak protein tanpa lemak dan serat.', 'Naikkan durasi kardio secara bertahap.'],
  ['Minggu 11–12', 'Stabilisasi', 'Sesuaikan porsi untuk mempertahankan berat stabil.', 'Pertahankan rutinitas dan evaluasi BMI.']
];
const GAIN_PHASES = [
  ['Minggu 1–2', 'Adaptasi', 'Tambah satu camilan bergizi dan habiskan porsi makan utama.', 'Jalan santai dan latihan beban tubuh ringan 2 kali.'],
  ['Minggu 3–6', 'Penambahan Asupan', 'Tambah asupan secara bertahap melalui porsi dan camilan padat gizi.', 'Latihan beban 3 kali seminggu.'],
  ['Minggu 7–10', 'Penguatan Otot', 'Pastikan protein tersedia pada setiap waktu makan.', 'Naikkan beban atau repetisi sedikit demi sedikit.'],
  ['Minggu 11–12', 'Evaluasi', 'Bandingkan berat dan BMI, lalu sesuaikan porsi.', 'Pertahankan rutinitas setelah target tercapai.']
];
const DIET_MENU = [
  ['Sarapan', 'Nasi setengah centong, telur rebus, tumis sayur, segelas air putih.'],
  ['Camilan pagi', 'Satu buah pisang atau pepaya potong.'],
  ['Makan siang', 'Nasi satu centong, ikan atau ayam panggang, sayur bening, lalapan, buah.'],
  ['Camilan sore', 'Yoghurt tawar atau kacang rebus segenggam.'],
  ['Makan malam', 'Pepes ikan, tempe bakar, sayur tumis, nasi setengah centong.']
];
const GAIN_MENU = [
  ['Sarapan', 'Nasi satu setengah centong, telur dadar, tempe, segelas susu.'],
  ['Camilan pagi', 'Roti gandum selai kacang dan satu buah pisang.'],
  ['Makan siang', 'Nasi, ayam atau ikan, tumis sayur, tahu, dan buah.'],
  ['Camilan sore', 'Jus alpukat dengan susu atau bubur kacang hijau.'],
  ['Makan malam', 'Nasi, daging atau ikan, tempe, dan sayur bening.'],
  ['Sebelum tidur', 'Segelas susu hangat dan sepotong roti atau segenggam kacang.']
];
const DIET_ACTIVITY = [['Senin', 'Jalan cepat', '30 menit'], ['Selasa', 'Latihan kekuatan (squat, push-up, plank)', '25 menit'], ['Rabu', 'Peregangan dan istirahat aktif', '15 menit'], ['Kamis', 'Bersepeda atau jogging ringan', '30 menit'], ['Jumat', 'Latihan kekuatan (lunge, sit-up, plank)', '25 menit'], ['Sabtu', 'Aktivitas rekreasi', '45 menit'], ['Minggu', 'Istirahat', '—']];
const GAIN_ACTIVITY = [['Senin', 'Beban tubuh bagian atas', '40 menit'], ['Selasa', 'Jalan santai', '20 menit'], ['Rabu', 'Beban tubuh bagian bawah', '40 menit'], ['Kamis', 'Peregangan dan istirahat', '15 menit'], ['Jumat', 'Latihan beban seluruh tubuh', '40 menit'], ['Sabtu', 'Aktivitas ringan', '30 menit'], ['Minggu', 'Istirahat', '—']];

export default function Programs() {
  const location = useLocation();
  const type = location.pathname === '/gemuk' ? 'gemuk' : 'diet';
  const isGain = type === 'gemuk';
  const { activeUser, logs, program, startProgram, notify } = useApp();
  const navigate = useNavigate();
  const latestWeight = logs.at(-1)?.weight ?? activeUser.startWeight;
  const [activity, setActivity] = useState(1.2);
  const [started, setStarted] = useState(false);
  const estimate = useMemo(() => estimateDailyCalories(activeUser, latestWeight, Number(activity), type), [activeUser, latestWeight, activity, type]);
  const age = activeUser.birthDate ? parseBirthDateAge(activeUser.birthDate) : null;
  const principles = isGain ? GAIN_PRINCIPLES : DIET_PRINCIPLES;
  const phases = isGain ? GAIN_PHASES : DIET_PHASES;
  const menu = isGain ? GAIN_MENU : DIET_MENU;
  const schedule = isGain ? GAIN_ACTIVITY : DIET_ACTIVITY;
  const active = program?.type === type && program.status === 'active';

  async function activate() {
    try {
      await startProgram(type);
      setStarted(true);
      window.setTimeout(() => navigate('/dashboard'), 450);
    } catch (error) {
      notify(error.message);
    }
  }

  return <PageContainer className="program-page">
    <div className="calorie-panel" aria-labelledby="calorie-personal-title">
      <div className="calorie-panel-head"><div><span className="eyebrow">Personalisasi</span><h2 id="calorie-personal-title">Kebutuhan Kalori & Panduan Usia</h2><p>Dihitung otomatis berdasarkan data profil dan faktor aktivitas Anda.</p></div><Flame size={26}/></div>
      {!age && <p className="form-info">Tanggal lahir dan jenis kelamin belum lengkap. <Link className="link" to="/profil">Lengkapi di Profil Saya</Link> agar estimasi kebutuhan kalori lebih personal.</p>}
      <div className="calorie-personal-grid"><div><label className="form-label" htmlFor="activity-factor">Faktor Aktivitas Harian</label><select id="activity-factor" className="input-field plain" value={activity} onChange={e => setActivity(e.target.value)}>{ACTIVITY_FACTORS.map(item => <option key={item.value} value={item.value}>{item.label} (×{item.value})</option>)}</select></div><div className="calorie-estimate"><div><small>Estimasi BMR</small><strong>{estimate.bmr.toLocaleString('id-ID')} kkal</strong></div><div><small>Estimasi kebutuhan harian</small><strong>{estimate.tdee.toLocaleString('id-ID')} kkal</strong></div><div><small>Target {isGain ? 'penambahan' : 'harian'}</small><strong>{estimate.goal.toLocaleString('id-ID')} kkal</strong></div></div></div>
    </div>

    <section className={`hero ${isGain ? 'hero-gain' : ''}`} aria-labelledby="program-title">
      <span className="tag">{isGain ? 'Untuk BMI di bawah 18.5' : 'Untuk BMI di atas 25.0'}</span>
      <h1 id="program-title">{isGain ? 'Program Penggemuk Badan 12 Minggu' : 'Program Diet 12 Minggu'}</h1>
      <p>{isGain ? 'Menambah berat badan secara sehat lewat makanan padat gizi, pola makan teratur, dan latihan beban untuk membentuk massa otot.' : 'Menurunkan berat badan secara bertahap dengan pola makan seimbang dan aktivitas fisik rutin, mengacu pada pedoman gizi seimbang.'}</p>
      <div className="hero-grid"><div><div className="k">Laju {isGain ? 'kenaikan' : 'penurunan'}</div><div className="v">0,25–0,5 kg / minggu</div></div><div><div className="k">{isGain ? 'Tambahan' : 'Pengurangan'} asupan</div><div className="v">300–500 kkal / hari</div></div><div><div className="k">{isGain ? 'Latihan beban' : 'Aktivitas fisik'}</div><div className="v">{isGain ? '3 kali / minggu' : 'Min. 150 menit / minggu'}</div></div><div><div className="k">Istirahat</div><div className="v">Tidur 7–9 jam / hari</div></div></div>
      {active && <div className="active-program-label"><CheckCircle2 size={17}/> Program ini sedang aktif sejak {formatDate(program.startedAt)}.</div>}
    </section>

    <section aria-labelledby="principle-title"><h2 className="section-title" id="principle-title">{isGain ? 'Prinsip Menambah Berat Badan' : 'Prinsip Makan Sehari-hari'}</h2><div className="card-grid">{principles.map((item, index) => { const Icon = item.icon; return <article className="info-card" key={item.title}><div className="icon-box"><Icon size={18}/></div><h3>{item.title}</h3><p>{item.text}</p></article>; })}</div></section>

    <section aria-labelledby="phase-title"><h2 className="section-title" id="phase-title">Tahapan Program</h2><div className="phase-grid">{phases.map((phase, index) => <article className="phase-card" key={phase[0]}><div className="phase-top"><span className="tag-light">{phase[0]}</span><strong>{index + 1}</strong></div><h3>{phase[1]}</h3><p><b>Makan:</b> {phase[2]}</p><p><b>Gerak:</b> {phase[3]}</p></article>)}</div></section>

    <div className="program-detail-grid"><section className="panel" aria-labelledby="menu-title"><h2 id="menu-title">Contoh Menu Sehari</h2><p className="panel-description">Sesuaikan porsi dengan kebutuhan dan bahan yang tersedia.</p><div className="plan-list">{menu.map(row => <div className="plan-row" key={row[0]}><strong>{row[0]}</strong><span>{row[1]}</span></div>)}</div></section>
      <section className="panel" aria-labelledby="activity-title"><h2 id="activity-title">Jadwal Aktivitas Mingguan</h2><p className="panel-description">Contoh jadwal untuk fase pembentukan kebiasaan.</p><div className="plan-list">{schedule.map(row => <div className="plan-row" key={row[0]}><strong>{row[0]}</strong><span>{row[1]}</span><small>{row[2]}</small></div>)}</div></section></div>

    <section className="safety"><ShieldAlert size={20}/><div><strong>Catatan keselamatan</strong><p>Program ini merupakan panduan umum dan bukan pengganti saran tenaga kesehatan. Konsultasikan dengan dokter atau ahli gizi jika memiliki kondisi kesehatan tertentu. Hindari perubahan pola makan secara ekstrem.</p></div></section>
    <div className="program-actions"><Link to="/dashboard" className="btn btn-secondary"><ArrowLeft size={16}/> Kembali ke Dashboard</Link><button className="btn btn-primary" type="button" onClick={activate} disabled={active || started}>{active ? 'Program Sedang Aktif' : started ? 'Program Diaktifkan' : isGain ? 'Mulai Program Penggemuk Ini' : 'Mulai Program Diet Ini'}</button></div>
    <div className="program-switch"><Link to={isGain ? '/diet' : '/gemuk'}>Lihat {isGain ? 'Program Diet' : 'Program Penggemuk Badan'} <ArrowLeft className="switch-arrow" size={15}/></Link></div>
  </PageContainer>;
}
