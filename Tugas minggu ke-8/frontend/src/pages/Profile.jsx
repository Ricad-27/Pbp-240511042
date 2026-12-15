import { useMemo, useState } from 'react';
import { ArrowLeft, Save, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Field, PageContainer, PageHeading } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { calculateBMI, classifyBmi, formatNumber, parseBirthDateAge } from '../utils/bmi';

export default function Profile() {
  const { activeUser, logs, updateProfile, notify } = useApp();
  const latest = logs.at(-1);
  const [form, setForm] = useState({ name: activeUser.name, bio: activeUser.bio || '', birthDate: activeUser.birthDate || '', gender: activeUser.gender || '', heightCm: activeUser.heightCm, weight: latest?.weight ?? activeUser.startWeight, targetWeight: activeUser.targetWeight, weightMode: 'latest' });
  const [error, setError] = useState('');
  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const preview = useMemo(() => {
    try { return calculateBMI(form.weight, form.heightCm, { birthDate: form.birthDate, gender: form.gender }); } catch { return null; }
  }, [form.weight, form.heightCm, form.birthDate, form.gender]);
  const age = form.birthDate ? parseBirthDateAge(form.birthDate) : null;
  async function submit(event) { event.preventDefault(); setError(''); try { await updateProfile(form); } catch (err) { setError(err.message); } }

  return <PageContainer className="profile-page">
    <PageHeading title="Profil Saya" description="Perbarui identitas akun, tujuan kesehatan, dan data fisik Anda." action={<Link to="/dashboard" className="btn btn-secondary"><ArrowLeft size={16}/> Kembali ke Dashboard</Link>}/>
    <form className="profile-layout" onSubmit={submit} noValidate>
      <div className="profile-fields">
        <section className="panel" aria-labelledby="profile-identity-title"><h2 id="profile-identity-title">Identitas & Tujuan Kesehatan</h2><p className="panel-description">Nama dan deskripsi akan ditampilkan pada Dashboard.</p>
          <Field id="profile-name" label="Nama lengkap"><input id="profile-name" className="input-field plain" value={form.name} onChange={e => set('name', e.target.value)} required/></Field>
          <Field id="profile-bio" label="Deskripsi / Bio Tujuan Kesehatan (opsional)"><textarea id="profile-bio" className="input-field plain" rows="3" maxLength="500" value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Ceritakan tujuan kesehatan Anda"/><small className="field-hint">{form.bio.length}/500 karakter</small></Field>
        </section>
        <section className="panel" aria-labelledby="profile-physical-title"><h2 id="profile-physical-title">Data Fisik & Koreksi Berat Badan</h2><p className="panel-description">Data ini digunakan untuk menghitung BMI dan kebutuhan kalori.</p>
          <div className="grid-2"><Field id="profile-dob" label="Tanggal lahir"><input id="profile-dob" className="input-field plain" type="date" max={new Date().toISOString().slice(0, 10)} value={form.birthDate} onChange={e => set('birthDate', e.target.value)}/></Field><Field id="profile-gender" label="Jenis kelamin"><select id="profile-gender" className="input-field plain" value={form.gender} onChange={e => set('gender', e.target.value)}><option value="">Pilih jenis kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></Field></div>
          <div className="grid-2"><Field id="profile-weight" label="Berat badan (kg)"><input id="profile-weight" className="input-field plain" type="number" min="10" max="350" step="0.1" value={form.weight} onChange={e => set('weight', e.target.value)} required/></Field><Field id="profile-height" label="Tinggi badan (cm)"><input id="profile-height" className="input-field plain" type="number" min="50" max="250" step="0.5" value={form.heightCm} onChange={e => set('heightCm', e.target.value)} required/></Field></div>
          <div className="form-group"><span className="form-label">Cara menyimpan perubahan berat badan</span><label className="radio-card"><input type="radio" name="weightMode" value="latest" checked={form.weightMode === 'latest'} onChange={e => set('weightMode', e.target.value)}/><span><strong>Simpan sebagai Berat Badan Terbaru</strong><small>Menambah atau memperbarui catatan penimbangan hari ini.</small></span></label><label className="radio-card"><input type="radio" name="weightMode" value="initial" checked={form.weightMode === 'initial'} onChange={e => set('weightMode', e.target.value)}/><span><strong>Koreksi Berat Badan Awal</strong><small>Memperbaiki catatan penimbangan pertama dan menghitung ulang titik awal grafik.</small></span></label></div>
          <Field id="profile-target" label="Target berat badan (kg)"><input id="profile-target" className="input-field plain" type="number" min="10" max="350" step="0.1" value={form.targetWeight} onChange={e => set('targetWeight', e.target.value)}/></Field>
        </section>
        {error && <div className="form-error visible" role="alert">{error}</div>}
        <div className="button-group"><Link to="/dashboard" className="btn btn-secondary">Batal</Link><button className="btn btn-primary" type="submit"><Save size={17}/> Simpan Perubahan Profil</button></div>
      </div>
      <aside className="profile-aside">
        <section className="stat-card tint" aria-labelledby="preview-title"><h2 id="preview-title">Pratinjau Perhitungan BMI</h2>{preview ? <><div className="profile-bmi-value">{formatNumber(preview.bmi)} <small>kg/m²</small></div><span className="pill" style={{ background: preview.category.bg, color: preview.category.fg, borderColor: preview.category.bd }}>{preview.category.name}</span><div className="profile-preview-row"><span>Rentang ideal</span><strong>{preview.idealMin}–{preview.idealMax} kg</strong></div><div className="profile-preview-row"><span>Sisa ke target</span><strong>{formatNumber(Math.abs(Number(form.targetWeight) - Number(form.weight)))} kg</strong></div></> : <p className="muted-text">Masukkan data berat dan tinggi yang valid untuk melihat pratinjau.</p>}</section>
        <section className="panel"><h2><UserRound size={18}/> Catatan Profil</h2><p className="panel-description">{age ? `Usia terdeteksi ${age.years} tahun (${age.groupLabel}).` : 'Tanggal lahir belum diisi atau belum valid. Klasifikasi khusus anak/remaja tidak dapat dihitung.'}</p><p className="small-note">Setelah disimpan, profil, BMI, rentang berat ideal, grafik, progres target, dan estimasi kalori akan mengikuti data terbaru.</p></section>
      </aside>
    </form>
  </PageContainer>;
}
