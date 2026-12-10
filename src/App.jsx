import { useEffect, useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { MODULES } from "./config/modules";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import ModulePage from "./pages/ModulePage";
import LoginPage from "./pages/LoginPage";

function getHashPage() {
  const raw = window.location.hash.replace(/^#\/?/, "").trim();
  if (raw === "login" || raw === "dashboard" || MODULES[raw]) return raw;
  return "dashboard";
}

function AppShell() {
  const { ready } = useApp();
  const [page, setPageState] = useState(getHashPage);

  useEffect(() => {
    const onHash = () => setPageState(getHashPage());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const setPage = (next) => {
    window.location.hash = next === "dashboard" ? "" : `#${next}`;
    setPageState(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!ready) {
    return (
      <div className="loading-screen">
        <span>Memuat SIMOP…</span>
      </div>
    );
  }

  if (page === "login") {
    return <LoginPage onSuccess={() => setPage("dashboard")} onBack={() => setPage("dashboard")} />;
  }

  return (
    <Layout page={page} setPage={setPage}>
      {page === "dashboard" ? (
        <DashboardPage setPage={setPage} />
      ) : MODULES[page] ? (
        <ModulePage key={page} moduleId={page} setPage={setPage} />
      ) : (
        <DashboardPage setPage={setPage} />
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
