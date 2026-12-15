// Menu cepat dan checklist kebiasaan mengikuti konfigurasi program pada arsip revisi BMI.
export function getDailyHabitsConfig(programType, ageGroup = 'dewasa') {
  const youth = ageGroup === 'anak' || ageGroup === 'remaja';
  if (programType === 'diet') {
    return youth ? [
      { key: 'isi_piringku', label: 'Terapkan Isi Piringku (50% sayur & buah setiap makan)' },
      { key: 'bebas_manis', label: 'Hindari minuman manis kemasan dan batasi gorengan' },
      { key: 'air_putih', label: 'Minum minimal 6–8 gelas air putih hari ini' },
      { key: 'gerak_60', label: 'Aktivitas fisik / olahraga minimal 60 menit' }
    ] : [
      { key: 'isi_piringku', label: 'Isi Piringku 50% sayur & buah pada makan utama' },
      { key: 'air_8_gelas', label: 'Minum minimal 8 gelas air putih hari ini' },
      { key: 'batasi_ggl', label: 'Batasi gula, gorengan, dan minuman manis' },
      { key: 'aktivitas_30', label: 'Jalan cepat / latihan fisik minimal 30 menit' }
    ];
  }
  if (programType === 'gemuk') {
    return youth ? [
      { key: 'makan_sering', label: 'Makan 3x utama + 2–3x camilan padat gizi' },
      { key: 'protein_susu', label: 'Konsumsi protein hewani/nabati dan segelas susu' },
      { key: 'buah_sayur', label: 'Lengkapi porsi dengan sayur dan buah setiap hari' },
      { key: 'tidur_cukup', label: 'Tidur cukup (8–10 jam) untuk pemulihan tumbuh kembang' }
    ] : [
      { key: 'makan_5_6x', label: 'Makan 5–6x sehari porsi padat gizi setiap 2–3 jam' },
      { key: 'tinggi_protein', label: 'Penuhi sumber protein di setiap waktu makan' },
      { key: 'latihan_beban', label: 'Latihan beban / kekuatan otot (target 3x seminggu)' },
      { key: 'tidur_7_9', label: 'Tidur cukup 7–9 jam untuk pembentukan massa otot' }
    ];
  }
  return [
    { key: 'gizi_seimbang', label: 'Terapkan pola makan gizi seimbang Isi Piringku' },
    { key: 'air_8_gelas', label: 'Minum minimal 8 gelas air putih hari ini' },
    { key: 'gerak_harian', label: 'Tetap aktif bergerak minimal 30 menit hari ini' },
    { key: 'tidur_teratur', label: 'Tidur teratur 7–9 jam setiap malam' }
  ];
}

export function getQuickMealsConfig(programType) {
  if (programType === 'gemuk') return [
    { mealTime: 'Makan Siang', foodName: 'Nasi + Ayam Goreng/Bakar + Telur', calories: 600 },
    { mealTime: 'Camilan', foodName: 'Smoothie Pisang Susu Kacang', calories: 350 },
    { mealTime: 'Sarapan', foodName: 'Roti Gandum + Selai Kacang + Susu', calories: 400 },
    { mealTime: 'Makan Malam', foodName: 'Nasi + Ikan/Daging + Tempe + Sayur', calories: 550 },
    { mealTime: 'Camilan', foodName: 'Bubur Kacang Hijau + Santan', calories: 320 }
  ];
  if (programType === 'diet') return [
    { mealTime: 'Makan Siang', foodName: 'Nasi Merah + Ikan Bakar + Tumis Sayur', calories: 420 },
    { mealTime: 'Makan Malam', foodName: 'Dada Ayam Panggang + Kentang Rebus + Salad', calories: 380 },
    { mealTime: 'Camilan', foodName: 'Buah Potong + Yoghurt Plain', calories: 180 },
    { mealTime: 'Sarapan', foodName: 'Oatmeal / Nasi 1/2 Centong + Telur Rebus + Sayur', calories: 310 },
    { mealTime: 'Camilan', foodName: 'Kacang Rebus / Edamame Segenggam', calories: 150 }
  ];
  return [
    { mealTime: 'Sarapan', foodName: 'Nasi + Telur Dadar + Tumis Sayur + Air Putih', calories: 400 },
    { mealTime: 'Makan Siang', foodName: 'Nasi + Ikan/Ayam Panggang + Sayur Bening + Tempe', calories: 520 },
    { mealTime: 'Makan Malam', foodName: 'Pepes Ikan + Tahu/Tempe + Sayur Tumis + Nasi', calories: 460 },
    { mealTime: 'Camilan', foodName: 'Buah Segar + Yoghurt / Kacang Panggang', calories: 220 }
  ];
}
