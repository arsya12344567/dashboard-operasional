import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, Moon, Sun } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function LoginPage({ onSuccess, onBack }) {
  const { state, loginAdmin, theme, toggleTheme } = useApp();
  const [user, setUser] = useState("admin");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loginAdmin(user, pass)) {
      setErr("Username atau password Admin tidak sesuai.");
      return;
    }
    setErr("");
    onSuccess();
  };

  return (
    <div className="login-page">
      <section className="login-brand-pane">
        <div className="login-brand-top">
          <img src="/simop-mark.svg" alt="SIMOP" className="rail-logo-img" />
          <div>
            <strong>SIMOP</strong>
            <small>{state.orgName}</small>
          </div>
        </div>

        <div className="login-brand-body">
          <span className="login-eyebrow">Akses Pengelola Operasional</span>
          <h1>Satu kendali untuk 9 modul operasional &amp; anggaran.</h1>
          <p>
            Masuk sebagai Admin untuk menambah, memperbarui, mengimpor file Excel/CSV, serta mengelola
            rekap OPEX, CAPEX, Pendidikan, Guest House, Driver, Cuti, Okupansi, ATK, dan Inventaris.
          </p>
        </div>

        <div className="login-brand-stats">
          <div>
            <strong>9</strong>
            <span>Modul Terintegrasi</span>
          </div>
          <div>
            <strong>3</strong>
            <span>Periode (Harian/Bln/Thn)</span>
          </div>
          <div>
            <strong>XLSX</strong>
            <span>Impor &amp; Ekspor Langsung</span>
          </div>
        </div>
      </section>

      <section className="login-form-pane">
        <div className="login-form-top">
          <button type="button" className="btn o sm" onClick={onBack}>
            <ArrowLeft size={14} aria-hidden="true" />
            Kembali ke Dashboard
          </button>
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Ubah tema">
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>

        <form className="login-card" onSubmit={handleSubmit}>
          <div className="login-icon-badge" aria-hidden="true">
            <Lock size={18} />
          </div>
          <h2>Login Admin</h2>
          <p className="subtitle">Masukkan kredensial Admin untuk membuka fitur kelola data (CRUD &amp; Impor Excel).</p>

          {err && <div className="form-err">{err}</div>}

          <label className="form-field">
            <span>Username</span>
            <input
              type="text"
              autoComplete="username"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <div className="pass-wrap">
              <input
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Masukkan password admin"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                required
              />
              <button
                type="button"
                className="pass-toggle"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Tampilkan password"
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </label>

          <button type="submit" className="btn login-submit">
            Masuk sebagai Admin
          </button>

          <p className="login-hint">
            Akun demo bawaan: <code>admin</code> / <code>admin123</code>
          </p>
        </form>
      </section>
    </div>
  );
}
