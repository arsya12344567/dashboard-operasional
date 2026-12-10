// Schema registry for all 9 operational modules + navigation groups

export const NAV_GROUPS = [
  {
    id: "ringkasan",
    label: "Ringkasan",
    defaultPage: "dashboard",
    items: [{ id: "dashboard", label: "Dashboard Eksekutif" }],
  },
  {
    id: "anggaran",
    label: "Anggaran & Biaya",
    defaultPage: "opex",
    items: [
      { id: "opex", code: "01", label: "Rekapan Biaya OPEX" },
      { id: "capex", code: "02", label: "Rekapan Biaya CAPEX" },
      { id: "pendidikan", code: "03", label: "Rekapan Biaya Pendidikan" },
    ],
  },
  {
    id: "fasilitas",
    label: "Fasilitas & SDM",
    defaultPage: "guesthouse",
    items: [
      { id: "guesthouse", code: "04", label: "Pemakaian Guest House" },
      { id: "driver", code: "05", label: "Jadwal Driver" },
      { id: "cuti", code: "06", label: "Register Cuti Pegawai" },
      { id: "occupancy", code: "07", label: "Occupancy Asrama & Hotel" },
    ],
  },
  {
    id: "logistik",
    label: "Logistik & Aset",
    defaultPage: "atk",
    items: [
      { id: "atk", code: "08", label: "Rekap ATK Keluar Masuk" },
      { id: "inventaris", code: "09", label: "Rekap Inventaris Kantor" },
    ],
  },
];

export const formatRp = (n) =>
  "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");

export const formatRpCompact = (n) => {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1_000_000_000) {
    return "Rp " + (v / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " M";
  }
  if (Math.abs(v) >= 1_000_000) {
    return "Rp " + (v / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " Jt";
  }
  return formatRp(v);
};

export const nf = (n) => Math.round(Number(n) || 0).toLocaleString("id-ID");

export const pf = (n) =>
  (Number(n) || 0).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }) + "%";

export const formatDate = (iso) => {
  if (!iso) return "–";
  const parts = String(iso).slice(0, 10).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

export const todayIso = () => new Date().toISOString().slice(0, 10);

export const STATUS_TONES = {
  // Positive / Emerald
  Normal: "ok",
  Selesai: "ok",
  Disetujui: "ok",
  Baik: "ok",
  Masuk: "ok",
  "Check-in": "ok",
  // Warning / Amber
  Waspada: "warn",
  Pengadaan: "warn",
  Berlangsung: "warn",
  Reservasi: "warn",
  Terjadwal: "warn",
  Bertugas: "warn",
  Menunggu: "warn",
  "Rusak Ringan": "warn",
  Keluar: "warn",
  Perencanaan: "info",
  // Danger / Rose
  "Over Budget": "danger",
  Batal: "danger",
  Ditolak: "danger",
  "Rusak Berat": "danger",
};

export const MODULES = {
  opex: {
    id: "opex",
    code: "01",
    group: "Anggaran & Biaya",
    title: "Rekapan Biaya OPEX",
    shortTitle: "Biaya OPEX",
    description: "Monitoring biaya operasional rutin, pagu anggaran, dan realisasi serapan.",
    dateField: "tanggal",
    statusField: "status",
    categoryField: "kategori",
    fields: [
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "kode", label: "Kode Akun", type: "text", placeholder: "OPX-2026-01", required: true },
      {
        key: "kategori",
        label: "Kategori Biaya",
        type: "select",
        options: ["Utilitas & Listrik", "Pemeliharaan Gedung", "Konsumsi & Rapat", "Transportasi & BBM", "Operasional Kantor"],
        required: true,
      },
      { key: "uraian", label: "Uraian Pengeluaran", type: "text", required: true },
      { key: "unit", label: "Unit Kerja", type: "text", required: true },
      { key: "pagu", label: "Pagu Anggaran (Rp)", type: "currency", required: true },
      { key: "realisasi", label: "Realisasi (Rp)", type: "currency", required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Normal", "Waspada", "Over Budget"],
        required: true,
      },
    ],
    columns: [
      { key: "tanggal", label: "Tanggal", format: "date" },
      { key: "kode", label: "Kode", mono: true },
      { key: "kategori", label: "Kategori" },
      { key: "uraian", label: "Uraian", bold: true },
      { key: "unit", label: "Unit" },
      { key: "pagu", label: "Pagu", format: "currency", align: "right" },
      { key: "realisasi", label: "Realisasi", format: "currency", align: "right" },
      {
        key: "_serapan",
        label: "Serapan",
        align: "right",
        compute: (r) => (r.pagu ? pf((Number(r.realisasi) / Number(r.pagu)) * 100) : "0,0%"),
      },
      { key: "status", label: "Status", format: "badge" },
    ],
    summarize: (rows) => {
      const pagu = rows.reduce((a, r) => a + (Number(r.pagu) || 0), 0);
      const real = rows.reduce((a, r) => a + (Number(r.realisasi) || 0), 0);
      const pct = pagu ? (real / pagu) * 100 : 0;
      const over = rows.filter((r) => r.status === "Over Budget").length;
      return [
        { label: "Total Pagu OPEX", value: formatRpCompact(pagu), sub: formatRp(pagu) },
        { label: "Total Realisasi", value: formatRpCompact(real), sub: `${pf(pct)} terserap`, tone: "brand" },
        { label: "Sisa Anggaran", value: formatRpCompact(Math.max(0, pagu - real)), sub: `${rows.length} pos tercatat` },
        { label: "Pos Over Budget", value: nf(over), sub: over > 0 ? "Perlu evaluasi" : "Terkendali", tone: over > 0 ? "danger" : "ok" },
      ];
    },
  },

  capex: {
    id: "capex",
    code: "02",
    group: "Anggaran & Biaya",
    title: "Rekapan Biaya CAPEX",
    shortTitle: "Biaya CAPEX",
    description: "Monitoring investasi modal, pengadaan aset strategis, dan progres penyelesaian.",
    dateField: "tanggal",
    statusField: "status",
    categoryField: "kategori",
    fields: [
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "kode", label: "Kode Proyek", type: "text", placeholder: "CPX-2026-01", required: true },
      {
        key: "kategori",
        label: "Kategori Investasi",
        type: "select",
        options: ["Perangkat IT & Server", "Renovasi & Infrastruktur", "Kendaraan Operasional", "Furnitur & Ruang Kelas", "Peralatan Audio Visual"],
        required: true,
      },
      { key: "proyek", label: "Nama Proyek / Aset", type: "text", required: true },
      { key: "vendor", label: "Vendor / Rekanan", type: "text", required: true },
      { key: "anggaran", label: "Anggaran (Rp)", type: "currency", required: true },
      { key: "realisasi", label: "Realisasi (Rp)", type: "currency", required: true },
      { key: "progres", label: "Progres Fisik (%)", type: "number", min: 0, max: 100, required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Perencanaan", "Pengadaan", "Selesai"],
        required: true,
      },
    ],
    columns: [
      { key: "tanggal", label: "Tanggal", format: "date" },
      { key: "kode", label: "Kode", mono: true },
      { key: "kategori", label: "Kategori" },
      { key: "proyek", label: "Proyek / Pengadaan", bold: true },
      { key: "vendor", label: "Vendor" },
      { key: "anggaran", label: "Anggaran", format: "currency", align: "right" },
      { key: "realisasi", label: "Realisasi", format: "currency", align: "right" },
      { key: "progres", label: "Progres", format: "percent", align: "right" },
      { key: "status", label: "Status", format: "badge" },
    ],
    summarize: (rows) => {
      const ang = rows.reduce((a, r) => a + (Number(r.anggaran) || 0), 0);
      const real = rows.reduce((a, r) => a + (Number(r.realisasi) || 0), 0);
      const avgProg = rows.length ? rows.reduce((a, r) => a + (Number(r.progres) || 0), 0) / rows.length : 0;
      const done = rows.filter((r) => r.status === "Selesai").length;
      return [
        { label: "Total Anggaran CAPEX", value: formatRpCompact(ang), sub: formatRp(ang) },
        { label: "Total Realisasi", value: formatRpCompact(real), sub: ang ? `${pf((real / ang) * 100)} dari pagu` : "0%", tone: "brand" },
        { label: "Rata-rata Progres", value: pf(avgProg), sub: `${rows.length} paket pengadaan` },
        { label: "Paket Selesai", value: `${nf(done)} / ${nf(rows.length)}`, sub: "Status serah terima", tone: "ok" },
      ];
    },
  },

  pendidikan: {
    id: "pendidikan",
    code: "03",
    group: "Anggaran & Biaya",
    title: "Rekapan Biaya Pendidikan",
    shortTitle: "Biaya Pendidikan",
    description: "Monitoring biaya penyelenggaraan pelatihan, diklat, honor pengajar, dan akomodasi peserta.",
    dateField: "tanggal",
    statusField: "status",
    categoryField: "kategori",
    fields: [
      { key: "tanggal", label: "Tanggal Mulai", type: "date", required: true },
      { key: "program", label: "Nama Program / Diklat", type: "text", required: true },
      {
        key: "kategori",
        label: "Jenis Program",
        type: "select",
        options: ["Kepemimpinan", "Teknis Operasional", "Sertifikasi Profesi", "Onboarding Pegawai", "Workshop Internal"],
        required: true,
      },
      { key: "batch", label: "Batch / Angkatan", type: "text", placeholder: "Batch IV", required: true },
      { key: "peserta", label: "Jumlah Peserta", type: "number", min: 1, required: true },
      { key: "biayaPengajar", label: "Biaya Pengajar (Rp)", type: "currency", required: true },
      { key: "biayaAkomodasi", label: "Akomodasi & Konsumsi (Rp)", type: "currency", required: true },
      { key: "biayaModul", label: "Modul & Perlengkapan (Rp)", type: "currency", required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Terjadwal", "Berlangsung", "Selesai"],
        required: true,
      },
    ],
    columns: [
      { key: "tanggal", label: "Tanggal", format: "date" },
      { key: "program", label: "Program Pendidikan", bold: true },
      { key: "kategori", label: "Jenis" },
      { key: "batch", label: "Batch" },
      { key: "peserta", label: "Peserta", format: "number", align: "right" },
      { key: "biayaPengajar", label: "Pengajar", format: "currency", align: "right" },
      { key: "biayaAkomodasi", label: "Akomodasi", format: "currency", align: "right" },
      {
        key: "_total",
        label: "Total Biaya",
        align: "right",
        bold: true,
        compute: (r) =>
          formatRp((Number(r.biayaPengajar) || 0) + (Number(r.biayaAkomodasi) || 0) + (Number(r.biayaModul) || 0)),
      },
      { key: "status", label: "Status", format: "badge" },
    ],
    summarize: (rows) => {
      const total = rows.reduce(
        (a, r) => a + (Number(r.biayaPengajar) || 0) + (Number(r.biayaAkomodasi) || 0) + (Number(r.biayaModul) || 0),
        0
      );
      const peserta = rows.reduce((a, r) => a + (Number(r.peserta) || 0), 0);
      const perPeserta = peserta ? total / peserta : 0;
      const done = rows.filter((r) => r.status === "Selesai").length;
      return [
        { label: "Total Biaya Pendidikan", value: formatRpCompact(total), sub: formatRp(total), tone: "brand" },
        { label: "Total Peserta", value: `${nf(peserta)} org`, sub: `${rows.length} angkatan/program` },
        { label: "Rata-rata / Peserta", value: formatRpCompact(perPeserta), sub: "Biaya efektif per orang" },
        { label: "Program Selesai", value: `${nf(done)} / ${nf(rows.length)}`, sub: "Terlaksana", tone: "ok" },
      ];
    },
  },

  guesthouse: {
    id: "guesthouse",
    code: "04",
    group: "Fasilitas & SDM",
    title: "Pemakaian Guest House",
    shortTitle: "Guest House",
    description: "Monitoring reservasi kamar, check-in/check-out tamu dinas, dan utilisasi Guest House.",
    dateField: "checkIn",
    statusField: "status",
    categoryField: "tipe",
    fields: [
      { key: "kamar", label: "Nomor / Nama Kamar", type: "text", placeholder: "GH-101", required: true },
      {
        key: "tipe",
        label: "Tipe Kamar",
        type: "select",
        options: ["VIP Suite", "Deluxe", "Standard Twin", "Standard Single"],
        required: true,
      },
      { key: "tamu", label: "Nama Tamu", type: "text", required: true },
      { key: "instansi", label: "Unit / Instansi", type: "text", required: true },
      { key: "checkIn", label: "Check-in", type: "date", required: true },
      { key: "checkOut", label: "Check-out", type: "date", required: true },
      { key: "malam", label: "Durasi (Malam)", type: "number", min: 1, required: true },
      { key: "keperluan", label: "Keperluan", type: "text", required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Reservasi", "Check-in", "Selesai", "Batal"],
        required: true,
      },
    ],
    columns: [
      { key: "kamar", label: "Kamar", mono: true, bold: true },
      { key: "tipe", label: "Tipe" },
      { key: "tamu", label: "Nama Tamu", bold: true },
      { key: "instansi", label: "Unit / Instansi" },
      { key: "checkIn", label: "Check-in", format: "date" },
      { key: "checkOut", label: "Check-out", format: "date" },
      { key: "malam", label: "Malam", format: "number", align: "right" },
      { key: "keperluan", label: "Keperluan" },
      { key: "status", label: "Status", format: "badge" },
    ],
    summarize: (rows) => {
      const aktif = rows.filter((r) => r.status === "Check-in").length;
      const resv = rows.filter((r) => r.status === "Reservasi").length;
      const malam = rows.filter((r) => r.status !== "Batal").reduce((a, r) => a + (Number(r.malam) || 0), 0);
      const done = rows.filter((r) => r.status === "Selesai").length;
      return [
        { label: "Sedang Check-in", value: `${nf(aktif)} kamar`, sub: "Terisi aktif saat ini", tone: "brand" },
        { label: "Reservasi Mendatang", value: `${nf(resv)} kamar`, sub: "Menunggu kedatangan", tone: resv > 0 ? "warn" : undefined },
        { label: "Total Malam Terpakai", value: `${nf(malam)} malam`, sub: `${rows.length} catatan reservasi` },
        { label: "Kunjungan Selesai", value: nf(done), sub: "Check-out tercatat", tone: "ok" },
      ];
    },
  },

  driver: {
    id: "driver",
    code: "05",
    group: "Fasilitas & SDM",
    title: "Jadwal Driver",
    shortTitle: "Jadwal Driver",
    description: "Monitoring penugasan harian driver, ketersediaan kendaraan operasional, dan tujuan dinas.",
    dateField: "tanggal",
    statusField: "status",
    categoryField: "kendaraan",
    fields: [
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "jam", label: "Jam Berangkat", type: "text", placeholder: "07:30", required: true },
      { key: "driver", label: "Nama Driver", type: "text", required: true },
      {
        key: "kendaraan",
        label: "Kendaraan",
        type: "select",
        options: ["Toyota Innova Zenix", "Toyota HiAce Commuter", "Toyota Avanza", "Mitsubishi Xpander", "Bus Operasional 30 Seat"],
        required: true,
      },
      { key: "nopol", label: "No. Polisi", type: "text", placeholder: "B 1428 KMO", required: true },
      { key: "pemohon", label: "Pemohon / Unit", type: "text", required: true },
      { key: "tujuan", label: "Tujuan Dinas", type: "text", required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Terjadwal", "Bertugas", "Selesai"],
        required: true,
      },
    ],
    columns: [
      { key: "tanggal", label: "Tanggal", format: "date" },
      { key: "jam", label: "Jam", mono: true },
      { key: "driver", label: "Driver", bold: true },
      { key: "kendaraan", label: "Kendaraan" },
      { key: "nopol", label: "No. Polisi", mono: true },
      { key: "pemohon", label: "Pemohon / Unit" },
      { key: "tujuan", label: "Tujuan" },
      { key: "status", label: "Status", format: "badge" },
    ],
    summarize: (rows) => {
      const tugas = rows.filter((r) => r.status === "Bertugas").length;
      const jadwal = rows.filter((r) => r.status === "Terjadwal").length;
      const selesai = rows.filter((r) => r.status === "Selesai").length;
      const drivers = new Set(rows.map((r) => r.driver)).size;
      return [
        { label: "Total Penugasan", value: nf(rows.length), sub: `${drivers} driver aktif` },
        { label: "Sedang Bertugas", value: nf(tugas), sub: "Di lapangan saat ini", tone: "warn" },
        { label: "Terjadwal", value: nf(jadwal), sub: "Menunggu keberangkatan", tone: "brand" },
        { label: "Selesai", value: nf(selesai), sub: "Trip tuntas", tone: "ok" },
      ];
    },
  },

  cuti: {
    id: "cuti",
    code: "06",
    group: "Fasilitas & SDM",
    title: "Register Cuti Pegawai",
    shortTitle: "Cuti Pegawai",
    description: "Monitoring hak cuti tahunan, pengajuan, persetujuan, dan sisa saldo cuti pegawai.",
    dateField: "mulai",
    statusField: "status",
    categoryField: "jenis",
    fields: [
      { key: "nip", label: "NIP / ID Pegawai", type: "text", placeholder: "PEG-2019041", required: true },
      { key: "nama", label: "Nama Pegawai", type: "text", required: true },
      { key: "unit", label: "Unit Kerja", type: "text", required: true },
      {
        key: "jenis",
        label: "Jenis Cuti",
        type: "select",
        options: ["Cuti Tahunan", "Cuti Sakit", "Cuti Alasan Penting", "Cuti Besar", "Cuti Melahirkan"],
        required: true,
      },
      { key: "mulai", label: "Tanggal Mulai", type: "date", required: true },
      { key: "selesai", label: "Tanggal Selesai", type: "date", required: true },
      { key: "lama", label: "Lama (Hari)", type: "number", min: 1, required: true },
      { key: "hak", label: "Hak Cuti (Hari)", type: "number", min: 0, required: true },
      { key: "sisa", label: "Sisa Cuti (Hari)", type: "number", min: 0, required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Menunggu", "Disetujui", "Ditolak"],
        required: true,
      },
    ],
    columns: [
      { key: "nip", label: "NIP / ID", mono: true },
      { key: "nama", label: "Nama Pegawai", bold: true },
      { key: "unit", label: "Unit Kerja" },
      { key: "jenis", label: "Jenis Cuti" },
      { key: "mulai", label: "Mulai", format: "date" },
      { key: "selesai", label: "Selesai", format: "date" },
      { key: "lama", label: "Hari", format: "number", align: "right" },
      { key: "sisa", label: "Sisa Hak", format: "number", align: "right" },
      { key: "status", label: "Status", format: "badge" },
    ],
    summarize: (rows) => {
      const wait = rows.filter((r) => r.status === "Menunggu").length;
      const ok = rows.filter((r) => r.status === "Disetujui").length;
      const totalHari = rows.filter((r) => r.status === "Disetujui").reduce((a, r) => a + (Number(r.lama) || 0), 0);
      const lowSisa = rows.filter((r) => Number(r.sisa) <= 2).length;
      return [
        { label: "Total Pengajuan", value: nf(rows.length), sub: "Register cuti tercatat" },
        { label: "Menunggu Persetujuan", value: nf(wait), sub: "Perlu verifikasi atasan", tone: wait > 0 ? "warn" : "ok" },
        { label: "Disetujui", value: nf(ok), sub: `${nf(totalHari)} hari terealisasi`, tone: "ok" },
        { label: "Sisa Cuti ≤ 2 Hari", value: nf(lowSisa), sub: "Pegawai mendekati batas", tone: lowSisa > 0 ? "brand" : undefined },
      ];
    },
  },

  occupancy: {
    id: "occupancy",
    code: "07",
    group: "Fasilitas & SDM",
    title: "Occupancy Asrama & Hotel",
    shortTitle: "Occupancy Asrama",
    description: "Monitoring tingkat hunian harian asrama diklat, penggunaan hotel mitra, dan biaya akomodasi.",
    dateField: "tanggal",
    statusField: "fasilitas",
    categoryField: "fasilitas",
    fields: [
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      {
        key: "fasilitas",
        label: "Fasilitas",
        type: "select",
        options: ["Asrama Blok A", "Asrama Blok B", "Asrama VIP", "Hotel Mitra"],
        required: true,
      },
      { key: "totalKamar", label: "Total Kamar", type: "number", min: 1, required: true },
      { key: "terisi", label: "Kamar Terisi", type: "number", min: 0, required: true },
      { key: "tarif", label: "Tarif / Kamar (Rp)", type: "currency", required: true },
      { key: "kegiatan", label: "Kegiatan / Batch", type: "text", required: true },
    ],
    columns: [
      { key: "tanggal", label: "Tanggal", format: "date" },
      { key: "fasilitas", label: "Fasilitas", bold: true },
      { key: "totalKamar", label: "Kapasitas", format: "number", align: "right" },
      { key: "terisi", label: "Terisi", format: "number", align: "right" },
      {
        key: "_okupansi",
        label: "Okupansi",
        align: "right",
        bold: true,
        compute: (r) => (r.totalKamar ? pf((Number(r.terisi) / Number(r.totalKamar)) * 100) : "0,0%"),
      },
      { key: "tarif", label: "Tarif/Kamar", format: "currency", align: "right" },
      {
        key: "_biaya",
        label: "Total Biaya",
        align: "right",
        compute: (r) => formatRp((Number(r.terisi) || 0) * (Number(r.tarif) || 0)),
      },
      { key: "kegiatan", label: "Kegiatan" },
    ],
    summarize: (rows) => {
      const cap = rows.reduce((a, r) => a + (Number(r.totalKamar) || 0), 0);
      const occ = rows.reduce((a, r) => a + (Number(r.terisi) || 0), 0);
      const rate = cap ? (occ / cap) * 100 : 0;
      const biaya = rows.reduce((a, r) => a + (Number(r.terisi) || 0) * (Number(r.tarif) || 0), 0);
      const hotel = rows.filter((r) => r.fasilitas === "Hotel Mitra").reduce((a, r) => a + (Number(r.terisi) || 0), 0);
      return [
        { label: "Rata-rata Okupansi", value: pf(rate), sub: `${nf(occ)} / ${nf(cap)} kamar-hari`, tone: "brand" },
        { label: "Kamar Terisi", value: nf(occ), sub: `${rows.length} catatan harian` },
        { label: "Penggunaan Hotel Mitra", value: `${nf(hotel)} kamar`, sub: "Overflow / peserta luar", tone: hotel > 0 ? "warn" : "ok" },
        { label: "Estimasi Biaya Hunian", value: formatRpCompact(biaya), sub: formatRp(biaya) },
      ];
    },
  },

  atk: {
    id: "atk",
    code: "08",
    group: "Logistik & Aset",
    title: "Rekap ATK Keluar Masuk",
    shortTitle: "ATK Keluar Masuk",
    description: "Monitoring mutasi barang masuk & keluar alat tulis kantor, penerima unit, dan stok akhir.",
    dateField: "tanggal",
    statusField: "jenis",
    categoryField: "satuan",
    fields: [
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "kode", label: "Kode Barang", type: "text", placeholder: "ATK-001", required: true },
      { key: "nama", label: "Nama ATK", type: "text", required: true },
      {
        key: "satuan",
        label: "Satuan",
        type: "select",
        options: ["Rim", "Pack", "Box", "Pcs", "Botol", "Roll"],
        required: true,
      },
      {
        key: "jenis",
        label: "Jenis Transaksi",
        type: "select",
        options: ["Masuk", "Keluar"],
        required: true,
      },
      { key: "jumlah", label: "Jumlah", type: "number", min: 1, required: true },
      { key: "stokAkhir", label: "Stok Akhir", type: "number", min: 0, required: true },
      { key: "unit", label: "Unit / Penerima", type: "text", required: true },
      { key: "keterangan", label: "Keterangan", type: "text" },
    ],
    columns: [
      { key: "tanggal", label: "Tanggal", format: "date" },
      { key: "kode", label: "Kode", mono: true },
      { key: "nama", label: "Nama ATK", bold: true },
      { key: "satuan", label: "Satuan" },
      { key: "jenis", label: "Mutasi", format: "badge" },
      { key: "jumlah", label: "Jumlah", format: "number", align: "right" },
      { key: "stokAkhir", label: "Stok Akhir", format: "number", align: "right", bold: true },
      { key: "unit", label: "Unit / Penerima" },
      { key: "keterangan", label: "Keterangan" },
    ],
    summarize: (rows) => {
      const masuk = rows.filter((r) => r.jenis === "Masuk").reduce((a, r) => a + (Number(r.jumlah) || 0), 0);
      const keluar = rows.filter((r) => r.jenis === "Keluar").reduce((a, r) => a + (Number(r.jumlah) || 0), 0);
      const kritis = rows.filter((r) => Number(r.stokAkhir) <= 10).length;
      return [
        { label: "Total Transaksi", value: nf(rows.length), sub: "Mutasi ATK tercatat" },
        { label: "Total Barang Masuk", value: nf(masuk), sub: "Penambahan stok", tone: "ok" },
        { label: "Total Barang Keluar", value: nf(keluar), sub: "Distribusi ke unit", tone: "brand" },
        { label: "Stok Menipis (≤10)", value: nf(kritis), sub: kritis > 0 ? "Perlu restock segera" : "Stok aman", tone: kritis > 0 ? "danger" : "ok" },
      ];
    },
  },

  inventaris: {
    id: "inventaris",
    code: "09",
    group: "Logistik & Aset",
    title: "Rekap Inventaris Kantor",
    shortTitle: "Inventaris Kantor",
    description: "Register aset kantor, lokasi penempatan, nilai perolehan, kondisi fisik, dan penanggung jawab.",
    dateField: "tanggal",
    statusField: "kondisi",
    categoryField: "kategori",
    fields: [
      { key: "tanggal", label: "Tgl Perolehan", type: "date", required: true },
      { key: "kode", label: "Kode Aset", type: "text", placeholder: "INV-IT-001", required: true },
      { key: "nama", label: "Nama Barang / Aset", type: "text", required: true },
      {
        key: "kategori",
        label: "Kategori Aset",
        type: "select",
        options: ["Elektronik & IT", "Furnitur Kantor", "Audio Visual", "Peralatan Kelas", "Kendaraan", "Mesin & Utilitas"],
        required: true,
      },
      { key: "lokasi", label: "Lokasi / Ruangan", type: "text", required: true },
      { key: "jumlah", label: "Jumlah Unit", type: "number", min: 1, required: true },
      { key: "nilai", label: "Nilai Perolehan (Rp)", type: "currency", required: true },
      {
        key: "kondisi",
        label: "Kondisi",
        type: "select",
        options: ["Baik", "Rusak Ringan", "Rusak Berat"],
        required: true,
      },
      { key: "pj", label: "Penanggung Jawab", type: "text", required: true },
    ],
    columns: [
      { key: "kode", label: "Kode Aset", mono: true },
      { key: "nama", label: "Nama Aset", bold: true },
      { key: "kategori", label: "Kategori" },
      { key: "lokasi", label: "Lokasi" },
      { key: "jumlah", label: "Unit", format: "number", align: "right" },
      { key: "tanggal", label: "Perolehan", format: "date" },
      { key: "nilai", label: "Nilai Aset", format: "currency", align: "right" },
      { key: "kondisi", label: "Kondisi", format: "badge" },
      { key: "pj", label: "Penanggung Jawab" },
    ],
    summarize: (rows) => {
      const units = rows.reduce((a, r) => a + (Number(r.jumlah) || 0), 0);
      const nilai = rows.reduce((a, r) => a + (Number(r.nilai) || 0), 0);
      const baik = rows.filter((r) => r.kondisi === "Baik").reduce((a, r) => a + (Number(r.jumlah) || 0), 0);
      const rusak = rows.filter((r) => r.kondisi !== "Baik").reduce((a, r) => a + (Number(r.jumlah) || 0), 0);
      return [
        { label: "Total Unit Aset", value: nf(units), sub: `${rows.length} jenis inventaris` },
        { label: "Total Nilai Aset", value: formatRpCompact(nilai), sub: formatRp(nilai), tone: "brand" },
        { label: "Kondisi Baik", value: nf(baik), sub: units ? `${pf((baik / units) * 100)} layak pakai` : "0%", tone: "ok" },
        { label: "Perlu Perbaikan", value: nf(rusak), sub: "Rusak ringan & berat", tone: rusak > 0 ? "danger" : "ok" },
      ];
    },
  },
};

export const MODULE_LIST = Object.values(MODULES);

export function filterByPeriod(rows, dateField, period) {
  if (!dateField || period === "tahunan" || !rows.length) return rows;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const todayStr = `${y}-${m}-${d}`;
  const monthPrefix = `${y}-${m}`;

  if (period === "harian") {
    const exact = rows.filter((r) => String(r[dateField] || "").slice(0, 10) === todayStr);
    if (exact.length > 0) return exact;
    // Fallback to latest recorded date in dataset so demo daily view is always informative
    const latest = rows.reduce((max, r) => {
      const dt = String(r[dateField] || "").slice(0, 10);
      return dt > max ? dt : max;
    }, "");
    return latest ? rows.filter((r) => String(r[dateField] || "").slice(0, 10) === latest) : rows;
  }

  if (period === "bulanan") {
    const curMonth = rows.filter((r) => String(r[dateField] || "").slice(0, 7) === monthPrefix);
    if (curMonth.length > 0) return curMonth;
    const latestMonth = rows.reduce((max, r) => {
      const ym = String(r[dateField] || "").slice(0, 7);
      return ym > max ? ym : max;
    }, "");
    return latestMonth ? rows.filter((r) => String(r[dateField] || "").slice(0, 7) === latestMonth) : rows;
  }

  return rows;
}
