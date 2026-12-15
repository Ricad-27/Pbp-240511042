import { useState } from 'react';
import { Activity, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Field } from '../components/Layout';

function AuthHeader({ title, subtitle }) {
  return <header className="header"><div className="logo-box"><Activity size={25} color="white"/></div><span className="badge">Standar Kemenkes RI</span><h1>{title}</h1><p>{subtitle}</p></header>;
}

export function Login() {
  const { login } = useApp(); const navigate = useNavigate(); const location = useLocation();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [show, setShow] = useState(false); const [error, setError] = useState(''); const [remember, setRemember] = useState(true);
  async function submit(event) { event.preventDefault(); setError(''); try { await login(email, password, remember); navigate(location.state?.from || '/dashboard', { replace: true }); } catch (err) { setError(err.message); } }
  return <main id="main-content" className="view-center"><section className="calculator-card" aria-labelledby="login-title">
    <AuthHeader title="Masuk ke Akun Anda" subtitle="Pantau perkembangan berat badan dan program sehat Anda."/>
    <form onSubmit={submit} noValidate>
      {error && <div className="form-error visible" role="alert">{error}</div>}
      <Field id="login-email" label="Email"><input className="input-field plain" id="login-email" type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={e => setEmail(e.target.value)} required/></Field>
      <Field id="login-password" label="Password"><div className="input-wrapper"><input className="input-field" id="login-password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={e => setPassword(e.target.value)} required/><button className="icon-btn password-toggle" type="button" onClick={() => setShow(v => !v)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={show}>{show ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div></Field>
      <div className="row-between remember-row"><label className="check-label"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Ingat saya</label><Link className="link" to="/lupa">Lupa password?</Link></div>
      <div className="button-group"><button className="btn btn-primary btn-block" type="submit">Masuk</button></div>
    </form>
    <p className="switch-line">Belum punya akun? <Link className="link" to="/daftar">Buat akun baru</Link></p>
    <p className="demo-note">Akun diverifikasi oleh backend dan sesi login dikelola melalui cookie yang aman.</p>
  </section></main>;
}

export function Register() {
  const { register } = useApp(); const navigate = useNavigate(); const location = useLocation();
  const prefill = location.state?.prefill || {};
  const [form, setForm] = useState({ name: '', email: '', birthDate: '', gender: '', weight: prefill.weight || '', heightCm: prefill.heightCm || '', password: '', passwordConfirm: '', terms: false });
  const [error, setError] = useState(''); const [show, setShow] = useState(false);
  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  async function submit(event) { event.preventDefault(); setError(''); try { await register(form); navigate('/dashboard', { replace: true }); } catch (err) { setError(err.message); } }
  return <main id="main-content" className="view-center"><section className="calculator-card register-card">
    <AuthHeader title="Buat Akun Baru" subtitle="Mulai catat berat badan dan dapatkan program yang sesuai dengan kondisi Anda."/>
    <form onSubmit={submit} noValidate>
      {prefill.weight && <div className="form-info" role="status">Berat ({prefill.weight} kg) dan tinggi ({prefill.heightCm} cm) dari kalkulator sudah diisi otomatis.</div>}
      {error && <div className="form-error visible" role="alert">{error}</div>}
      <Field id="reg-name" label="Nama lengkap"><input className="input-field plain" id="reg-name" value={form.name} onChange={e => set('name', e.target.value)} autoComplete="name" required placeholder="Nama Anda"/></Field>
      <Field id="reg-email" label="Email"><input className="input-field plain" id="reg-email" type="email" value={form.email} onChange={e => set('email', e.target.value)} autoComplete="email" required placeholder="nama@email.com"/></Field>
      <div className="grid-2">
        <Field id="reg-dob" label="Tanggal lahir"><input className="input-field plain" id="reg-dob" type="date" value={form.birthDate} onChange={e => set('birthDate', e.target.value)} max={new Date().toISOString().slice(0, 10)}/></Field>
        <Field id="reg-gender" label="Jenis kelamin"><select className="input-field plain" id="reg-gender" value={form.gender} onChange={e => set('gender', e.target.value)}><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></Field>
      </div>
      <div className="grid-2">
        <Field id="reg-weight" label="Berat badan (kg)"><input className="input-field plain" id="reg-weight" type="number" min="10" max="350" step="0.1" value={form.weight} onChange={e => set('weight', e.target.value)} required placeholder="65"/></Field>
        <Field id="reg-height" label="Tinggi badan (cm)"><input className="input-field plain" id="reg-height" type="number" min="50" max="250" step="0.5" value={form.heightCm} onChange={e => set('heightCm', e.target.value)} required placeholder="170"/></Field>
      </div>
      <Field id="reg-password" label="Password"><div className="input-wrapper"><input className="input-field" id="reg-password" type={show ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={form.password} onChange={e => set('password', e.target.value)} required placeholder="Minimal 8 karakter"/><button className="icon-btn password-toggle" type="button" onClick={() => setShow(v => !v)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={show}>{show ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div><div className="password-meter"><span className={form.password.length >= 8 ? 'on' : ''}/><span className={form.password.length >= 10 ? 'on' : ''}/><span className={/[A-Z]/.test(form.password) && /\d/.test(form.password) ? 'on' : ''}/><small>{form.password.length < 8 ? 'Lemah' : form.password.length < 10 ? 'Cukup kuat' : 'Kuat'}</small></div></Field>
      <Field id="reg-password2" label="Konfirmasi password"><input className="input-field plain" id="reg-password2" type="password" autoComplete="new-password" value={form.passwordConfirm} onChange={e => set('passwordConfirm', e.target.value)} required placeholder="Ulangi password"/></Field>
      <label className="check-label terms-label"><input type="checkbox" checked={form.terms} onChange={e => set('terms', e.target.checked)}/> Saya menyetujui Syarat dan Ketentuan serta Kebijakan Privasi.</label>
      <div className="button-group"><button className="btn btn-primary btn-block" type="submit">Daftar</button></div>
    </form>
    <p className="switch-line">Sudah punya akun? <Link className="link" to="/masuk">Masuk</Link></p>
    <p className="demo-note">Password diproses dan disimpan dalam bentuk hash oleh backend. Jangan gunakan password yang sama dengan akun penting lainnya.</p>
  </section></main>;
}

export function ForgotPassword() {
  return <main id="main-content" className="view-center"><section className="calculator-card"><Link className="back-link" to="/masuk"><ArrowLeft size={16}/> Kembali ke halaman masuk</Link><AuthHeader title="Lupa Password?" subtitle="Pemulihan password melalui email belum tersedia."/><div className="form-info">Fitur ini belum diaktifkan karena membutuhkan layanan email dan token verifikasi yang aman. Hubungi pengelola aplikasi untuk bantuan selama tahap pengembangan.</div><p className="switch-line">Ingat password Anda? <Link className="link" to="/masuk">Masuk</Link></p></section></main>;
}
