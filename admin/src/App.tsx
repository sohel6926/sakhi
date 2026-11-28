import {
  Award,
  Bell,
  Building2,
  CalendarHeart,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { CommunitiesView, MarketplaceView } from "./components/CommunityAndMarket";
import { EventsKittyView, SocietyHelpView } from "./components/EventsAndHelp";
import { DashboardView, UsersVerificationView } from "./components/OverviewAndUsers";
import { ContentSafetyView, ScoreRewardsView } from "./components/RewardsAndSafety";
import {
  AiStudioView,
  LearnMentorsView,
  NotificationsBannersView,
  PlansBillingView,
  ReportsView,
  SupportCmsView,
} from "./components/StudioLearnComms";
import { INITIAL_ADMIN_STATE, type AdminRole, type AdminState } from "./data/store";

type NavItem = {
  id: string;
  label: string;
  icon: ReactNode;
  roles: AdminRole[];
};

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={17} />, roles: ["SUPER_ADMIN", "TRUST_OFFICER", "COMMUNITY_MANAGER", "SUPPORT"] },
  { id: "users", label: "Users & Verification", icon: <Users size={17} />, roles: ["SUPER_ADMIN", "TRUST_OFFICER", "SUPPORT"] },
  { id: "communities", label: "Communities & RWA", icon: <Building2 size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "marketplace", label: "Marketplace (Bazaar)", icon: <ShoppingBag size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "plans", label: "Plans & Subscriptions", icon: <CreditCard size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "events", label: "Events, Kitty & Outings", icon: <CalendarHeart size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "help", label: "Society Help & Urgent", icon: <ShieldCheck size={17} />, roles: ["SUPER_ADMIN", "TRUST_OFFICER"] },
  { id: "rewards", label: "Sakhi Score & Rewards", icon: <Award size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "safety", label: "Content & Safety", icon: <ShieldAlert size={17} />, roles: ["SUPER_ADMIN", "TRUST_OFFICER", "SUPPORT"] },
  { id: "ai", label: "AI Studio Controls", icon: <Sparkles size={17} />, roles: ["SUPER_ADMIN"] },
  { id: "learn", label: "Learn, Mentors & Circles", icon: <GraduationCap size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "comms", label: "Notifications & Banners", icon: <Bell size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER"] },
  { id: "reports", label: "Reports & Exports", icon: <FileSpreadsheet size={17} />, roles: ["SUPER_ADMIN", "TRUST_OFFICER"] },
  { id: "support", label: "Support, CMS & Settings", icon: <Headphones size={17} />, roles: ["SUPER_ADMIN", "SUPPORT"] },
];

const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin (Full Access)",
  TRUST_OFFICER: "Trust Officer",
  COMMUNITY_MANAGER: "Community Manager",
  SUPPORT: "Support & CMS",
};

export default function App() {
  const [role, setRole] = useState<AdminRole | null>(null);
  const [loginRole, setLoginRole] = useState<AdminRole>("SUPER_ADMIN");
  const [email, setEmail] = useState("admin@sakhi.in");
  const [passcode, setPasscode] = useState("sakhi-admin-2026");
  const [apiUrl, setApiUrl] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [state, setState] = useState<AdminState>(INITIAL_ADMIN_STATE);

  if (!role) {
    return (
      <div className="login-shell">
        <form
          className="login-card"
          onSubmit={(e) => {
            e.preventDefault();
            setRole(loginRole);
            setActiveTab("dashboard");
          }}
        >
          <div className="row" style={{ marginBottom: 16 }}>
            <div className="brand-logo">S</div>
            <div>
              <h2 style={{ margin: 0, fontSize: 20 }}>Sakhi Admin Panel</h2>
              <div className="kpi-sub">Trust, Community, Commerce & AI Operations</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div className="kpi-label" style={{ marginBottom: 4 }}>Role</div>
              <select className="select" value={loginRole} onChange={(e) => setLoginRole(e.target.value as AdminRole)}>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <div className="kpi-label" style={{ marginBottom: 4 }}>Admin Email</div>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <div className="kpi-label" style={{ marginBottom: 4 }}>Passcode</div>
              <input className="input" type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} />
            </div>
            <details style={{ fontSize: 12, color: "var(--muted)" }}>
              <summary style={{ cursor: "pointer" }}>Optional: Connect to Live Backend API</summary>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                <input className="input" placeholder="Backend URL (e.g. https://api.sakhi.in)" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
                <input className="input" placeholder="x-admin-key (optional)" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} />
              </div>
            </details>
            <button className="btn btn-primary" type="submit" style={{ justifyContent: "center", padding: "10px 14px", fontSize: 14 }}>
              Sign in to Admin Panel
            </button>
          </div>
        </form>
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));
  const currentItem = visibleNav.find((n) => n.id === activeTab) ?? visibleNav[0];

  return (
    <div className="layout">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">S</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Sakhi Admin</div>
            <div className="kpi-sub" style={{ marginTop: 0 }}>{ROLE_LABELS[role]}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {visibleNav.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${currentItem.id === item.id ? "active" : ""}`}
              onClick={() => {
                setActiveTab(item.id);
                setMenuOpen(false);
              }}
            >
              <span className="nav-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
            </button>
          ))}
        </div>

        <button className="btn" style={{ marginTop: 12, justifyContent: "center" }} onClick={() => setRole(null)}>
          <LogOut size={15} /> Switch Role / Sign Out
        </button>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="row">
            <button className="btn mobile-menu-btn" onClick={() => setMenuOpen((v) => !v)}>
              <Menu size={16} />
            </button>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{currentItem.label}</h1>
          </div>
          <div className="row">
            <a className="btn btn-sm" href="/" target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>Open User App ↗</a>
            <span className="badge badge-pink">{apiUrl ? "Live API Linked" : "Interactive Demo Mode"}</span>
            <span className="badge badge-gray">{email}</span>
          </div>
        </header>

        <main className="content">
          {currentItem.id === "dashboard" && <DashboardView state={state} onNavigate={setActiveTab} />}

          {currentItem.id === "users" && (
            <UsersVerificationView
              users={state.users}
              apiUrl={apiUrl}
              adminKey={adminKey}
              onUpdateUser={(id, patch) =>
                setState((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) }))
              }
            />
          )}

          {currentItem.id === "communities" && (
            <CommunitiesView
              communities={state.communities}
              onAddCommunity={(c) => setState((s) => ({ ...s, communities: [c, ...s.communities] }))}
              onUpdateCommunity={(id, patch) =>
                setState((s) => ({ ...s, communities: s.communities.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
              }
            />
          )}

          {currentItem.id === "marketplace" && (
            <MarketplaceView
              state={state}
              onUpdateShop={(id, patch) =>
                setState((s) => ({ ...s, shops: s.shops.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh)) }))
              }
              onToggleCategory={(name) =>
                setState((s) => ({ ...s, categories: s.categories.map((c) => (c.name === name ? { ...c, active: !c.active } : c)) }))
              }
              onAddCategory={(name) =>
                setState((s) => ({ ...s, categories: [...s.categories, { name, active: true }] }))
              }
              onUpdateListing={(id, patch) =>
                setState((s) => ({ ...s, listings: s.listings.map((l) => (l.id === id ? { ...l, ...patch } : l)) }))
              }
              onUpdateReview={(id, patch) =>
                setState((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)) }))
              }
              onUpdateOrder={(id, patch) =>
                setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) }))
              }
              onUpdatePayout={(id, patch) =>
                setState((s) => ({ ...s, payouts: s.payouts.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
              }
              onUpdateCommission={(commissionPct, zeroCommissionActive) =>
                setState((s) => ({ ...s, commissionPct, zeroCommissionActive }))
              }
            />
          )}

          {currentItem.id === "plans" && (
            <PlansBillingView
              plans={state.plans}
              onUpdatePlan={(tier, patch) =>
                setState((s) => ({ ...s, plans: s.plans.map((p) => (p.tier === tier ? { ...p, ...patch } : p)) }))
              }
            />
          )}

          {currentItem.id === "events" && (
            <EventsKittyView
              state={state}
              onUpdateEvent={(id, patch) =>
                setState((s) => ({ ...s, events: s.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)) }))
              }
              onUpdateStall={(id, patch) =>
                setState((s) => ({ ...s, stalls: s.stalls.map((st) => (st.id === id ? { ...st, ...patch } : st)) }))
              }
              onUpdateKitty={(id, patch) =>
                setState((s) => ({ ...s, kitties: s.kitties.map((k) => (k.id === id ? { ...k, ...patch } : k)) }))
              }
              onUpdateOuting={(id, patch) =>
                setState((s) => ({ ...s, outings: s.outings.map((o) => (o.id === id ? { ...o, ...patch } : o)) }))
              }
            />
          )}

          {currentItem.id === "help" && (
            <SocietyHelpView
              state={state}
              onUpdateService={(id, patch) =>
                setState((s) => ({ ...s, services: s.services.map((sv) => (sv.id === id ? { ...sv, ...patch } : sv)) }))
              }
              onUpdateUrgent={(id, patch) =>
                setState((s) => ({ ...s, urgentRequests: s.urgentRequests.map((u) => (u.id === id ? { ...u, ...patch } : u)) }))
              }
              onToggleAbuseSuspend={(id) =>
                setState((s) => ({ ...s, abuseFlags: s.abuseFlags.map((ab) => (ab.id === id ? { ...ab, suspended: !ab.suspended } : ab)) }))
              }
              onSetUrgentLimit={(urgentMaxPerWeek) => setState((s) => ({ ...s, urgentMaxPerWeek }))}
            />
          )}

          {currentItem.id === "rewards" && (
            <ScoreRewardsView
              state={state}
              onUpdateWinner={(id, patch) =>
                setState((s) => ({ ...s, winners: s.winners.map((w) => (w.id === id ? { ...w, ...patch } : w)) }))
              }
              onUpdateRule={(action, points) =>
                setState((s) => ({ ...s, scoreRules: s.scoreRules.map((r) => (r.action === action ? { ...r, points } : r)) }))
              }
              onToggleOffer={(id) =>
                setState((s) => ({ ...s, partnerOffers: s.partnerOffers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)) }))
              }
              onUpdateReferralCoins={(referralRewardCoins) =>
                setState((s) => ({ ...s, appSettings: { ...s.appSettings, referralRewardCoins } }))
              }
            />
          )}

          {currentItem.id === "safety" && (
            <ContentSafetyView
              posts={state.posts}
              comments={state.comments}
              reportsBlocks={state.reportsBlocks}
              sosAlerts={state.sosAlerts}
              onUpdatePost={(id, patch) =>
                setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
              }
              onUpdateComment={(id, patch) =>
                setState((s) => ({ ...s, comments: s.comments.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
              }
              onUpdateReportBlock={(id, patch) =>
                setState((s) => ({ ...s, reportsBlocks: s.reportsBlocks.map((r) => (r.id === id ? { ...r, ...patch } : r)) }))
              }
              onUpdateSos={(id, patch) =>
                setState((s) => ({ ...s, sosAlerts: s.sosAlerts.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
              }
            />
          )}

          {currentItem.id === "ai" && (
            <AiStudioView
              state={state}
              onToggleAi={(key) =>
                setState((s) => ({ ...s, aiFeatures: s.aiFeatures.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f)) }))
              }
              onUpdateAiLimit={(key, field, val) =>
                setState((s) => ({ ...s, aiFeatures: s.aiFeatures.map((f) => (f.key === key ? { ...f, [field]: val } : f)) }))
              }
            />
          )}

          {currentItem.id === "learn" && (
            <LearnMentorsView
              state={state}
              onToggleCourse={(id) =>
                setState((s) => ({ ...s, courses: s.courses.map((c) => (c.id === id ? { ...c, active: !c.active } : c)) }))
              }
              onToggleMentor={(id) =>
                setState((s) => ({ ...s, mentors: s.mentors.map((m) => (m.id === id ? { ...m, verified: !m.verified } : m)) }))
              }
              onToggleMeetup={(id) =>
                setState((s) => ({ ...s, meetups: s.meetups.map((mt) => (mt.id === id ? { ...mt, active: !mt.active } : mt)) }))
              }
              onToggleCollab={(id) =>
                setState((s) => ({ ...s, collaborations: s.collaborations.map((col) => (col.id === id ? { ...col, active: !col.active } : col)) }))
              }
            />
          )}

          {currentItem.id === "comms" && (
            <NotificationsBannersView
              state={state}
              onSendNotification={(title, audience) =>
                setState((s) => ({
                  ...s,
                  notifications: [{ id: `n_${Date.now()}`, title, audience, sentAt: "Just now", reach: 480 }, ...s.notifications],
                }))
              }
              onToggleBanner={(id) =>
                setState((s) => ({ ...s, banners: s.banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)) }))
              }
              onAddBanner={(title, placement) =>
                setState((s) => ({ ...s, banners: [{ id: `b_${Date.now()}`, title, placement, active: true }, ...s.banners] }))
              }
            />
          )}

          {currentItem.id === "reports" && <ReportsView state={state} />}

          {currentItem.id === "support" && (
            <SupportCmsView
              state={state}
              onUpdateTicket={(id, status) =>
                setState((s) => ({ ...s, tickets: s.tickets.map((t) => (t.id === id ? { ...t, status } : t)) }))
              }
              onUpdateCms={(slug, content) =>
                setState((s) => ({ ...s, cmsPages: s.cmsPages.map((p) => (p.slug === slug ? { ...p, content } : p)) }))
              }
              onUpdateLang={(key, lang, val) =>
                setState((s) => ({ ...s, languageStrings: s.languageStrings.map((ls) => (ls.key === key ? { ...ls, [lang]: val } : ls)) }))
              }
              onUpdateSettings={(patch) => setState((s) => ({ ...s, appSettings: { ...s.appSettings, ...patch } }))}
            />
          )}
        </main>
      </div>
    </div>
  );
}
