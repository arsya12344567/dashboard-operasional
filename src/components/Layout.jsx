import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { MODULES, NAV_GROUPS } from "../config/modules";
import { useApp } from "../context/AppContext";

const PERIODS = [
  { id: "harian", label: "Harian" },
  { id: "bulanan", label: "Bulanan" },
  { id: "tahunan", label: "Tahunan" },
];

export default function Layout({ page, setPage, children }) {
  const { state, period, setPeriod, isAdmin, logoutAdmin, theme, toggleTheme, resetDemoData, clearAllData, toastMsg } =
    useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 980) {
      setDrawerOpen((v) => !v);
    } else {
      setCollapsed((v) => !v);
    }
  };

  const go = (id) => {
    setPage(id);
    setDrawerOpen(false);
  };

  const activeTitle = page === "dashboard" ? "Ringkasan Eksekutif" : MODULES[page]?.title || "Ringkasan";

  const todayLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const renderSidebarContent = (isDrawer = false) => (
    <>
      <div className="rail-brand">
        <button type="button" className="rail-brand-btn" onClick={() => go("dashboard")}>
          <img src="/simop-mark.svg" alt="SIMOP" className="rail-logo-img" />
          <div>
            <strong>SIMOP</strong>
            <small>Operations Center</small>
          </div>
        </button>
        {isDrawer && (
          <button
            type="button"
            className="rail-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="rail-nav" aria-label="Navigasi modul">
        <button
          type="button"
          className={`rail-item ${page === "dashboard" ? "is-active" : ""}`}
          onClick={() => go("dashboard")}
        >
          <LayoutDashboard size={15} aria-hidden="true" />
          <span className="rail-item-label">Dashboard Utama</span>
        </button>

        {NAV_GROUPS.filter((g) => g.id !== "ringkasan").map((group) => (
          <div key={group.id} className="rail-section">
            <div className="rail-section-title">{group.label}</div>
            {group.items.map((it) => {
              const count = (state.data[it.id] || []).length;
              return (
                <button
                  key={it.id}
                  type="button"
                  className={`rail-item ${page === it.id ? "is-active" : ""}`}
                  onClick={() => go(it.id)}
                >
                  <span className="rail-code">{it.code}</span>
                  <span className="rail-item-label">{it.label}</span>
                  <span className="rail-count">{count}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="rail-footer">
        {isAdmin ? (
          <div className="rail-admin-box">
            <div className="rail-admin-head">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Mode Admin Aktif</span>
            </div>
            <div className="rail-admin-actions">
              <button type="button" className="rail-mini-btn" onClick={resetDemoData} title="Muat ulang data demo">
                <RotateCcw size={13} />
                Demo
              </button>
              <button
                type="button"
                className="rail-mini-btn"
                onClick={() => {
                  if (window.confirm("Kosongkan seluruh data di 9 modul?")) clearAllData();
                }}
                title="Kosongkan semua data"
              >
                <Trash2 size={13} />
                Kosongkan
              </button>
              <button type="button" className="rail-mini-btn is-out" onClick={logoutAdmin} title="Keluar Admin">
                <LogOut size={13} />
                Keluar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="rail-login-btn" onClick={() => go("login")}>
            <LogIn size={15} aria-hidden="true" />
            <span>Masuk Mode Admin</span>
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className={`cmd-shell ${collapsed ? "is-collapsed" : ""}`}>
      <aside className="cmd-rail">{renderSidebarContent(false)}</aside>

      {drawerOpen && (
        <div className="rail-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="cmd-rail is-drawer" onClick={(e) => e.stopPropagation()}>
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="cmd-body">
        <header className="cmd-topbar">
          <div className="cmd-topbar-left">
            <button
              type="button"
              className="icon-btn"
              onClick={handleToggleSidebar}
              title={collapsed ? "Tampilkan sidebar" : "Sembunyikan sidebar"}
              aria-label="Buka atau tutup sidebar"
            >
              <span className="desktop-only-ico">
                {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
              </span>
              <span className="mobile-only-ico">
                <Menu size={17} />
              </span>
            </button>
            <div className="cmd-crumb">
              <button
                type="button"
                className="cmd-crumb-btn"
                onClick={() => go("dashboard")}
                title="Kembali ke Dashboard Utama"
              >
                SIMOP
              </button>
              <span className="cmd-crumb-sep">/</span>
              <strong>{activeTitle}</strong>
            </div>
            {page !== "dashboard" && (
              <button
                type="button"
                className="btn o sm"
                onClick={() => go("dashboard")}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Dashboard
              </button>
            )}
            <span className="cmd-date">{todayLabel}</span>
          </div>

          <div className="cmd-topbar-right">
            <div className="period-switch" role="tablist" aria-label="Periode data">
              <Calendar size={13} className="period-icon" aria-hidden="true" />
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={period === p.id}
                  className={`period-btn ${period === p.id ? "is-active" : ""}`}
                  onClick={() => setPeriod(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "light" ? "Mode gelap" : "Mode terang"}
              aria-label="Ubah tema"
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            {isAdmin ? (
              <button type="button" className="btn o sm" onClick={logoutAdmin}>
                <LogOut size={14} aria-hidden="true" />
                Keluar Admin
              </button>
            ) : (
              <button type="button" className="btn sm" onClick={() => go("login")}>
                <LogIn size={14} aria-hidden="true" />
                Login Admin
              </button>
            )}
          </div>
        </header>

        <main className="cmd-main">{children}</main>
      </div>

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
