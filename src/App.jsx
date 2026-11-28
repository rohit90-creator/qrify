import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  QrCode,
  ScanLine,
  History,
  Plus,
  Search,
  Trash2,
  ExternalLink,
  Copy,
  RefreshCw,
  Menu,
  X,
  Sparkles,
  Star,
  Settings,
  Sun,
  Moon,
  Bookmark,
  Check,
  SlidersHorizontal,
  ArrowUpRight,
  Activity,
  Zap,
  ShieldCheck,
} from "lucide-react";
import QRGenerator from "./components/QRGenerator";
import QRScanner from "./components/QRScanner";
import "./App.css";

const QR_KEY = "qrify_history";
const SCAN_KEY = "qrify_scan_history";
const THEME_KEY = "qrify_theme";

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [history, setHistory] = useState([]);
  const [scans, setScans] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "dark",
  );
  const [copiedId, setCopiedId] = useState(null);

  function refreshHistory() {
    setHistory(readStorage(QR_KEY));
    setScans(readStorage(SCAN_KEY));
  }

  useEffect(() => {
    refreshHistory();
  }, [page]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function navigate(target) {
    setPage(target);
    setSearch("");
    setFilter("all");
    setMobileOpen(false);
    refreshHistory();
  }

  function deleteGenerated(id) {
    const updated = history.filter((item) => item.id !== id);
    localStorage.setItem(QR_KEY, JSON.stringify(updated));
    setHistory(updated);
  }

  function deleteScan(id) {
    const updated = scans.filter((item) => item.id !== id);
    localStorage.setItem(SCAN_KEY, JSON.stringify(updated));
    setScans(updated);
  }

  function toggleFavorite(id) {
    const updated = history.map((item) =>
      item.id === id ? { ...item, favorite: !item.favorite } : item,
    );
    localStorage.setItem(QR_KEY, JSON.stringify(updated));
    setHistory(updated);
  }

  function clearAll() {
    if (!window.confirm("Delete all generated QR codes and scan history?"))
      return;
    localStorage.removeItem(QR_KEY);
    localStorage.removeItem(SCAN_KEY);
    refreshHistory();
  }

  async function copyText(value, id) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      window.prompt("Copy this content:", value);
    }
  }

  function openLink(value) {
    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") {
        window.open(url.href, "_blank", "noopener,noreferrer");
      }
    } catch {
      alert("This result is not a valid website link.");
    }
  }

  const totalItems = history.length + scans.length;
  const favoriteItems = history.filter((item) => item.favorite);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesSearch = `${item.type || ""} ${item.value || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesFilter =
        filter === "all" || (filter === "favorites" && item.favorite);
      return matchesSearch && matchesFilter;
    });
  }, [history, search, filter]);

  const filteredScans = useMemo(() => {
    return scans.filter((item) =>
      String(item.value || "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [scans, search]);

  if (page === "create") {
    return <QRGenerator onBack={() => navigate("dashboard")} />;
  }

  if (page === "scan") {
    return <QRScanner onBack={() => navigate("dashboard")} />;
  }

  const pageTitles = {
    dashboard: "Dashboard",
    history: "QR History",
    favorites: "Favorites",
    settings: "Settings",
  };

  function SidebarButton({ target, icon: Icon, children }) {
    return (
      <button
        className={`nav-item ${page === target ? "active" : ""}`}
        onClick={() => navigate(target)}
      >
        <Icon size={19} />
        <span>{children}</span>
      </button>
    );
  }

  function HistoryCard({ item, scanned = false }) {
    const id = `${scanned ? "scan" : "generated"}-${item.id}`;

    return (
      <article className="history-item upgraded-history-item" key={id}>
        <div className={`history-symbol ${scanned ? "scan-symbol" : ""}`}>
          {scanned ? <ScanLine /> : <QrCode />}
        </div>
        <div className="history-info">
          <strong>
            {scanned ? "Scanned QR Code" : `${item.type || "Custom"} QR Code`}
          </strong>
          <span>{item.value}</span>
          <small>{item.createdAt || "Date unavailable"}</small>
        </div>

        {!scanned && (
          <button
            className={`icon-button favorite-icon ${item.favorite ? "is-favorite" : ""}`}
            onClick={() => toggleFavorite(item.id)}
            title="Toggle favorite"
          >
            <Star size={17} fill={item.favorite ? "currentColor" : "none"} />
          </button>
        )}

        <button
          className="icon-button"
          onClick={() => copyText(item.value, id)}
        >
          {copiedId === id ? <Check size={17} /> : <Copy size={17} />}
        </button>

        {/^https?:\/\//i.test(item.value || "") && (
          <button className="icon-button" onClick={() => openLink(item.value)}>
            <ExternalLink size={17} />
          </button>
        )}

        <button
          className="icon-button delete-icon"
          onClick={() =>
            scanned ? deleteScan(item.id) : deleteGenerated(item.id)
          }
        >
          <Trash2 size={17} />
        </button>
      </article>
    );
  }

  return (
    <div className={`app-shell ${theme === "light" ? "light-theme" : ""}`}>
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <QrCode size={25} />
          </div>
          <div>
            <strong>QRIFY</strong>
            <span>SCAN. CREATE. CONNECT.</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}>
            <X />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          <SidebarButton target="dashboard" icon={LayoutDashboard}>
            Dashboard
          </SidebarButton>
          <button className="nav-item" onClick={() => navigate("create")}>
            <QrCode size={19} />
            <span>Create QR</span>
          </button>
          <button className="nav-item" onClick={() => navigate("scan")}>
            <ScanLine size={19} />
            <span>Scan QR</span>
          </button>
          <SidebarButton target="history" icon={History}>
            History
          </SidebarButton>
          <SidebarButton target="favorites" icon={Star}>
            Favorites
          </SidebarButton>
        </nav>

        <div className="nav-label settings-nav-label">PREFERENCES</div>
        <nav>
          <SidebarButton target="settings" icon={Settings}>
            Settings
          </SidebarButton>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <Sparkles size={19} />
            <strong>Your QR workspace</strong>
            <p>Create, scan and manage QR codes in one place.</p>
          </div>
          <div className="sidebar-footer">QRIFY © 2026</div>
        </div>
      </aside>

      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>
          <div>
            <span className="topbar-kicker">YOUR WORKSPACE</span>
            <h2>{pageTitles[page] || "QRIFY"}</h2>
          </div>
          <div className="topbar-right">
            <span className="status-dot" />
            All systems operational
            <button
              className="theme-toggle"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        {page === "dashboard" && (
          <section className="page-content dashboard-v2">
            <div className="dashboard-hero">
              <div className="dashboard-hero-copy">
                <div className="hero-label">
                  <span className="hero-label-dot" /> YOUR PERSONAL QR WORKSPACE
                </div>
                <h1>
                  Everything QR.
                  <br />
                  <span>One workspace.</span>
                </h1>
                <p>
                  Create, scan and organize your QR codes with a simple,
                  powerful workspace.
                </p>
                <div className="hero-actions">
                  <button
                    className="dashboard-create-button"
                    onClick={() => navigate("create")}
                  >
                    <Plus size={17} /> Create QR code
                  </button>
                  <button
                    className="hero-secondary-button"
                    onClick={() => navigate("scan")}
                  >
                    <ScanLine size={17} /> Scan a code
                  </button>
                </div>
              </div>
              <div className="dashboard-hero-visual">
                <div className="hero-orbit orbit-one" />
                <div className="hero-orbit orbit-two" />
                <div className="hero-qr-frame">
                  <QrCode size={112} strokeWidth={1.15} />
                  <span>QRIFY</span>
                </div>
                <div className="hero-float-tag">
                  <Zap size={14} /> Fast & simple
                </div>
                <div className="hero-float-tag second">
                  <ShieldCheck size={14} /> Your local workspace
                </div>
              </div>
            </div>

            <div className="dashboard-section-title">
              <div>
                <span className="eyebrow">AT A GLANCE</span>
                <h2>Your workspace overview</h2>
              </div>
              <span className="overview-live">
                <span /> LIVE DATA
              </span>
            </div>

            <div className="stats-grid dashboard-stats-v2">
              <div className="stat-card stat-v2">
                <div className="stat-v2-top">
                  <span>Generated QR codes</span>
                  <div className="stat-icon">
                    <QrCode size={19} />
                  </div>
                </div>
                <strong>{history.length}</strong>
                <small>Saved in your history</small>
              </div>
              <div className="stat-card stat-v2">
                <div className="stat-v2-top">
                  <span>Scanned results</span>
                  <div className="stat-icon">
                    <ScanLine size={19} />
                  </div>
                </div>
                <strong>{scans.length}</strong>
                <small>Saved scan records</small>
              </div>
              <div className="stat-card stat-v2">
                <div className="stat-v2-top">
                  <span>Favorites</span>
                  <div className="stat-icon">
                    <Star size={19} />
                  </div>
                </div>
                <strong>{favoriteItems.length}</strong>
                <small>Bookmarked QR codes</small>
              </div>
              <div className="stat-card stat-v2">
                <div className="stat-v2-top">
                  <span>Total activity</span>
                  <div className="stat-icon">
                    <Activity size={19} />
                  </div>
                </div>
                <strong>{totalItems}</strong>
                <small>Generated + scanned items</small>
              </div>
            </div>

            <div className="dashboard-lower-grid">
              <div className="dashboard-quick-panel">
                <div className="dashboard-section-title compact">
                  <div>
                    <span className="eyebrow">GET STARTED</span>
                    <h2>Quick actions</h2>
                  </div>
                </div>
                <div className="dashboard-quick-actions">
                  <button
                    className="quick-action-v2"
                    onClick={() => navigate("create")}
                  >
                    <div className="quick-action-icon">
                      <QrCode />
                    </div>
                    <div>
                      <strong>Create a QR code</strong>
                      <span>Website, text and Wi-Fi</span>
                    </div>
                    <ArrowUpRight size={18} />
                  </button>
                  <button
                    className="quick-action-v2"
                    onClick={() => navigate("scan")}
                  >
                    <div className="quick-action-icon purple">
                      <ScanLine />
                    </div>
                    <div>
                      <strong>Scan a QR code</strong>
                      <span>Camera or image upload</span>
                    </div>
                    <ArrowUpRight size={18} />
                  </button>
                  <button
                    className="quick-action-v2"
                    onClick={() => navigate("history")}
                  >
                    <div className="quick-action-icon green">
                      <History />
                    </div>
                    <div>
                      <strong>Explore history</strong>
                      <span>Find previous activity</span>
                    </div>
                    <ArrowUpRight size={18} />
                  </button>
                  <button
                    className="quick-action-v2"
                    onClick={() => navigate("favorites")}
                  >
                    <div className="quick-action-icon yellow">
                      <Star />
                    </div>
                    <div>
                      <strong>Open favorites</strong>
                      <span>Your saved QR codes</span>
                    </div>
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>

              <div className="dashboard-recent-panel">
                <div className="dashboard-section-title compact">
                  <div>
                    <span className="eyebrow">LATEST ACTIVITY</span>
                    <h2>Recent QR codes</h2>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => navigate("history")}
                  >
                    View all <ArrowUpRight size={15} />
                  </button>
                </div>
                <div className="recent-list">
                  {history.length === 0 ? (
                    <div className="empty-state">
                      <QrCode size={30} />
                      <strong>No QR codes yet</strong>
                      <p>Your latest generated codes will appear here.</p>
                    </div>
                  ) : (
                    history.slice(0, 5).map((item) => (
                      <div className="recent-item" key={item.id}>
                        <div className="recent-icon">
                          <QrCode />
                        </div>
                        <div className="recent-info">
                          <strong>{item.type || "Custom"} QR Code</strong>
                          <span>{item.value}</span>
                        </div>
                        <small>{item.createdAt}</small>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="dashboard-footer-note">
              <Sparkles size={16} />
              <span>{totalItems} total items stored in this browser</span>
            </div>
          </section>
        )}

        {page === "history" && (
          <section className="page-content">
            <div className="history-intro">
              <div>
                <span className="eyebrow">YOUR ACTIVITY</span>
                <h1>History</h1>
                <p>Manage your generated QR codes and scanned results.</p>
              </div>
              <button className="danger-button" onClick={clearAll}>
                <Trash2 size={16} /> Clear all
              </button>
            </div>
            <div className="history-search">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search QR codes and scan results..."
              />
              <button onClick={refreshHistory} title="Refresh">
                <RefreshCw size={17} />
              </button>
            </div>
            <div className="filter-row">
              <SlidersHorizontal size={17} />
              {[
                ["all", "All generated"],
                ["favorites", "Favorites"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  className={
                    filter === value ? "filter-chip active" : "filter-chip"
                  }
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="section-heading">
              <div>
                <h2>Generated QR codes</h2>
                <p>{filteredHistory.length} matching items</p>
              </div>
            </div>
            <div className="history-list">
              {filteredHistory.length === 0 ? (
                <div className="empty-state">
                  <QrCode size={30} />
                  <strong>No generated QR codes found</strong>
                  <p>Try another search or create a QR code.</p>
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <HistoryCard key={item.id} item={item} />
                ))
              )}
            </div>
            <div className="section-heading scan-history-heading">
              <div>
                <h2>Scanned results</h2>
                <p>{filteredScans.length} matching scans</p>
              </div>
            </div>
            <div className="history-list">
              {filteredScans.length === 0 ? (
                <div className="empty-state">
                  <ScanLine size={30} />
                  <strong>No scan results found</strong>
                  <p>Scanned QR codes will appear here when saved.</p>
                </div>
              ) : (
                filteredScans.map((item) => (
                  <HistoryCard key={item.id} item={item} scanned />
                ))
              )}
            </div>
          </section>
        )}

        {page === "favorites" && (
          <section className="page-content">
            <div className="history-intro">
              <div>
                <span className="eyebrow">YOUR COLLECTION</span>
                <h1>Favorites</h1>
                <p>Your bookmarked generated QR codes.</p>
              </div>
              <span className="favorite-count">
                <Star size={16} /> {favoriteItems.length} saved
              </span>
            </div>
            <div className="history-search">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your favorites..."
              />
            </div>
            <div className="history-list">
              {favoriteItems.filter((item) =>
                `${item.type || ""} ${item.value || ""}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              ).length === 0 ? (
                <div className="empty-state">
                  <Star size={30} />
                  <strong>No favorites yet</strong>
                  <p>
                    Open History and tap the star on a QR code to bookmark it.
                  </p>
                  <button
                    className="dashboard-create-button"
                    onClick={() => navigate("history")}
                  >
                    <History size={16} /> Open History
                  </button>
                </div>
              ) : (
                favoriteItems
                  .filter((item) =>
                    `${item.type || ""} ${item.value || ""}`
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                  .map((item) => <HistoryCard key={item.id} item={item} />)
              )}
            </div>
          </section>
        )}

        {page === "settings" && (
          <section className="page-content">
            <div className="history-intro">
              <div>
                <span className="eyebrow">PREFERENCES</span>
                <h1>Settings</h1>
                <p>Customize your QRIFY workspace.</p>
              </div>
            </div>
            <div className="settings-grid">
              <div className="settings-card">
                <div className="settings-card-icon">
                  <SlidersHorizontal />
                </div>
                <div className="settings-card-copy">
                  <h3>Appearance</h3>
                  <p>Choose how QRIFY looks on this device.</p>
                  <div className="theme-options">
                    <button
                      className={
                        theme === "dark"
                          ? "theme-option selected"
                          : "theme-option"
                      }
                      onClick={() => setTheme("dark")}
                    >
                      <Moon size={17} /> Dark
                    </button>
                    <button
                      className={
                        theme === "light"
                          ? "theme-option selected"
                          : "theme-option"
                      }
                      onClick={() => setTheme("light")}
                    >
                      <Sun size={17} /> Light
                    </button>
                  </div>
                </div>
              </div>
              <div className="settings-card">
                <div className="settings-card-icon">
                  <History />
                </div>
                <div className="settings-card-copy">
                  <h3>Workspace data</h3>
                  <p>
                    {history.length} generated codes and {scans.length} scanned
                    results are stored in this browser.
                  </p>
                  <button className="settings-action" onClick={refreshHistory}>
                    <RefreshCw size={16} /> Refresh data
                  </button>
                </div>
              </div>
              <div className="settings-card danger-settings">
                <div className="settings-card-icon">
                  <Trash2 />
                </div>
                <div className="settings-card-copy">
                  <h3>Clear workspace data</h3>
                  <p>
                    Permanently delete all generated QR codes and saved scan
                    results from this browser.
                  </p>
                  <button className="danger-button" onClick={clearAll}>
                    <Trash2 size={16} /> Clear all data
                  </button>
                </div>
              </div>
              <div className="settings-card">
                <div className="settings-card-icon">
                  <Sparkles />
                </div>
                <div className="settings-card-copy">
                  <h3>About QRIFY</h3>
                  <p>
                    QRIFY is your personal workspace to create, scan and manage
                    QR codes.
                  </p>
                  <span className="version-label">VERSION 1.0.0 · 2026</span>
                </div>
              </div>
            </div>
            <div className="storage-notice">
              <Bookmark size={17} />
              Your QRIFY data is saved locally in this browser. It is not synced
              to an online account.
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
