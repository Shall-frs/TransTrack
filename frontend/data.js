// TransTrack Bandung Transit Dataset
// Extracted directly from TransTrack.fig (Corridors, Haltes, Fleet, Reports, Users, Announcements)

export const USER_LOCATION = {
  name: 'Cibiru, Bandung',
  lat: -6.9345,
  lng: 107.7176,
};

export const CORRIDORS = [
  {
    id: 'R1',
    code: 'R1',
    name: 'Dago - Kalapa',
    direction: 'Ke Kebon Kalapa',
    color: '#0056A3',
    fare: 5000,
    hours: '05.00 - 21.00',
    frequencyMin: 5,
    recommended: true,
    fastest: true,
    stops: [
      { id: 'H-DAGO', code: 'H1', name: 'Halte Dago', lat: -6.8852, lng: 107.6135, kmFromStart: 0.0, etaMin: 0 },
      { id: 'H-CIKAPAYANG', code: 'H2', name: 'Halte Cikapayang', lat: -6.8998, lng: 107.6126, kmFromStart: 1.7, etaMin: 6 },
      { id: 'H-BIP', code: 'H3', name: 'Bandung Indah Plaza', lat: -6.9088, lng: 107.6107, kmFromStart: 2.8, etaMin: 11 },
      { id: 'H-ALUN', code: 'H4', name: 'Halte Alun-Alun', lat: -6.9218, lng: 107.6071, kmFromStart: 4.3, etaMin: 18 },
      { id: 'H-KALAPA', code: 'H5', name: 'Kebon Kalapa', lat: -6.9296, lng: 107.6049, kmFromStart: 5.4, etaMin: 24 },
    ],
  },
  {
    id: 'R5',
    code: 'R5',
    name: 'UNPAD Dipatiukur - UNPAD Jatinangor',
    direction: 'Ke UNPAD Dipatiukur',
    color: '#0F766E',
    fare: 5000,
    hours: '04.30 - 20.06',
    frequencyMin: 8,
    recommended: true,
    fastest: false,
    stops: [
      { id: 'H-UNPAD-JT', code: 'K5-1', name: 'UNPAD Jatinangor', lat: -6.9261, lng: 107.7745, kmFromStart: 0.0, etaMin: 0 },
      { id: 'H-JATOS', code: 'K5-2', name: 'Jatinangor Town Square', lat: -6.9334, lng: 107.7736, kmFromStart: 1.1, etaMin: 4 },
      { id: 'H-IPDN', code: 'K5-3', name: 'IPDN B', lat: -6.9367, lng: 107.7685, kmFromStart: 2.0, etaMin: 8 },
      { id: 'H-RSHK', code: 'K5-4', name: 'RS Umum Harapan Keluarga', lat: -6.9403, lng: 107.7568, kmFromStart: 3.5, etaMin: 12 },
      { id: 'H-ALMASOEM', code: 'K5-5', name: 'Halte Al-Masoem', lat: -6.9422, lng: 107.7438, kmFromStart: 4.8, etaMin: 16 },
      { id: 'H-CILEUNYI', code: 'K5-6', name: 'Cileunyi B', lat: -6.9415, lng: 107.7341, kmFromStart: 6.1, etaMin: 20 },
      { id: 'H-TATANG', code: 'K5-7', name: 'Jl. H. Tatang Sumantri', lat: -6.9378, lng: 107.7172, kmFromStart: 8.2, etaMin: 25 },
      { id: 'H-BYPASS', code: 'K5-8', name: 'Simpang BY Pass Soekarno Hatta B', lat: -6.9369, lng: 107.6948, kmFromStart: 10.9, etaMin: 31 },
      { id: 'H-INTI', code: 'K5-9', name: 'PT. INTI B', lat: -6.9362, lng: 107.6114, kmFromStart: 18.4, etaMin: 44 },
      { id: 'H-HORISON', code: 'K5-10', name: 'Hotel Horison B', lat: -6.9297, lng: 107.6248, kmFromStart: 20.1, etaMin: 49 },
      { id: 'H-BCH', code: 'K5-11', name: 'Bandung Creative Hub B', lat: -6.9195, lng: 107.6253, kmFromStart: 21.6, etaMin: 54 },
      { id: 'H-AYANI', code: 'K5-12', name: 'SPBU Ahmad Yani', lat: -6.9126, lng: 107.6285, kmFromStart: 22.8, etaMin: 58 },
      { id: 'H-SUPRATMAN', code: 'K5-13', name: 'Lapangan Supratman B', lat: -6.9059, lng: 107.6244, kmFromStart: 24.0, etaMin: 62 },
      { id: 'H-PUSDAI', code: 'K5-14', name: 'Pusdai B', lat: -6.9001, lng: 107.6256, kmFromStart: 25.1, etaMin: 66 },
      { id: 'H-UNPAD-DU', code: 'K5-15', name: 'UNPAD Dipatiukur', lat: -6.8935, lng: 107.6176, kmFromStart: 26.4, etaMin: 71 },
    ],
  },
  {
    id: 'K4',
    code: 'K4',
    name: 'Cibiru - Summarecon - Cicaheum',
    direction: 'Ke Terminal Cicaheum',
    color: '#F2B01E',
    fare: 5000,
    hours: '05.00 - 20.30',
    frequencyMin: 7,
    recommended: false,
    fastest: false,
    stops: [
      { id: 'H-CIBIRU', code: 'H6', name: 'Bundaran Cibiru', lat: -6.9342, lng: 107.7178, kmFromStart: 0.0, etaMin: 0 },
      { id: 'H-SUMMARECON', code: 'H7', name: 'Summarecon Bandung', lat: -6.9538, lng: 107.6946, kmFromStart: 3.4, etaMin: 9 },
      { id: 'H-GEDEBAGE', code: 'H8', name: 'Stasiun Gedebage', lat: -6.9465, lng: 107.6881, kmFromStart: 4.8, etaMin: 14 },
      { id: 'H-UJUNGBERUNG', code: 'H9', name: 'Alun-Alun Ujung Berung', lat: -6.9144, lng: 107.7024, kmFromStart: 8.6, etaMin: 24 },
      { id: 'H-CICAHEUM', code: 'H10', name: 'Terminal Cicaheum', lat: -6.9025, lng: 107.6562, kmFromStart: 13.8, etaMin: 36 },
    ],
  },
  {
    id: 'A1',
    code: 'A1',
    name: 'Cileunyi - Cibiru - Alun-Alun',
    direction: 'Ke Alun-Alun Bandung',
    color: '#C62828',
    fare: 4500,
    hours: '05.00 - 21.30',
    frequencyMin: 6,
    recommended: false,
    fastest: true,
    stops: [
      { id: 'H-A1-CLY', code: 'A1-1', name: 'Terminal Cileunyi', lat: -6.9401, lng: 107.7492, kmFromStart: 0.0, etaMin: 0 },
      { id: 'H-A1-CBR', code: 'A1-2', name: 'Halte Cibiru Timur', lat: -6.9351, lng: 107.7199, kmFromStart: 3.2, etaMin: 8 },
      { id: 'H-A1-ARC', code: 'A1-3', name: 'Arcamanik Sport Center', lat: -6.9177, lng: 107.6741, kmFromStart: 8.5, etaMin: 20 },
      { id: 'H-A1-KOS', code: 'A1-4', name: 'Kosambi', lat: -6.9212, lng: 107.6209, kmFromStart: 14.3, etaMin: 34 },
      { id: 'H-A1-ALUN', code: 'A1-5', name: 'Alun-Alun Bandung', lat: -6.9218, lng: 107.6071, kmFromStart: 16.0, etaMin: 40 },
    ],
  },
];

export const INITIAL_FLEET = [
  {
    id: 'TT-01',
    code: 'TT-01',
    badge: 'A1',
    corridorId: 'R1',
    routeName: 'Dago - Kalapa',
    plate: 'D 7101 AB',
    driver: 'Andika Pratama',
    driverId: 'SPR-011',
    capacity: 40,
    occupancy: 'Lancar',
    status: 'Aktif',
    busType: 'BUS BRT',
    facilities: ['Kursi Prioritas', 'AC', 'CCTV', 'USB Charger'],
    etaMin: 3,
    punctuality: 'Tepat Waktu',
    progress: 0.25,
    direction: 1,
    speed: 0.008,
  },
  {
    id: 'TT-02',
    code: 'TT-02',
    badge: 'B2',
    corridorId: 'R5',
    routeName: 'UNPAD Dipatiukur - UNPAD Jatinangor',
    plate: 'D 7102 AB',
    driver: 'Rizal Fauzi',
    driverId: 'SPR-012',
    capacity: 45,
    occupancy: 'Normal',
    status: 'Aktif',
    busType: 'BUS BRT',
    facilities: ['Kursi Prioritas', 'AC', 'CCTV'],
    etaMin: 5,
    punctuality: 'Tepat Waktu',
    progress: 0.35,
    direction: 1,
    speed: 0.006,
  },
  {
    id: 'TT-03',
    code: 'TT-03',
    badge: 'K4',
    corridorId: 'K4',
    routeName: 'Cibiru - Summarecon - Cicaheum',
    plate: 'D 7103 CD',
    driver: 'Budi Santoso',
    driverId: 'SPR-013',
    capacity: 40,
    occupancy: 'Padat',
    status: 'Aktif',
    busType: 'BUS BRT',
    facilities: ['Kursi Prioritas', 'AC'],
    etaMin: 4,
    punctuality: 'Terlambat 2 menit',
    progress: 0.22,
    direction: 1,
    speed: 0.007,
  },
  {
    id: 'TT-04',
    code: 'TT-04',
    badge: 'R1',
    corridorId: 'R1',
    routeName: 'Dago - Kalapa',
    plate: 'B 1866 AA',
    driver: 'Guntur D. K. W. D. P',
    driverId: 'SPR-014',
    capacity: 40,
    occupancy: 'Lancar',
    status: 'Aktif',
    busType: 'BUS BRT',
    facilities: ['Kursi Prioritas', 'AC', 'CCTV', 'Ramah Disabilitas'],
    etaMin: 6,
    punctuality: 'Tepat Waktu',
    progress: 0.68,
    direction: -1,
    speed: 0.0075,
  },
  {
    id: 'TT-05',
    code: 'TT-05',
    badge: 'A1',
    corridorId: 'A1',
    routeName: 'Cileunyi - Cibiru - Alun-Alun',
    plate: 'D 7105 EF',
    driver: 'Dedi Kurniawan',
    driverId: 'SPR-015',
    capacity: 35,
    occupancy: 'Normal',
    status: 'Aktif',
    busType: 'Feeder BRT',
    facilities: ['Kursi Prioritas', 'AC'],
    etaMin: 3,
    punctuality: 'Tepat Waktu',
    progress: 0.42,
    direction: 1,
    speed: 0.0085,
  },
  {
    id: 'TT-06',
    code: 'TT-06',
    badge: 'R5',
    corridorId: 'R5',
    routeName: 'UNPAD Dipatiukur - UNPAD Jatinangor',
    plate: 'D 7106 GH',
    driver: 'Hendra Wijaya',
    driverId: 'SPR-016',
    capacity: 45,
    occupancy: 'Lancar',
    status: 'Servis',
    busType: 'BUS BRT',
    facilities: ['Kursi Prioritas', 'AC', 'CCTV'],
    etaMin: 12,
    punctuality: 'Perawatan Berkala',
    progress: 0.78,
    direction: -1,
    speed: 0.0,
  },
  {
    id: 'TT-07',
    code: 'TT-07',
    badge: 'K4',
    corridorId: 'K4',
    routeName: 'Cibiru - Summarecon - Cicaheum',
    plate: 'D 7107 IJ',
    driver: 'Surya Saputra',
    driverId: 'SPR-017',
    capacity: 40,
    occupancy: 'Lancar',
    status: 'Nonaktif',
    busType: 'BUS BRT',
    facilities: ['Kursi Prioritas', 'AC'],
    etaMin: 0,
    punctuality: 'Off Duty',
    progress: 0.1,
    direction: 1,
    speed: 0.0,
  },
];

export const INITIAL_REPORTS = [
  {
    id: 'LP-0127',
    type: 'Armada Telat',
    fleetCode: 'TT-03',
    routeLabel: 'Cibiru - Summarecon - K4',
    reporter: 'Faishal',
    reporterRole: 'Pengguna',
    createdAt: '5 Des 08.42',
    description: 'Armada TT-03 telat sekitar 15 menit dari jadwal di Halte Bundaran Cibiru.',
    status: 'Baru',
    adminNote: '',
    history: [
      { status: 'Baru', note: 'Laporan dibuat oleh pengguna', time: '05 Des 08.42' },
    ],
  },
  {
    id: 'LP-0126',
    type: 'Penuh Sesak',
    fleetCode: 'TT-02',
    routeLabel: 'UNPAD Dipatiukur - Jatinangor - R5',
    reporter: 'Mandikas',
    reporterRole: 'Pengguna',
    createdAt: '5 Des 07.55',
    description: 'Penumpang sangat padat di Halte Al-Masoem pada jam berangkat kuliah.',
    status: 'Baru',
    adminNote: '',
    history: [
      { status: 'Baru', note: 'Laporan dibuat oleh pengguna', time: '05 Des 07.55' },
    ],
  },
  {
    id: 'LP-0125',
    type: 'Armada Telat',
    fleetCode: 'TT-01',
    routeLabel: 'Dago - Kalapa - R1',
    reporter: 'Putri Nurfatimah',
    reporterRole: 'Pengguna',
    createdAt: '4 Des 16.20',
    description: 'Antrean bus cukup lama di Halte Cikapayang karena pengalihan arus.',
    status: 'Diproses',
    adminNote: 'Koordinasi dengan supir armada TT-01 untuk penyesuaian headway.',
    history: [
      { status: 'Baru', note: 'Laporan dibuat oleh pengguna', time: '04 Des 16.20' },
      { status: 'Diproses', note: 'Laporan sedang diproses admin', time: '04 Des 16.35' },
    ],
  },
  {
    id: 'LP-0124',
    type: 'Macet Parah',
    fleetCode: 'TT-04',
    routeLabel: 'Dago - Kalapa - R1',
    reporter: 'Guntur D. K. W. D. P',
    reporterRole: 'Supir',
    createdAt: '4 Des 08.15',
    description: 'Kemacetan panjang di sekitar simpang Dago akibat perbaikan jalan.',
    status: 'Selesai',
    adminNote: 'Pengumuman pengalihan jalur via Cikapayang telah disebarkan ke seluruh penumpang.',
    history: [
      { status: 'Baru', note: 'Laporan dibuat oleh supir', time: '04 Des 08.15' },
      { status: 'Diproses', note: 'Admin memverifikasi kondisi lalu lintas', time: '04 Des 08.20' },
      { status: 'Selesai', note: 'Laporan telah diselesaikan', time: '04 Des 09.10' },
    ],
  },
];

export const ADMIN_ANNOUNCEMENTS = [
  {
    id: 'ANN-1',
    title: 'Jalur Dago ditutup sebagian',
    time: 'Hari ini 08.10',
    body: 'Gunakan jalur alternatif Cikapayang untuk seluruh armada Koridor R1 hingga pukul 14.00 WIB.',
    severity: 'warning',
  },
  {
    id: 'ANN-2',
    title: 'Penambahan armada jam sibuk R5',
    time: 'Hari ini 06.30',
    body: 'Interval keberangkatan UNPAD Jatinangor - Dipatiukur dipercepat menjadi setiap 6 menit.',
    severity: 'info',
  },
  {
    id: 'ANN-3',
    title: 'Pemeliharaan Halte Summarecon Bandung',
    time: 'Kemarin 17.45',
    body: 'Pintu naik penumpang sisi barat dibuka normal; mohon pastikan posisi parkir tepat di marka.',
    severity: 'info',
  },
];

export const DRIVER_TRIP_HISTORY = [
  { id: 'TRP-1', route: 'Dago - Kalapa', date: 'Hari ini 07.15', duration: '28 Menit', condition: 'Lancar', passengers: 38 },
  { id: 'TRP-2', route: 'Dago - Kalapa', date: 'Hari ini 06.20', duration: '31 Menit', condition: 'Padat', passengers: 44 },
  { id: 'TRP-3', route: 'Dago - Kalapa', date: 'Kemarin 17.40', duration: '36 Menit', condition: 'Macet', passengers: 42 },
  { id: 'TRP-4', route: 'Dago - Kalapa', date: 'Kemarin 15.10', duration: '26 Menit', condition: 'Lancar', passengers: 29 },
];

export const INITIAL_ACCOUNTS = {
  drivers: [
    { id: 'SPR-014', name: 'Guntur D. K. W. D. P', fleet: 'TT-04', route: 'Dago - Kalapa', phone: '+62 8123-4567-8901', sim: '17267-28811-92461', status: 'Aktif' },
    { id: 'SPR-011', name: 'Andika Pratama', fleet: 'TT-01', route: 'Dago - Kalapa', phone: '+62 8122-3344-5566', sim: '17267-11223-44551', status: 'Aktif' },
    { id: 'SPR-012', name: 'Rizal Fauzi', fleet: 'TT-02', route: 'UNPAD Dipatiukur - Jatinangor', phone: '+62 8131-9988-7766', sim: '17267-99887-11223', status: 'Aktif' },
    { id: 'SPR-013', name: 'Budi Santoso', fleet: 'TT-03', route: 'Cibiru - Summarecon - Cicaheum', phone: '+62 8156-7788-9900', sim: '17267-55443-88776', status: 'Aktif' },
  ],
  passengers: [
    { id: 'USR-001', name: 'Putri Nurfatimah', email: 'putrinurfatimah@student.upi.edu', phone: '+62 8123-4567-8901', status: 'Aktif' },
    { id: 'USR-002', name: 'Faishal Rahman', email: 'faishal@student.upi.edu', phone: '+62 8134-5566-7788', status: 'Aktif' },
    { id: 'USR-003', name: 'Mandikas Putra', email: 'mandikas@gmail.com', phone: '+62 8199-8877-6655', status: 'Aktif' },
  ],
};

// Helper: Get all stops flattened with corridor info
export function getAllStops(corridors = CORRIDORS) {
  const stops = [];
  for (const c of corridors) {
    c.stops.forEach((s, idx) => {
      stops.push({
        ...s,
        corridorId: c.id,
        corridorCode: c.code,
        corridorName: c.name,
        corridorColor: c.color,
        stopOrder: idx + 1,
        totalStops: c.stops.length,
      });
    });
  }
  return stops;
}

// Helper: Interpolate bus lat/lng along its corridor stops
export function getBusPosition(bus, corridors = CORRIDORS) {
  const corridor = corridors.find((c) => c.id === bus.corridorId) || corridors[0];
  const pts = corridor.stops;
  if (!pts || pts.length < 2) return { lat: USER_LOCATION.lat, lng: USER_LOCATION.lng };
  const clamped = Math.max(0, Math.min(0.9999, bus.progress));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const p1 = pts[idx];
  const p2 = pts[Math.min(idx + 1, pts.length - 1)];
  return {
    lat: p1.lat + (p2.lat - p1.lat) * frac,
    lng: p1.lng + (p2.lng - p1.lng) * frac,
  };
}
