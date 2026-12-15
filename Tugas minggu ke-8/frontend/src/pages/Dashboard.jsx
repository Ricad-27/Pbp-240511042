import { useMemo, useState } from 'react';
import { Activity, CalendarDays, Flame, Pencil, Plus, Scale, Target, Trash2, Utensils, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CalorieChart, WeightChart } from '../components/Charts';
import { Field, Modal, PageContainer, PageHeading, StatCard } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { classifyBmi, estimateDailyCalories, formatDate, formatNumber, parseBirthDateAge, todayISO } from '../utils/bmi';
import { getDailyHabitsConfig, getQuickMealsConfig } from '../utils/programData';

export default function Dashboard() {
  const { activeUser, logs, calories, program, habits, saveWeight, deleteWeight, updateTarget, addCalorie, deleteCalorie, toggleHabit, updateCalorieTarget, notify } = useApp();
  const [weightModal, setWeightModal] = useState(null);
  const [targetModal, setTargetModal] = useState(false);
  const [calorieModal, setCalorieModal] = useState(false);
  const [weightForm, setWeightForm] = useState({ date: todayISO(), weight: '', note: '' });
  const [weightError, setWeightError] = useState('');
  const [targetValue, setTargetValue] = useState(activeUser.targetWeight);
  const [calorieTargetValue, setCalorieTargetValue] = useState(activeUser.calorieTarget || '');
  const [mealForm, setMealForm] = useState({ mealTime: 'Sarapan', foodName: '', calories: '' });
  const [mealError, setMealError] = useState('');
  const [quickWeight, setQuickWeight] = useState('');
  const sortedLogs = logs;
  const latest = sortedLogs.at(-1);
  const first = sortedLogs[0];
  const currentWeight = latest?.weight ?? activeUser.startWeight;
  const currentBmi = currentWeight / ((Number(activeUser.heightCm) / 100) ** 2);
  const bmiInfo = classifyBmi(currentBmi, activeUser.heightCm, activeUser);
  const ideal = useMemo(() => ({ min: (18.5 * (Number(activeUser.heightCm) / 100) ** 2).toFixed(1), max: (25 * (Number(activeUser.heightCm) / 100) ** 2).toFixed(1) }), [activeUser.heightCm]);
  const todayCalories = calories.filter(row => row.date === todayISO());
  const todayTotal = todayCalories.reduce((sum, row) => sum + Number(row.calories), 0);
  const selectedProgram = program?.type || (['gemuk', 'sangat-kurus'].includes(bmiInfo.id) ? 'gemuk' : ['obesitas'].includes(bmiInfo.id) ? 'diet' : 'normal');
  const ageInfo = activeUser.birthDate ? parseBirthDateAge(activeUser.birthDate) : null;
  const habitItems = getDailyHabitsConfig(selectedProgram, ageInfo?.group || 'dewasa');
  const quickMeals = getQuickMealsConfig(selectedProgram);
  const calorieGoal = Number(activeUser.calorieTarget) || estimateDailyCalories(activeUser, currentWeight, 1.375, selectedProgram).goal;
  const progress = (() => {
    const start = Number(first?.weight ?? activeUser.startWeight);
    const target = Number(activeUser.targetWeight || start);
    if (Math.abs(target - start) < 0.05) return 100;
    return Math.max(0, Math.min(100, Math.round((currentWeight - start) / (target - start) * 100)));
  })();
  const remaining = Math.abs(Number(activeUser.targetWeight) - currentWeight);
  const weeklyLogs = useMemo(() => calories.filter(row => row.date >= new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10)), [calories]);

  function openAddWeight() {
    setWeightForm({ date: todayISO(), weight: '', note: '' }); setWeightError(''); setWeightModal({ mode: 'create' });
  }
  function openEditWeight(log) {
    setWeightForm({ date: log.date, weight: log.weight, note: log.note || '' }); setWeightError(''); setWeightModal({ mode: 'edit', id: log.id });
  }
  async function submitWeight(event) {
    event.preventDefault(); setWeightError('');
    try { await saveWeight({ ...weightForm, id: weightModal?.id, weight: Number(weightForm.weight) }); setWeightModal(null); }
    catch (error) { setWeightError(error.message); }
  }
  async function submitTarget(event) { event.preventDefault(); try { await updateTarget(targetValue); setTargetModal(false); } catch (error) { notify(error.message); } }
  async function submitCalorieTarget(event) { event.preventDefault(); try { await updateCalorieTarget(calorieTargetValue); setCalorieModal(false); } catch (error) { notify(error.message); } }
  async function submitMeal(event) { event.preventDefault(); setMealError(''); try { await addCalorie(mealForm); setMealForm(v => ({ ...v, foodName: '', calories: '' })); } catch (error) { setMealError(error.message); } }
  async function addQuickMeal(item) { try { await addCalorie(item); } catch (error) { notify(error.message); } }
  async function removeMeal(id) { try { await deleteCalorie(id); } catch (error) { notify(error.message); } }
  async function handleHabitToggle(key, checked) { try { await toggleHabit(key, checked); } catch (error) { notify(error.message); } }
  async function submitQuickWeight(event) { event.preventDefault(); try { await saveWeight({ date: todayISO(), weight: Number(quickWeight), note: 'Catatan cepat dashboard' }); setQuickWeight(''); } catch (error) { notify(error.message); } }
  async function confirmDelete(log) { if (window.confirm(`Hapus catatan penimbangan tanggal ${formatDate(log.date)}?`)) { try { await deleteWeight(log.id); } catch (error) { notify(error.message); } } }

  return <PageContainer className="dashboard-page">
    <PageHeading title={`Halo, ${activeUser.name.split(' ')[0]}`} description={`Perkembangan berat badan Anda. Tinggi badan ${activeUser.heightCm} cm.`} action={<button className="btn btn-primary" type="button" onClick={openAddWeight}><Plus size={18}/> Catat Berat Badan</button>}/>

    <section className="stat-grid" aria-label="Ringkasan berat badan">
      <StatCard label="Berat saat ini" value={formatNumber(currentWeight)} unit="kg" sub={first ? `Catatan sejak ${formatDate(first.date)}` : 'Belum ada catatan'}/>
      <StatCard label="BMI saat ini" value={formatNumber(currentBmi)} unit="kg/m²" sub={bmiInfo.name} pill={<span className="pill" style={{ background: bmiInfo.bg, color: bmiInfo.fg, borderColor: bmiInfo.bd }}>{bmiInfo.name}</span>}/>
      <StatCard label="Target berat" value={formatNumber(activeUser.targetWeight)} unit="kg" valueClassName="stat-value-target" sub={<button className="link" type="button" onClick={() => { setTargetValue(activeUser.targetWeight); setTargetModal(true); }}>Ubah target</button>}/>
      <StatCard label="Rentang berat ideal" value={`${ideal.min} – ${ideal.max}`} unit="kg" valueClassName="stat-value-range" sub="Berdasarkan tinggi badan" tint/>
    </section>

    <div className="dashboard-grid">
      <div className="dashboard-main-column">
        <section className="panel" aria-labelledby="weight-chart-title">
          <div className="panel-head"><div><h2 id="weight-chart-title">Grafik Perkembangan Berat Badan</h2><p>Riwayat penimbangan berdasarkan data yang tersimpan.</p></div><span className="legend-dot">Berat badan</span></div>
          <WeightChart logs={logs} target={activeUser.targetWeight}/>
        </section>
        <section className="panel" aria-labelledby="calorie-chart-title">
          <div className="panel-head"><div><h2 id="calorie-chart-title">Grafik Kalori 7 Hari</h2><p>Ringkasan asupan kalori harian.</p></div><span className="legend-dot legend-orange">Kalori</span></div>
          <CalorieChart logs={weeklyLogs} target={calorieGoal}/>
        </section>
        <section className="panel" aria-labelledby="history-title">
          <div className="panel-head"><div><h2 id="history-title">Riwayat Penimbangan</h2><p>Kelola catatan berat badan dan hasil indeks massa tubuh.</p></div><span className="muted-text">{logs.length} catatan</span></div>
          {logs.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Tanggal</th><th>Berat</th><th>Perubahan</th><th>BMI</th><th>Kategori</th><th>Aksi</th></tr></thead><tbody>
            {[...logs].reverse().map(log => {
              const index = logs.findIndex(row => row.id === log.id);
              const prev = index > 0 ? logs[index - 1] : null;
              const delta = prev ? Number(log.weight) - Number(prev.weight) : null;
              const bmi = Number(log.weight) / ((Number(activeUser.heightCm) / 100) ** 2);
              const category = classifyBmi(bmi, activeUser.heightCm, activeUser);
              return <tr key={log.id}><td>{formatDate(log.date)}</td><td><strong>{formatNumber(log.weight)} kg</strong></td><td className={delta == null ? '' : delta < 0 ? 'positive' : delta > 0 ? 'negative' : ''}>{delta == null ? '—' : `${delta > 0 ? '+' : ''}${formatNumber(delta)} kg`}</td><td>{formatNumber(bmi)}</td><td><span className="pill" style={{ background: category.bg, color: category.fg, borderColor: category.bd }}>{category.name}</span></td><td><div className="table-actions"><button type="button" className="icon-btn" aria-label={`Edit catatan ${formatDate(log.date)}`} onClick={() => openEditWeight(log)}><Pencil size={16}/></button><button type="button" className="icon-btn danger-icon" aria-label={`Hapus catatan ${formatDate(log.date)}`} onClick={() => confirmDelete(log)}><Trash2 size={16}/></button></div></td></tr>;
            })}
          </tbody></table></div> : <div className="empty-state"><Scale size={28}/><p>Belum ada riwayat penimbangan.</p><button className="btn btn-primary" type="button" onClick={openAddWeight}>Catat berat pertama</button></div>}
        </section>
      </div>

      <aside className="dashboard-side-column">
        <section className="panel" aria-labelledby="quick-weight-title">
          <h2 id="quick-weight-title">Catat Berat Hari Ini</h2>
          <form className="quick-form" onSubmit={submitQuickWeight}><Field id="quick-weight" label="Berat badan (kg)"><div className="input-wrapper"><input id="quick-weight" className="input-field" type="number" min="10" max="350" step="0.1" value={quickWeight} onChange={e => setQuickWeight(e.target.value)} placeholder="Contoh: 65" required/><span className="input-unit">kg</span></div></Field><button className="btn btn-primary" type="submit">Simpan</button></form>
          <p className="small-note"><CalendarDays size={14}/>{formatDate(todayISO())}</p>
        </section>
        <section className="panel" aria-labelledby="progress-title">
          <div className="panel-head"><h2 id="progress-title">Progres Menuju Target</h2><strong className="progress-number">{progress}%</strong></div>
          <div className="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress} aria-label="Progres menuju target berat"><div className="progress-fill" style={{ width: `${progress}%` }}/></div>
          <div className="progress-ends"><span>{formatNumber(first?.weight ?? activeUser.startWeight)} kg</span><span>{formatNumber(activeUser.targetWeight)} kg</span></div>
          <p className="progress-note">{remaining < 0.05 ? 'Target berat sudah tercapai. Pertahankan kebiasaan sehat.' : `Sisa ${formatNumber(remaining)} kg menuju target.`}</p>
        </section>
        <section className="program-card" aria-labelledby="program-reco-title">
          <div className="eyebrow">Program Aktif & Rekomendasi Harian</div>
          <h2 id="program-reco-title">{program?.type === 'diet' ? 'Program Diet 12 Minggu' : program?.type === 'gemuk' ? 'Program Penggemuk 12 Minggu' : selectedProgram === 'gemuk' ? 'Program Penggemuk Badan' : selectedProgram === 'diet' ? 'Program Diet' : 'Pertahankan Berat Ideal'}</h2>
          <p>{program ? `Program mulai ${formatDate(program.startedAt)}.` : `Rekomendasi berdasarkan kategori BMI: ${bmiInfo.name}.`}</p>
          <Link className="btn btn-white btn-block" to={selectedProgram === 'gemuk' ? '/gemuk' : '/diet'}>Buka Program</Link>
          <div className="prog-quick-actions"><Link className="link" to="/diet">Program Diet</Link><Link className="link" to="/gemuk">Program Penggemuk</Link></div>
        </section>
      </aside>
    </div>

    <section className="panel calorie-tracker" aria-labelledby="calorie-today-title">
      <div className="panel-head"><div><h2 id="calorie-today-title">Catat Kalori Hari Ini</h2><p>Pantau makanan dan asupan kalori harian Anda.</p></div><div className="calorie-total"><strong>{todayCaloriesTotal(todayCalories)}</strong><span>/ {calorieGoal.toLocaleString('id-ID')} kkal</span></div></div>
      <div className="progress-track calorie-progress" role="progressbar" aria-label="Asupan kalori hari ini" aria-valuemin="0" aria-valuemax={calorieGoal} aria-valuenow={Math.min(todayTotal, calorieGoal)}><div className="progress-fill" style={{ width: `${Math.min(100, todayTotal / calorieGoal * 100)}%` }}/></div>
      <div className="quick-meal-grid">{quickMeals.map(item => <button type="button" className="quick-meal-chip" key={item.foodName} onClick={() => addQuickMeal(item)}><Plus size={14}/><span>{item.mealTime}</span><small>{item.calories} kkal</small></button>)}</div>
      <form className="meal-form" onSubmit={submitMeal}>
        <div className="grid-3"><Field id="meal-time" label="Waktu makan"><select className="input-field plain" id="meal-time" value={mealForm.mealTime} onChange={e => setMealForm(v => ({ ...v, mealTime: e.target.value }))}><option>Sarapan</option><option>Makan Siang</option><option>Makan Malam</option><option>Camilan</option></select></Field><Field id="meal-name" label="Nama makanan"><input className="input-field plain" id="meal-name" value={mealForm.foodName} onChange={e => setMealForm(v => ({ ...v, foodName: e.target.value }))} placeholder="Contoh: nasi dan ayam" required/></Field><Field id="meal-kcal" label="Kalori (kkal)"><input className="input-field plain" id="meal-kcal" type="number" min="1" max="5000" value={mealForm.calories} onChange={e => setMealForm(v => ({ ...v, calories: e.target.value }))} required/></Field></div>
        {mealError && <p className="form-error visible" role="alert">{mealError}</p>}<button className="btn btn-primary" type="submit"><Plus size={16}/> Tambah Makanan</button>
      </form>
      <div className="meal-list"><div className="row-between"><strong>Riwayat Makan Hari Ini</strong><span className="muted-text">{todayCalories.length} entri</span></div>{todayCalories.length ? todayCalories.map(row => <div className="meal-row" key={row.id}><div><strong>{row.foodName}</strong><small>{row.mealTime}</small></div><strong>{row.calories} kkal</strong><button className="icon-btn danger-icon" type="button" aria-label={`Hapus ${row.foodName}`} onClick={() => removeMeal(row.id)}><X size={16}/></button></div>) : <p className="empty-inline">Belum ada makanan yang dicatat hari ini.</p>}</div>
      <div className="calorie-footer"><span>Target kalori dihitung sebagai estimasi dan dapat disesuaikan.</span><button className="link" type="button" onClick={() => { setCalorieTargetValue(calorieGoal); setCalorieModal(true); }}>Ubah target kalori</button></div>
    </section>

    <section className="panel habits-panel" aria-labelledby="habits-title">
      <div className="panel-head"><div><h2 id="habits-title">Checklist Kebiasaan Hari Ini</h2><p>Catat kebiasaan sederhana untuk menjaga konsistensi.</p></div><strong>{habitItems.filter(item => habits[item.key]).length}/{habitItems.length}</strong></div>
      <div className="habit-list">{habitItems.map(item => <label key={item.key} className={`habit-item ${habits[item.key] ? 'is-done' : ''}`}><input type="checkbox" checked={Boolean(habits[item.key])} onChange={e => handleHabitToggle(item.key, e.target.checked)}/><span>{item.label}</span></label>)}</div>
    </section>

    {weightModal && <Modal title={weightModal.mode === 'edit' ? 'Edit Catatan Penimbangan' : 'Catat Berat Badan'} description="Tanggal, berat, dan catatan penimbangan akan disimpan pada riwayat akun Anda." onClose={() => setWeightModal(null)}>
      <form onSubmit={submitWeight} noValidate>
        <Field id="log-date" label="Tanggal penimbangan"><input id="log-date" className="input-field plain" type="date" value={weightForm.date} max={todayISO()} onChange={e => setWeightForm(v => ({ ...v, date: e.target.value }))} required/></Field>
        <Field id="log-weight" label="Berat badan (kg)"><div className="input-wrapper"><input id="log-weight" className="input-field" type="number" step="0.1" min="10" max="350" value={weightForm.weight} onChange={e => setWeightForm(v => ({ ...v, weight: e.target.value }))} placeholder="Contoh: 65" required/><span className="input-unit">kg</span></div></Field>
        <Field id="log-note" label="Catatan (opsional)"><textarea id="log-note" className="input-field plain" rows="2" maxLength="80" value={weightForm.note} onChange={e => setWeightForm(v => ({ ...v, note: e.target.value }))} placeholder="Contoh: setelah olahraga pagi"/></Field>
        {weightError && <p className="form-error visible" role="alert">{weightError}</p>}
        <div className="button-group"><button className="btn btn-secondary" type="button" onClick={() => setWeightModal(null)}>Batal</button><button className="btn btn-primary" type="submit">Simpan Catatan</button></div>
      </form>
    </Modal>}
    {targetModal && <Modal title="Ubah Target Berat" onClose={() => setTargetModal(false)}><form onSubmit={submitTarget}><Field id="target-weight" label="Target berat badan (kg)"><input id="target-weight" className="input-field plain" type="number" step="0.1" min="10" max="350" value={targetValue} onChange={e => setTargetValue(e.target.value)} required/></Field><div className="button-group"><button className="btn btn-secondary" type="button" onClick={() => setTargetModal(false)}>Batal</button><button className="btn btn-primary" type="submit">Simpan Target</button></div></form></Modal>}
    {calorieModal && <Modal title="Ubah Target Kalori Harian" description="Sesuaikan target kalori manual atau gunakan estimasi dari halaman program." onClose={() => setCalorieModal(false)}><form onSubmit={submitCalorieTarget}><Field id="target-calorie" label="Target kalori harian (kkal)"><input id="target-calorie" className="input-field plain" type="number" min="800" max="6000" step="10" value={calorieTargetValue} onChange={e => setCalorieTargetValue(e.target.value)} required/></Field><div className="button-group"><button className="btn btn-secondary" type="button" onClick={() => setCalorieModal(false)}>Batal</button><button className="btn btn-primary" type="submit">Simpan Kalori</button></div></form></Modal>}
  </PageContainer>;
}

function todayCaloriesTotal(rows) { return rows.reduce((sum, row) => sum + Number(row.calories), 0).toLocaleString('id-ID'); }
