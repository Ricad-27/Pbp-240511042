import { useMemo, useState } from 'react';
import { ArrowRight, Eye, Info, Save, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { calculateBMI, formatNumber, todayISO } from '../utils/bmi';
import { Field } from '../components/Layout';

export default function Calculator() {
  const { activeUser, saveWeight, notify } = useApp();
  const navigate = useNavigate();
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState(activeUser?.heightCm ? String(activeUser.heightCm) : '');
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});
  const [showReference, setShowReference] = useState(false);
  const [calculatedHeight, setCalculatedHeight] = useState(null);
  const memberHeightMismatch = activeUser && result && Math.abs(Number(height) - Number(activeUser.heightCm)) > 0.1;

  const bmiResult = useMemo(() => result, [result]);

  function calculate(event) {
    event.preventDefault();
    const next = {};
    const w = Number(weight); const h = Number(height);
    if (!weight || !Number.isFinite(w) || w < 10 || w > 350) next.weight = 'Masukkan berat badan antara 10–350 kg.';
    if (!height || !Number.isFinite(h) || h < 50 || h > 250) next.height = 'Masukkan tinggi badan antara 50–250 cm.';
    setErrors(next);
    if (Object.keys(next).length) { setResult(null); return; }
    try { setResult(calculateBMI(w, h, activeUser || {})); setCalculatedHeight(h); }
    catch (error) { setErrors({ general: error.message }); }
  }

  function reset() { setWeight(''); setHeight(activeUser?.heightCm ? String(activeUser.heightCm) : ''); setResult(null); setErrors({}); }

  async function saveResult() {
    if (!result) return;
    if (!activeUser) {
      navigate('/daftar', { state: { prefill: { weight: Number(weight), heightCm: Number(height) } } });
      return;
    }
    if (memberHeightMismatch) { notify('Tinggi badan berbeda dari profil. Perbarui profil sebelum menyimpan hasil ini.'); return; }
    try { await saveWeight({ date: todayISO(), weight: Number(weight), note: 'Disimpan dari kalkulator BMI' }); }
    catch (error) { notify(error.message); }
  }

  return <main id="main-content" className="view-center calculator-view">
    <section className="calculator-card" aria-labelledby="h-kalkulator">
      <header className="header">
        <span className="badge">Standar Kemenkes RI</span>
        <h1 id="h-kalkulator">Kalkulator BMI</h1>
        <p>Ketahui indeks massa tubuh dan rentang berat badan ideal tinggi badan Anda.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <Field id="calc-weight" label="Berat Badan (kg)" error={errors.weight}>
          <div className="input-wrapper"><input id="calc-weight" className={`input-field ${errors.weight ? 'error' : ''}`} type="number" min="10" max="350" step="0.1" inputMode="decimal" placeholder="Contoh: 65" value={weight} onChange={e => setWeight(e.target.value)} aria-invalid={Boolean(errors.weight)}/><span className="input-unit">kg</span></div>
        </Field>
        <Field id="calc-height" label="Tinggi Badan (cm)" error={errors.height}>
          <div className="input-wrapper"><input id="calc-height" className={`input-field ${errors.height ? 'error' : ''}`} type="number" min="50" max="250" step="0.5" inputMode="decimal" placeholder="Contoh: 170" value={height} onChange={e => setHeight(e.target.value)} aria-invalid={Boolean(errors.height)}/><span className="input-unit">cm</span></div>
        </Field>
        {errors.general && <p className="form-error visible" role="alert">{errors.general}</p>}
        <div className="button-group"><button className="btn btn-primary" type="submit">Hitung BMI</button><button className="btn btn-secondary" type="button" onClick={reset}>Reset</button></div>
      </form>

      {bmiResult && <section className="result-box result-visible" aria-live="polite" aria-labelledby="result-heading">
        <div className="result-header"><span className="result-title" id="result-heading">Hasil Indeks Anda</span><span className="category-badge" style={{ background: bmiResult.category.bg, color: bmiResult.category.fg, border: `1px solid ${bmiResult.category.bd}` }}>{bmiResult.category.name}</span></div>
        <div className="bmi-score-wrapper"><span className="bmi-value">{formatNumber(bmiResult.bmi)}</span><span className="bmi-unit">kg/m²</span></div>
        <p className="advice-box">{bmiResult.category.desc}</p>
        <div className="ideal-range-card"><div><div className="info-title">Rentang Berat Ideal Anda</div><div className="info-val">{bmiResult.idealMin} kg – {bmiResult.idealMax} kg</div></div><Info size={24} color="#7c3aed"/></div>
        {bmiResult.category.isYouth && <p className="hint">Klasifikasi mempertimbangkan usia dan jenis kelamin yang terdaftar pada profil.</p>}
        {memberHeightMismatch && <p className="form-info" role="status">Tinggi yang dihitung berbeda dari profil ({activeUser.heightCm} cm). Hasil ini tidak disimpan otomatis.</p>}
        <div className="calc-extra">
          {activeUser ? <button className="btn btn-white btn-block" type="button" onClick={saveResult} disabled={memberHeightMismatch}><Save size={17}/> Simpan berat ini ke Dashboard</button> : <button className="btn btn-primary btn-block" type="button" onClick={saveResult}><UserPlus size={17}/> Simpan Hasil Ini &amp; Mulai Tracking</button>}
          {!activeUser && <p className="hint">Sudah punya akun? <Link className="link" to="/masuk">Masuk</Link> untuk memantau perkembangan berat badan Anda.</p>}
        </div>
      </section>}
      <div className="reference-toggle">
        <button type="button" aria-expanded={showReference} onClick={() => setShowReference(v => !v)}>{showReference ? 'Tutup Batas Kategori Kemenkes' : 'Lihat Batas Kategori Kemenkes'}</button>
        {showReference && <div className="reference-table-container reference-open"><table className="reference-table"><caption className="sr-only">Batas kategori indeks massa tubuh dewasa</caption><thead><tr><th>Kategori</th><th>Batas BMI</th></tr></thead><tbody><tr><td>Sangat Kurus</td><td>&lt; 17.0</td></tr><tr><td>Kurus</td><td>17.0–18.4</td></tr><tr><td>Normal / Ideal</td><td>18.5–25.0</td></tr><tr><td>Gemuk (Ringan)</td><td>25.1–27.0</td></tr><tr><td>Obesitas (Berat)</td><td>&gt; 27.0</td></tr></tbody></table></div>}
      </div>
      <p className="medical-note">Hasil BMI merupakan informasi awal dan bukan diagnosis medis. Untuk anak dan remaja, penilaian memerlukan usia serta jenis kelamin.</p>
    </section>
  </main>;
}
