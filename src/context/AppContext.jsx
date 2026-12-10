import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createDemoData } from "../data/demoData";
import { loadAppState, saveAppState } from "../services/storage";
import { MODULES } from "../config/modules";

const AppContext = createContext(null);

function createEmptyData() {
  const obj = {};
  Object.keys(MODULES).forEach((k) => {
    obj[k] = [];
  });
  return obj;
}

function createInitialState() {
  return {
    orgName: "Pusat Operasional & Diklat Terpadu",
    data: createDemoData(),
    adminAuth: { user: "admin", pass: "admin123" },
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(createInitialState);
  const [ready, setReady] = useState(false);
  const [period, setPeriod] = useState("tahunan"); // harian | bulanan | tahunan
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem("simop_admin") === "1");
  const [theme, setTheme] = useState(() => localStorage.getItem("simop_theme") || "light");
  const [toastMsg, setToastMsg] = useState("");

  const toast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("simop_theme", theme);
  }, [theme]);

  useEffect(() => {
    let mounted = true;
    loadAppState().then((saved) => {
      if (!mounted) return;
      if (saved && saved.data) {
        setState((prev) => ({
          ...prev,
          ...saved,
          data: { ...createEmptyData(), ...saved.data },
        }));
      }
      setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveAppState(next);
      return next;
    });
  }, []);

  const addRow = useCallback(
    (moduleId, payload) => {
      persist((prev) => {
        const list = prev.data[moduleId] || [];
        const nextId = list.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
        return {
          ...prev,
          data: {
            ...prev.data,
            [moduleId]: [{ id: nextId, ...payload }, ...list],
          },
        };
      });
    },
    [persist]
  );

  const updateRow = useCallback(
    (moduleId, id, payload) => {
      persist((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          [moduleId]: (prev.data[moduleId] || []).map((r) => (r.id === id ? { ...r, ...payload } : r)),
        },
      }));
    },
    [persist]
  );

  const deleteRow = useCallback(
    (moduleId, id) => {
      persist((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          [moduleId]: (prev.data[moduleId] || []).filter((r) => r.id !== id),
        },
      }));
    },
    [persist]
  );

  const importRows = useCallback(
    (moduleId, rows) => {
      persist((prev) => {
        const list = prev.data[moduleId] || [];
        let nextId = list.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
        const added = rows.map((r) => ({ id: nextId++, ...r }));
        return {
          ...prev,
          data: {
            ...prev.data,
            [moduleId]: [...added, ...list],
          },
        };
      });
    },
    [persist]
  );

  const resetDemoData = useCallback(() => {
    persist((prev) => ({ ...prev, data: createDemoData() }));
    toast("Data demo realistis berhasil dimuat ulang");
  }, [persist, toast]);

  const clearAllData = useCallback(() => {
    persist((prev) => ({ ...prev, data: createEmptyData() }));
    toast("Seluruh data operasional berhasil dikosongkan");
  }, [persist, toast]);

  const loginAdmin = useCallback(
    (user, pass) => {
      const ok =
        user.trim().toLowerCase() === (state.adminAuth?.user || "admin").toLowerCase() &&
        pass === (state.adminAuth?.pass || "admin123");
      if (ok) {
        setIsAdmin(true);
        sessionStorage.setItem("simop_admin", "1");
        toast("Berhasil masuk sebagai Admin");
      }
      return ok;
    },
    [state.adminAuth, toast]
  );

  const logoutAdmin = useCallback(() => {
    setIsAdmin(false);
    sessionStorage.removeItem("simop_admin");
    toast("Keluar dari Mode Admin");
  }, [toast]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        ready,
        period,
        setPeriod,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        theme,
        toggleTheme,
        toast,
        toastMsg,
        addRow,
        updateRow,
        deleteRow,
        importRows,
        resetDemoData,
        clearAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
