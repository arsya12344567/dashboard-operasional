// Realistic Indonesian operational demo dataset spanning daily, monthly, and yearly views (2026)

export function createDemoData() {
  return {
    opex: [
      { id: 1, tanggal: "2026-12-09", kode: "OPX-2026-01", kategori: "Utilitas & Listrik", uraian: "Tagihan Listrik & Air Gedung Diklat", unit: "Bagian Umum", pagu: 85000000, realisasi: 76500000, status: "Normal" },
      { id: 2, tanggal: "2026-12-08", kode: "OPX-2026-02", kategori: "Pemeliharaan Gedung", uraian: "Servis Berkala AC Sentral & Chiller", unit: "Sarana Prasarana", pagu: 60000000, realisasi: 57200000, status: "Waspada" },
      { id: 3, tanggal: "2026-12-05", kode: "OPX-2026-03", kategori: "Konsumsi & Rapat", uraian: "Konsumsi Rapat Koordinasi Triwulan IV", unit: "Sekretariat", pagu: 32000000, realisasi: 34800000, status: "Over Budget" },
      { id: 4, tanggal: "2026-11-22", kode: "OPX-2026-04", kategori: "Transportasi & BBM", uraian: "BBM & Tol Kendaraan Operasional Nov", unit: "Transportasi", pagu: 45000000, realisasi: 39100000, status: "Normal" },
      { id: 5, tanggal: "2026-11-15", kode: "OPX-2026-05", kategori: "Operasional Kantor", uraian: "Langganan Internet Fiber Dedicated & Cloud", unit: "Divisi TI", pagu: 40000000, realisasi: 38000000, status: "Normal" },
      { id: 6, tanggal: "2026-10-19", kode: "OPX-2026-06", kategori: "Pemeliharaan Gedung", uraian: "Perawatan Taman, Kebersihan & Keamanan", unit: "Bagian Umum", pagu: 95000000, realisasi: 88400000, status: "Normal" },
    ],
    capex: [
      { id: 1, tanggal: "2026-12-09", kode: "CPX-2026-01", kategori: "Perangkat IT & Server", proyek: "Pengadaan 25 Unit Laptop Instruktur & Server Rack", vendor: "PT Mitra Solusi Digital", anggaran: 420000000, realisasi: 395000000, progres: 95, status: "Pengadaan" },
      { id: 2, tanggal: "2026-12-02", kode: "CPX-2026-02", kategori: "Renovasi & Infrastruktur", proyek: "Renovasi Kamar Asrama Blok B Lantai 2", vendor: "CV Karya Bangun Nusantara", anggaran: 650000000, realisasi: 618000000, progres: 100, status: "Selesai" },
      { id: 3, tanggal: "2026-11-18", kode: "CPX-2026-03", kategori: "Peralatan Audio Visual", proyek: "Upgrade Smartboard & Sound System Auditorium", vendor: "PT Sinergi Visual Indonesia", anggaran: 280000000, realisasi: 264500000, progres: 100, status: "Selesai" },
      { id: 4, tanggal: "2026-10-10", kode: "CPX-2026-04", kategori: "Kendaraan Operasional", proyek: "Pengadaan 1 Unit Toyota HiAce Commuter", vendor: "Auto2000 Fleet Corporate", anggaran: 580000000, realisasi: 575000000, progres: 100, status: "Selesai" },
      { id: 5, tanggal: "2026-12-06", kode: "CPX-2026-05", kategori: "Furnitur & Ruang Kelas", proyek: "Pengadaan Meja Lipat & Kursi Ergonomis Kelas", vendor: "PT Graha Interior Prima", anggaran: 190000000, realisasi: 72000000, progres: 40, status: "Perencanaan" },
    ],
    pendidikan: [
      { id: 1, tanggal: "2026-12-09", program: "Diklat Kepemimpinan Manajerial Tingkat Madya", kategori: "Kepemimpinan", batch: "Batch IV", peserta: 40, biayaPengajar: 48000000, biayaAkomodasi: 92000000, biayaModul: 16000000, status: "Berlangsung" },
      { id: 2, tanggal: "2026-12-03", program: "Sertifikasi Manajemen Risiko Operasional", kategori: "Sertifikasi Profesi", batch: "Batch II", peserta: 30, biayaPengajar: 42000000, biayaAkomodasi: 68000000, biayaModul: 14500000, status: "Selesai" },
      { id: 3, tanggal: "2026-11-20", program: "Pelatihan Analisis Data & Otomasi Pelaporan", kategori: "Teknis Operasional", batch: "Batch III", peserta: 35, biayaPengajar: 35000000, biayaAkomodasi: 54000000, biayaModul: 11200000, status: "Selesai" },
      { id: 4, tanggal: "2026-10-14", program: "Onboarding Pegawai Baru Gelombang II", kategori: "Onboarding Pegawai", batch: "Gel. II", peserta: 60, biayaPengajar: 28000000, biayaAkomodasi: 115000000, biayaModul: 22000000, status: "Selesai" },
      { id: 5, tanggal: "2026-12-16", program: "Workshop Tata Kelola Aset & Pengadaan", kategori: "Workshop Internal", batch: "Batch I", peserta: 25, biayaPengajar: 18000000, biayaAkomodasi: 32000000, biayaModul: 7500000, status: "Terjadwal" },
    ],
    guesthouse: [
      { id: 1, kamar: "GH-101", tipe: "VIP Suite", tamu: "Ir. Hendra Wijaya", instansi: "Direktorat Operasional Pusat", checkIn: "2026-12-09", checkOut: "2026-12-11", malam: 2, keperluan: "Narasumber Diklat Kepemimpinan", status: "Check-in" },
      { id: 2, kamar: "GH-102", tipe: "Deluxe", tamu: "Dr. Ratna Sari Dewi", instansi: "Konsultan Akademik", checkIn: "2026-12-09", checkOut: "2026-12-12", malam: 3, keperluan: "Asesor Sertifikasi Profesi", status: "Check-in" },
      { id: 3, kamar: "GH-201", tipe: "Standard Twin", tamu: "Budi Santoso & Rekan", instansi: "Tim Audit Internal", checkIn: "2026-12-10", checkOut: "2026-12-13", malam: 3, keperluan: "Audit Tahunan Unit", status: "Reservasi" },
      { id: 4, kamar: "GH-204", tipe: "Standard Single", tamu: "Ahmad Fauzi", instansi: "Kantor Wilayah Bandung", checkIn: "2026-12-04", checkOut: "2026-12-06", malam: 2, keperluan: "Rapat Evaluasi Anggaran", status: "Selesai" },
      { id: 5, kamar: "GH-103", tipe: "Deluxe", tamu: "Siti Rahmawati", instansi: "Kantor Wilayah Semarang", checkIn: "2026-11-27", checkOut: "2026-11-29", malam: 2, keperluan: "Koordinasi Program 2027", status: "Selesai" },
    ],
    driver: [
      { id: 1, tanggal: "2026-12-09", jam: "07:30", driver: "Slamet Riyadi", kendaraan: "Toyota Innova Zenix", nopol: "B 1428 KMO", pemohon: "Kepala Pusat Diklat", tujuan: "Kantor Pusat — Rapat Pimpinan", status: "Bertugas" },
      { id: 2, tanggal: "2026-12-09", jam: "09:00", driver: "Agus Supriyanto", kendaraan: "Toyota HiAce Commuter", nopol: "B 7291 KDA", pemohon: "Panitia Batch IV", tujuan: "Bandara Soekarno-Hatta (Penjemputan Narasumber)", status: "Terjadwal" },
      { id: 3, tanggal: "2026-12-09", jam: "13:30", driver: "Dedi Kurniawan", kendaraan: "Toyota Avanza", nopol: "B 2094 KMO", pemohon: "Divisi Logistik", tujuan: "Pengambilan Modul Cetak — Kemayoran", status: "Terjadwal" },
      { id: 4, tanggal: "2026-12-08", jam: "08:00", driver: "Wahyu Hidayat", kendaraan: "Bus Operasional 30 Seat", nopol: "B 7810 KDB", pemohon: "Panitia Sertifikasi", tujuan: "Kunjungan Lapangan — Kawasan Industri Cikarang", status: "Selesai" },
      { id: 5, tanggal: "2026-12-07", jam: "10:15", driver: "Slamet Riyadi", kendaraan: "Mitsubishi Xpander", nopol: "B 1882 KMO", pemohon: "Bagian Keuangan", tujuan: "Bank Mitra & KPPN Jakarta", status: "Selesai" },
    ],
    cuti: [
      { id: 1, nip: "PEG-2019041", nama: "Rina Kusumawati", unit: "Bagian Keuangan", jenis: "Cuti Tahunan", mulai: "2026-12-09", selesai: "2026-12-11", lama: 3, hak: 12, sisa: 4, status: "Disetujui" },
      { id: 2, nip: "PEG-2020112", nama: "Dimas Pratama", unit: "Divisi TI & Sistem", jenis: "Cuti Tahunan", mulai: "2026-12-14", selesai: "2026-12-16", lama: 3, hak: 12, sisa: 2, status: "Menunggu" },
      { id: 3, nip: "PEG-2018023", nama: "Eko Prasetyo", unit: "Sarana Prasarana", jenis: "Cuti Alasan Penting", mulai: "2026-12-09", selesai: "2026-12-10", lama: 2, hak: 12, sisa: 6, status: "Disetujui" },
      { id: 4, nip: "PEG-2021087", nama: "Nadia Putri Lestari", unit: "Akademik & Kurikulum", jenis: "Cuti Sakit", mulai: "2026-12-04", selesai: "2026-12-05", lama: 2, hak: 12, sisa: 9, status: "Disetujui" },
      { id: 5, nip: "PEG-2017009", nama: "Bambang Hermawan", unit: "Bagian Umum", jenis: "Cuti Tahunan", mulai: "2026-12-21", selesai: "2026-12-24", lama: 4, hak: 12, sisa: 1, status: "Menunggu" },
    ],
    occupancy: [
      { id: 1, tanggal: "2026-12-09", fasilitas: "Asrama Blok A", totalKamar: 40, terisi: 36, tarif: 350000, kegiatan: "Diklat Kepemimpinan Batch IV" },
      { id: 2, tanggal: "2026-12-09", fasilitas: "Asrama Blok B", totalKamar: 30, terisi: 24, tarif: 325000, kegiatan: "Sertifikasi Manajemen Risiko" },
      { id: 3, tanggal: "2026-12-09", fasilitas: "Hotel Mitra", totalKamar: 15, terisi: 10, tarif: 780000, kegiatan: "Overflow Peserta & Pengajar Eksternal" },
      { id: 4, tanggal: "2026-12-08", fasilitas: "Asrama Blok A", totalKamar: 40, terisi: 38, tarif: 350000, kegiatan: "Diklat Kepemimpinan Batch IV" },
      { id: 5, tanggal: "2026-11-20", fasilitas: "Asrama VIP", totalKamar: 12, terisi: 9, tarif: 550000, kegiatan: "Rapat Kerja Nasional" },
    ],
    atk: [
      { id: 1, tanggal: "2026-12-09", kode: "ATK-001", nama: "Kertas HVS A4 80gr (Sinar Dunia)", satuan: "Rim", jenis: "Keluar", jumlah: 15, stokAkhir: 32, unit: "Panitia Diklat Batch IV", keterangan: "Cetak modul peserta" },
      { id: 2, tanggal: "2026-12-09", kode: "ATK-014", nama: "Spidol Whiteboard Snowman Hitam", satuan: "Box", jenis: "Keluar", jumlah: 4, stokAkhir: 6, unit: "Ruang Kelas Lt. 2", keterangan: "Stok menipis, perlu pengadaan" },
      { id: 3, tanggal: "2026-12-08", kode: "ATK-003", nama: "Tinta Printer Epson 003 CMYK", satuan: "Botol", jenis: "Masuk", jumlah: 24, stokAkhir: 28, unit: "Gudang Logistik", keterangan: "Pembelian rutin Desember" },
      { id: 4, tanggal: "2026-12-06", kode: "ATK-021", nama: "Pulpen Gel 0.5mm Biru/Hitam", satuan: "Box", jenis: "Keluar", jumlah: 6, stokAkhir: 9, unit: "Sekretariat & Keuangan", keterangan: "Pemakaian operasional" },
      { id: 5, tanggal: "2026-11-28", kode: "ATK-008", nama: "Map Binder & Ordner Folio", satuan: "Pcs", jenis: "Masuk", jumlah: 50, stokAkhir: 64, unit: "Gudang Logistik", keterangan: "Arsip laporan akhir tahun" },
    ],
    inventaris: [
      { id: 1, tanggal: "2026-03-15", kode: "INV-IT-001", nama: "Laptop ThinkPad X1 Carbon Gen 12", kategori: "Elektronik & IT", lokasi: "Ruang Instruktur", jumlah: 15, nilai: 345000000, kondisi: "Baik", pj: "Dimas Pratama" },
      { id: 2, tanggal: "2026-06-10", kode: "INV-AV-012", nama: "Interactive Smartboard 75 Inch", kategori: "Audio Visual", lokasi: "Auditorium Utama", jumlah: 3, nilai: 186000000, kondisi: "Baik", pj: "Eko Prasetyo" },
      { id: 3, tanggal: "2025-08-20", kode: "INV-FR-045", nama: "Meja & Kursi Kelas Ergonomis", kategori: "Furnitur Kantor", lokasi: "Kelas 201–204", jumlah: 80, nilai: 144000000, kondisi: "Baik", pj: "Bambang Hermawan" },
      { id: 4, tanggal: "2024-04-12", kode: "INV-IT-019", nama: "Proyektor Laser Epson 5000 Lumens", kategori: "Audio Visual", lokasi: "Kelas 102", jumlah: 2, nilai: 46000000, kondisi: "Rusak Ringan", pj: "Eko Prasetyo" },
      { id: 5, tanggal: "2023-11-05", kode: "INV-MS-007", nama: "Mesin Fotokopi Multifungsi A3", kategori: "Mesin & Utilitas", lokasi: "Ruang Arsip Lt. 1", jumlah: 1, nilai: 68000000, kondisi: "Rusak Berat", pj: "Rina Kusumawati" },
    ],
  };
}
