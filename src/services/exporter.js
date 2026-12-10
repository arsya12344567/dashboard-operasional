import * as XLSX from "xlsx";

export function exportModuleSpreadsheet(moduleDef, rows, format = "xlsx") {
  const headers = moduleDef.fields.map((f) => f.label);
  const body = rows.map((r) => moduleDef.fields.map((f) => r[f.key] ?? ""));
  const matrix = [headers, ...body];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(matrix);
  XLSX.utils.book_append_sheet(wb, ws, moduleDef.shortTitle.slice(0, 31));
  const ext = format === "csv" ? "csv" : "xlsx";
  const filename = `simop-${moduleDef.id}-${new Date().toISOString().slice(0, 10)}.${ext}`;
  XLSX.writeFile(wb, filename, { bookType: ext });
  return filename;
}

export function downloadModuleTemplate(moduleDef) {
  const headers = moduleDef.fields.map((f) => f.label);
  const sample = moduleDef.fields.map((f) => {
    if (f.type === "date") return new Date().toISOString().slice(0, 10);
    if (f.type === "select") return f.options[0];
    if (f.type === "currency") return 15000000;
    if (f.type === "number") return 10;
    return f.placeholder || `Contoh ${f.label}`;
  });
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers, sample]);
  XLSX.utils.book_append_sheet(wb, ws, "Template");
  const filename = `template-${moduleDef.id}.xlsx`;
  XLSX.writeFile(wb, filename, { bookType: "xlsx" });
  return filename;
}

const normHeader = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export async function parseImportedFile(file, moduleDef) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array", cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
  if (!matrix || matrix.length < 2) {
    throw new Error("File kosong atau belum memiliki baris data.");
  }

  const headers = matrix[0].map(normHeader);
  const colIndex = {};
  moduleDef.fields.forEach((f) => {
    const byLabel = headers.indexOf(normHeader(f.label));
    const byKey = headers.indexOf(normHeader(f.key));
    colIndex[f.key] = byLabel >= 0 ? byLabel : byKey;
  });

  const parsed = [];
  matrix.slice(1).forEach((row) => {
    if (row.every((v) => v === "" || v == null)) return;
    const item = {};
    moduleDef.fields.forEach((f) => {
      const idx = colIndex[f.key];
      let val = idx >= 0 ? row[idx] : "";
      if (f.type === "date") {
        if (val instanceof Date && !Number.isNaN(val.getTime())) {
          val = val.toISOString().slice(0, 10);
        } else {
          val = String(val || "").trim().slice(0, 10) || new Date().toISOString().slice(0, 10);
        }
      } else if (f.type === "currency" || f.type === "number") {
        const cleaned = String(val ?? "0").replace(/[^0-9.-]/g, "");
        val = Number(cleaned) || 0;
      } else if (f.type === "select") {
        const str = String(val || "").trim();
        val = f.options.includes(str) ? str : f.options[0];
      } else {
        val = String(val ?? "").trim();
      }
      item[f.key] = val;
    });
    parsed.push(item);
  });

  if (!parsed.length) {
    throw new Error("Tidak ada baris valid yang dapat diimpor.");
  }
  return parsed;
}
