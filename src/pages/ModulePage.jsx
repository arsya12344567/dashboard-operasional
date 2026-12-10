import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  filterByPeriod,
  formatDate,
  formatRp,
  MODULES,
  nf,
  pf,
  STATUS_TONES,
  todayIso,
} from "../config/modules";
import {
  downloadModuleTemplate,
  exportModuleSpreadsheet,
  parseImportedFile,
} from "../services/exporter";
import { useApp } from "../context/AppContext";

const PERIODS = [
  { id: "harian", label: "Harian" },
  { id: "bulanan", label: "Bulanan" },
  { id: "tahunan", label: "Tahunan" },
];

function renderCellValue(row, col) {
  if (col.compute) return col.compute(row);
  const v = row[col.key];
  if (v === "" || v == null) return "–";
  if (col.format === "currency") return formatRp(v);
  if (col.format === "number") return nf(v);
  if (col.format === "percent") return pf(v);
  if (col.format === "date") return formatDate(v);
  if (col.format === "badge") {
    const tone = STATUS_TONES[v] || "info";
    return <span className={`badge is-${tone}`}>{v}</span>;
  }
  return String(v);
}

export default function ModulePage({ moduleId, setPage }) {
  const mod = MODULES[moduleId];
  const { state, period, setPeriod, isAdmin, addRow, updateRow, deleteRow, importRows, toast } = useApp();

  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [exportFmt, setExportFmt] = useState("xlsx");
  const [modalState, setModalState] = useState(null); // null | { mode: 'add'|'edit', id?, form }
  const [formErr, setFormErr] = useState("");

  const allRows = useMemo(() => state.data[moduleId] || [], [state.data, moduleId]);
  const periodRows = useMemo(
    () => filterByPeriod(allRows, mod.dateField, period),
    [allRows, mod.dateField, period]
  );

  const catOptions = useMemo(() => {
    if (!mod.categoryField) return [];
    const field = mod.fields.find((f) => f.key === mod.categoryField);
    if (field?.options) return field.options;
    return [...new Set(allRows.map((r) => r[mod.categoryField]).filter(Boolean))];
  }, [mod, allRows]);

  const statusOptions = useMemo(() => {
    if (!mod.statusField || mod.statusField === mod.categoryField) return [];
    const field = mod.fields.find((f) => f.key === mod.statusField);
    if (field?.options) return field.options;
    return [...new Set(allRows.map((r) => r[mod.statusField]).filter(Boolean))];
  }, [mod, allRows]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return periodRows.filter((r) => {
      if (catFilter && String(r[mod.categoryField]) !== catFilter) return false;
      if (statusFilter && String(r[mod.statusField]) !== statusFilter) return false;
      if (term) {
        const hay = Object.values(r).join(" ").toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [periodRows, q, catFilter, statusFilter, mod]);

  const kpis = useMemo(() => mod.summarize(filtered), [mod, filtered]);
  const hasFilters = Boolean(q.trim() || catFilter || statusFilter);

  const openAdd = () => {
    const form = {};
    mod.fields.forEach((f) => {
      if (f.type === "date") form[f.key] = todayIso();
      else if (f.type === "select") form[f.key] = f.options[0];
      else if (f.type === "currency" || f.type === "number") form[f.key] = "";
      else form[f.key] = "";
    });
    setFormErr("");
    setModalState({ mode: "add", form });
  };

  const openEdit = (row) => {
    const form = {};
    mod.fields.forEach((f) => {
      form[f.key] = row[f.key] ?? "";
    });
    setFormErr("");
    setModalState({ mode: "edit", id: row.id, form });
  };

  const handleSave = () => {
    const payload = {};
    for (const f of mod.fields) {
      const raw = modalState.form[f.key];
      if (f.required && (raw === "" || raw == null)) {
        setFormErr(`Kolom "${f.label}" wajib diisi.`);
        return;
      }
      if (f.type === "currency" || f.type === "number") {
        payload[f.key] = Number(raw) || 0;
      } else {
        payload[f.key] = String(raw ?? "").trim();
      }
    }
    if (modalState.mode === "edit") {
      updateRow(moduleId, modalState.id, payload);
      toast(`Data ${mod.shortTitle} diperbarui`);
    } else {
      addRow(moduleId, payload);
      toast(`Data ${mod.shortTitle} ditambahkan`);
    }
    setModalState(null);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const rows = await parseImportedFile(file, mod);
      importRows(moduleId, rows);
      toast(`${rows.length} baris berhasil diimpor ke ${mod.shortTitle}`);
    } catch (err) {
      toast(err.message || "Gagal membaca file spreadsheet");
    }
  };

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <div className="kicker">
            <span>
              Modul {mod.code} · {mod.group}
            </span>
            <span className={`role-pill ${isAdmin ? "is-admin" : ""}`}>
              {isAdmin ? "Mode Admin" : "Mode Baca"}
            </span>
          </div>
          <h1>{mod.title}</h1>
          <p className="subtitle">{mod.description}</p>
        </div>

        <div className="header-controls">
          {setPage && (
            <button type="button" className="btn o sm" onClick={() => setPage("dashboard")}>
              <ArrowLeft size={14} aria-hidden="true" />
              Kembali ke Dashboard
            </button>
          )}
          <div className="export-group">
            <select aria-label="Format ekspor" value={exportFmt} onChange={(e) => setExportFmt(e.target.value)}>
              <option value="xlsx">Excel (.xlsx)</option>
              <option value="csv">CSV</option>
            </select>
            <button
              type="button"
              className="btn o sm"
              onClick={() => {
                const fn = exportModuleSpreadsheet(mod, filtered, exportFmt);
                toast("File diunduh: " + fn);
              }}
            >
              <Download size={14} aria-hidden="true" />
              Ekspor
            </button>
          </div>

          {isAdmin && (
            <button type="button" className="btn sm" onClick={openAdd}>
              <Plus size={15} aria-hidden="true" />
              Tambah Data
            </button>
          )}
        </div>
      </header>

      <section className="kpi-ledger" aria-label={`Ringkasan ${mod.title}`}>
        {kpis.map((k, idx) => (
          <div key={idx} className="ledger-cell is-static">
            <span className="ledger-label">{k.label}</span>
            <div className={`ledger-val ${k.tone ? `is-${k.tone}` : ""}`}>{k.value}</div>
            <div className="ledger-sub">{k.sub}</div>
          </div>
        ))}
      </section>

      <section className="data-surface" aria-label={`Tabel ${mod.title}`}>
        <div className="data-toolbar">
          <div className="search-field">
            <Search size={15} className="search-field-icon" aria-hidden="true" />
            <input
              type="search"
              placeholder={`Cari di ${mod.shortTitle}…`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button type="button" className="search-clear" onClick={() => setQ("")} aria-label="Hapus pencarian">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-group">
            {catOptions.length > 0 && (
              <select aria-label="Filter kategori" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                <option value="">Semua kategori</option>
                {catOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}

            {statusOptions.length > 0 && (
              <select aria-label="Filter status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">Semua status</option>
                {statusOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            )}

            {hasFilters && (
              <button
                type="button"
                className="btn o sm"
                onClick={() => {
                  setQ("");
                  setCatFilter("");
                  setStatusFilter("");
                }}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Reset
              </button>
            )}

            {isAdmin && (
              <>
                <button
                  type="button"
                  className="btn o sm"
                  onClick={() => {
                    const fn = downloadModuleTemplate(mod);
                    toast("Template diunduh: " + fn);
                  }}
                >
                  <FileSpreadsheet size={14} aria-hidden="true" />
                  Template
                </button>
                <label className="btn o sm file-btn">
                  <Upload size={14} aria-hidden="true" />
                  Impor Excel
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImport} />
                </label>
              </>
            )}
          </div>
        </div>

        <div className="data-table-scroll">
          <table>
            <thead>
              <tr>
                <th>No</th>
                {mod.columns.map((col) => (
                  <th key={col.key} className={col.align === "right" ? "th-num" : ""}>
                    {col.label}
                  </th>
                ))}
                {isAdmin && <th className="th-num">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={mod.columns.length + (isAdmin ? 2 : 1)} className="empty-cell">
                    <div className="empty-box">
                      <strong>Belum ada data pada tampilan ini</strong>
                      <p>
                        {allRows.length === 0
                          ? isAdmin
                            ? "Klik Tambah Data atau Impor Excel untuk mengisi modul ini."
                            : "Data akan tampil otomatis setelah Admin menginput atau mengimpor data."
                          : "Coba ubah filter periode (Harian/Bulanan/Tahunan) atau kata kunci pencarian."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="num-col">{idx + 1}</td>
                    {mod.columns.map((col) => (
                      <td
                        key={col.key}
                        className={[
                          col.align === "right" ? "td-num" : "",
                          col.mono ? "mono" : "",
                          col.bold ? "bold-col" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {renderCellValue(row, col)}
                      </td>
                    ))}
                    {isAdmin && (
                      <td className="td-actions">
                        <button
                          type="button"
                          className="row-act"
                          title="Edit"
                          onClick={() => openEdit(row)}
                          aria-label="Edit baris"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="row-act is-danger"
                          title="Hapus"
                          onClick={() => {
                            if (window.confirm("Hapus baris data ini?")) {
                              deleteRow(moduleId, row.id);
                              toast("Data dihapus");
                            }
                          }}
                          aria-label="Hapus baris"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="data-footer">
          <span>
            Menampilkan <strong>{nf(filtered.length)}</strong> dari <strong>{nf(allRows.length)}</strong> total baris
            (Periode: <strong>{period}</strong>)
          </span>
        </div>
      </section>

      {modalState && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={mod.title}>
          <div className="modal-card">
            <div className="modal-head">
              <h3>{modalState.mode === "edit" ? `Edit ${mod.shortTitle}` : `Tambah ${mod.shortTitle}`}</h3>
              <button type="button" className="icon-btn" onClick={() => setModalState(null)} aria-label="Tutup">
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {formErr && <div className="form-err">{formErr}</div>}
              <div className="form-grid">
                {mod.fields.map((f) => (
                  <label key={f.key} className="form-field">
                    <span>
                      {f.label}
                      {f.required && " *"}
                    </span>
                    {f.type === "select" ? (
                      <select
                        value={modalState.form[f.key] ?? ""}
                        onChange={(e) =>
                          setModalState((prev) => ({
                            ...prev,
                            form: { ...prev.form, [f.key]: e.target.value },
                          }))
                        }
                      >
                        {f.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={f.type === "currency" ? "number" : f.type}
                        min={f.min}
                        max={f.max}
                        placeholder={f.placeholder || ""}
                        value={modalState.form[f.key] ?? ""}
                        onChange={(e) =>
                          setModalState((prev) => ({
                            ...prev,
                            form: { ...prev.form, [f.key]: e.target.value },
                          }))
                        }
                      />
                    )}
                  </label>
                ))}
              </div>
            </div>

            <div className="modal-foot">
              <button type="button" className="btn o" onClick={() => setModalState(null)}>
                Batal
              </button>
              <button type="button" className="btn" onClick={handleSave}>
                Simpan Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
