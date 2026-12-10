import { useMemo } from "react";
import { AlertTriangle, ArrowRight, BedDouble, Car, Clock, Package } from "lucide-react";
import {
  filterByPeriod,
  formatDate,
  formatRp,
  formatRpCompact,
  MODULE_LIST,
  nf,
  pf,
} from "../config/modules";
import { useApp } from "../context/AppContext";

export default function DashboardPage({ setPage }) {
  const { state, period } = useApp();

  const scoped = useMemo(() => {
    const out = {};
    MODULE_LIST.forEach((m) => {
      out[m.id] = filterByPeriod(state.data[m.id] || [], m.dateField, period);
    });
    return out;
  }, [state.data, period]);

  const fin = useMemo(() => {
    const opexPagu = scoped.opex.reduce((a, r) => a + (Number(r.pagu) || 0), 0);
    const opexReal = scoped.opex.reduce((a, r) => a + (Number(r.realisasi) || 0), 0);
    const capexPagu = scoped.capex.reduce((a, r) => a + (Number(r.anggaran) || 0), 0);
    const capexReal = scoped.capex.reduce((a, r) => a + (Number(r.realisasi) || 0), 0);
    const pendReal = scoped.pendidikan.reduce(
      (a, r) => a + (Number(r.biayaPengajar) || 0) + (Number(r.biayaAkomodasi) || 0) + (Number(r.biayaModul) || 0),
      0
    );
    const totalPagu = opexPagu + capexPagu + pendReal;
    const totalReal = opexReal + capexReal + pendReal;
    const maxVal = Math.max(opexPagu, opexReal, capexPagu, capexReal, pendReal, 1);
    return {
      opexPagu,
      opexReal,
      capexPagu,
      capexReal,
      pendReal,
      totalPagu,
      totalReal,
      maxVal,
      serapan: totalPagu ? (totalReal / totalPagu) * 100 : 0,
    };
  }, [scoped]);

  const ops = useMemo(() => {
    const cap = scoped.occupancy.reduce((a, r) => a + (Number(r.totalKamar) || 0), 0);
    const occ = scoped.occupancy.reduce((a, r) => a + (Number(r.terisi) || 0), 0);
    const occRate = cap ? (occ / cap) * 100 : 0;
    const ghAktif = scoped.guesthouse.filter((r) => r.status === "Check-in").length;
    const driverAktif = scoped.driver.filter((r) => r.status !== "Selesai").length;
    const cutiWait = scoped.cuti.filter((r) => r.status === "Menunggu").length;
    const atkLow = scoped.atk.filter((r) => Number(r.stokAkhir) <= 10).length;
    return { cap, occ, occRate, ghAktif, driverAktif, cutiWait, atkLow };
  }, [scoped]);

  // Actionable alerts across modules
  const alerts = useMemo(() => {
    const items = [];
    scoped.opex
      .filter((r) => r.status === "Over Budget" || r.status === "Waspada")
      .forEach((r) =>
        items.push({
          id: `opx-${r.id}`,
          mod: "opex",
          tag: r.status,
          tone: r.status === "Over Budget" ? "danger" : "warn",
          title: r.uraian,
          meta: `OPEX · Realisasi ${formatRpCompact(r.realisasi)} / Pagu ${formatRpCompact(r.pagu)}`,
        })
      );
    scoped.cuti
      .filter((r) => r.status === "Menunggu")
      .forEach((r) =>
        items.push({
          id: `cuti-${r.id}`,
          mod: "cuti",
          tag: "Menunggu",
          tone: "warn",
          title: `Pengajuan ${r.jenis} — ${r.nama}`,
          meta: `${r.unit} · ${formatDate(r.mulai)} (${r.lama} hari)`,
        })
      );
    scoped.atk
      .filter((r) => Number(r.stokAkhir) <= 10)
      .forEach((r) =>
        items.push({
          id: `atk-${r.id}`,
          mod: "atk",
          tag: "Stok Menipis",
          tone: "danger",
          title: r.nama,
          meta: `ATK · Sisa stok ${r.stokAkhir} ${r.satuan}`,
        })
      );
    scoped.inventaris
      .filter((r) => r.kondisi !== "Baik")
      .forEach((r) =>
        items.push({
          id: `inv-${r.id}`,
          mod: "inventaris",
          tag: r.kondisi,
          tone: r.kondisi === "Rusak Berat" ? "danger" : "warn",
          title: r.nama,
          meta: `Inventaris · ${r.lokasi} (${r.kode})`,
        })
      );
    return items.slice(0, 6);
  }, [scoped]);

  // Operational agenda (Driver + Guest House + Active Pendidikan)
  const agenda = useMemo(() => {
    const list = [];
    scoped.driver.slice(0, 3).forEach((d) =>
      list.push({
        id: `drv-${d.id}`,
        mod: "driver",
        time: d.jam || formatDate(d.tanggal),
        type: "Driver",
        title: `${d.driver} · ${d.tujuan}`,
        sub: `${d.kendaraan} (${d.nopol}) — ${d.pemohon}`,
        status: d.status,
      })
    );
    scoped.guesthouse.slice(0, 2).forEach((g) =>
      list.push({
        id: `gh-${g.id}`,
        mod: "guesthouse",
        time: formatDate(g.checkIn),
        type: "Guest House",
        title: `${g.kamar} — ${g.tamu}`,
        sub: `${g.instansi} · ${g.malam} malam (${g.keperluan})`,
        status: g.status,
      })
    );
    scoped.pendidikan.slice(0, 1).forEach((p) =>
      list.push({
        id: `pnd-${p.id}`,
        mod: "pendidikan",
        time: formatDate(p.tanggal),
        type: "Pendidikan",
        title: `${p.program} (${p.batch})`,
        sub: `${p.peserta} peserta · ${p.kategori}`,
        status: p.status,
      })
    );
    return list;
  }, [scoped]);

  // SVG Occupancy arc math
  const arcR = 54;
  const arcLen = Math.PI * arcR;
  const arcOffset = arcLen * (1 - Math.min(ops.occRate, 100) / 100);

  const chartSeries = [
    { id: "opex", label: "OPEX", pagu: fin.opexPagu, real: fin.opexReal },
    { id: "capex", label: "CAPEX", pagu: fin.capexPagu, real: fin.capexReal },
    { id: "pendidikan", label: "Pendidikan", pagu: fin.pendReal, real: fin.pendReal },
  ];

  const periodText = period === "harian" ? "Harian" : period === "bulanan" ? "Bulanan" : "Tahunan 2026";

  return (
    <div className="cmd-stack">
      {/* TOP ASYMMETRIC COMMAND HERO */}
      <section className="cmd-hero-grid" aria-label="Ringkasan Keuangan & Okupansi">
        {/* LEFT: Financial Command Panel with Real SVG Grouped Bar Chart */}
        <div className="panel-card fin-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Ikhtisar Anggaran · {periodText}</span>
              <div className="fin-headline">
                <span className="mono-hero">{formatRpCompact(fin.totalReal)}</span>
                <span className="fin-badge">{pf(fin.serapan)} terserap</span>
              </div>
              <p className="panel-sub">
                Total realisasi OPEX, CAPEX, dan Pendidikan ({formatRp(fin.totalReal)})
              </p>
            </div>
            <div className="chart-legend">
              <span>
                <i style={{ background: "var(--bd-strong)" }} /> Pagu
              </span>
              <span>
                <i style={{ background: "var(--accent)" }} /> Realisasi
              </span>
            </div>
          </div>

          <div className="fin-chart-wrap">
            <svg viewBox="0 0 460 156" className="fin-svg" role="img" aria-label="Grafik Pagu dibanding Realisasi">
              {[0, 1, 2, 3].map((step) => {
                const y = 18 + step * 34;
                return (
                  <line
                    key={step}
                    x1="0"
                    y1={y}
                    x2="460"
                    y2={y}
                    stroke="var(--bd)"
                    strokeDasharray={step === 3 ? "0" : "3 3"}
                  />
                );
              })}
              {chartSeries.map((s, idx) => {
                const baseX = 36 + idx * 145;
                const hPagu = Math.max(4, (s.pagu / fin.maxVal) * 102);
                const hReal = Math.max(4, (s.real / fin.maxVal) * 102);
                return (
                  <g key={s.id} className="svg-bar-group" onClick={() => setPage(s.id)}>
                    <rect x={baseX} y={120 - hPagu} width="34" height={hPagu} rx="4" fill="var(--bd-strong)" />
                    <rect x={baseX + 40} y={120 - hReal} width="34" height={hReal} rx="4" fill="var(--accent)" />
                    <text x={baseX + 37} y="142" textAnchor="middle" className="svg-axis-label">
                      {s.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="fin-breakdown">
            <button type="button" className="fin-mini" onClick={() => setPage("opex")}>
              <span>01 · OPEX</span>
              <strong className="mono">{formatRpCompact(fin.opexReal)}</strong>
              <small>Pagu {formatRpCompact(fin.opexPagu)}</small>
            </button>
            <button type="button" className="fin-mini" onClick={() => setPage("capex")}>
              <span>02 · CAPEX</span>
              <strong className="mono">{formatRpCompact(fin.capexReal)}</strong>
              <small>Pagu {formatRpCompact(fin.capexPagu)}</small>
            </button>
            <button type="button" className="fin-mini" onClick={() => setPage("pendidikan")}>
              <span>03 · Pendidikan</span>
              <strong className="mono">{formatRpCompact(fin.pendReal)}</strong>
              <small>{scoped.pendidikan.length} program</small>
            </button>
          </div>
        </div>

        {/* RIGHT: Occupancy Gauge + 4 Operational Telemetry Tiles */}
        <div className="panel-card pulse-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Utilisasi Fasilitas</span>
              <h2 className="panel-title">Okupansi Asrama &amp; Hotel</h2>
            </div>
            <button type="button" className="text-action" onClick={() => setPage("occupancy")}>
              Detail <ArrowRight size={13} />
            </button>
          </div>

          <div className="gauge-wrap">
            <svg viewBox="0 0 150 86" className="gauge-svg" role="img" aria-label={`Okupansi ${pf(ops.occRate)}`}>
              <path
                d="M 21 74 A 54 54 0 0 1 129 74"
                fill="none"
                stroke="var(--bd)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 21 74 A 54 54 0 0 1 129 74"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={arcLen}
                strokeDashoffset={arcOffset}
              />
            </svg>
            <div className="gauge-center">
              <strong className="mono">{pf(ops.occRate)}</strong>
              <span>
                {nf(ops.occ)} / {nf(ops.cap)} kamar
              </span>
            </div>
          </div>

          <div className="telemetry-grid">
            <button type="button" className="tele-tile" onClick={() => setPage("guesthouse")}>
              <BedDouble size={15} className="tele-ico" aria-hidden="true" />
              <div>
                <strong className="mono">{ops.ghAktif}</strong>
                <span>Guest House Aktif</span>
              </div>
            </button>
            <button type="button" className="tele-tile" onClick={() => setPage("driver")}>
              <Car size={15} className="tele-ico" aria-hidden="true" />
              <div>
                <strong className="mono">{ops.driverAktif}</strong>
                <span>Driver Bertugas</span>
              </div>
            </button>
            <button type="button" className="tele-tile" onClick={() => setPage("cuti")}>
              <Clock size={15} className="tele-ico" aria-hidden="true" />
              <div>
                <strong className="mono">{ops.cutiWait}</strong>
                <span>Cuti Menunggu</span>
              </div>
            </button>
            <button type="button" className="tele-tile" onClick={() => setPage("atk")}>
              <Package size={15} className="tele-ico" aria-hidden="true" />
              <div>
                <strong className="mono">{ops.atkLow}</strong>
                <span>ATK Stok Kritis</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* MIDDLE ROW: AGENDA + ATTENTION FEED */}
      <section className="cmd-mid-grid">
        <div className="panel-card">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Aktivitas Terkini</span>
              <h2 className="panel-title">Agenda Operasional &amp; Fasilitas</h2>
            </div>
          </div>

          {agenda.length === 0 ? (
            <div className="empty-inline">Belum ada agenda operasional pada periode ini.</div>
          ) : (
            <ul className="timeline-list">
              {agenda.map((it) => (
                <li key={it.id}>
                  <button type="button" className="timeline-row" onClick={() => setPage(it.mod)}>
                    <span className="timeline-time mono">{it.time}</span>
                    <div className="timeline-copy">
                      <div className="timeline-top">
                        <span className="timeline-type">{it.type}</span>
                        <strong>{it.title}</strong>
                      </div>
                      <span>{it.sub}</span>
                    </div>
                    <span className="timeline-status">{it.status}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel-card">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Butuh Tindak Lanjut</span>
              <h2 className="panel-title">Daftar Perhatian ({alerts.length})</h2>
            </div>
          </div>

          {alerts.length === 0 ? (
            <div className="empty-inline">Semua indikator operasional dalam kondisi terkendali.</div>
          ) : (
            <ul className="alert-list">
              {alerts.map((al) => (
                <li key={al.id}>
                  <button type="button" className="alert-row" onClick={() => setPage(al.mod)}>
                    <AlertTriangle size={15} className={`alert-ico is-${al.tone}`} aria-hidden="true" />
                    <div className="alert-copy">
                      <strong>{al.title}</strong>
                      <span>{al.meta}</span>
                    </div>
                    <span className={`badge is-${al.tone}`}>{al.tag}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* BOTTOM: COMPACT 9-MODULE DIRECTORY TABLE (NOT A CARD GRID) */}
      <section className="data-surface" aria-label="Direktori 9 Modul">
        <div className="data-toolbar">
          <div>
            <h2 className="panel-title" style={{ margin: 0 }}>
              Direktori 9 Modul Operasional
            </h2>
            <p className="panel-sub" style={{ margin: "2px 0 0" }}>
              Ringkasan langsung seluruh modul terintegrasi — klik baris untuk membuka tabel lengkap &amp; ekspor Excel.
            </p>
          </div>
        </div>
        <div className="data-table-scroll">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Modul</th>
                <th>Kelompok</th>
                <th className="th-num">Baris Data</th>
                <th>Indikator Utama</th>
                <th className="th-num">Nilai</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {MODULE_LIST.map((m) => {
                const rows = scoped[m.id] || [];
                const top = m.summarize(rows)[0];
                return (
                  <tr key={m.id} className="dir-row" onClick={() => setPage(m.id)}>
                    <td className="mono">{m.code}</td>
                    <td className="bold-col">{m.title}</td>
                    <td>{m.group}</td>
                    <td className="td-num">{nf(rows.length)}</td>
                    <td style={{ color: "var(--mu)" }}>{top?.label}</td>
                    <td className="td-num bold-col mono">{top?.value}</td>
                    <td className="td-num">
                      <span className="dir-open">
                        Buka <ArrowRight size={13} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
