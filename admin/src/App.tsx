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
import { FriendsAndActivityView } from "./components/FriendsAndActivity";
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
  { id: "friendsActivity", label: "Friends, Activity & + Menu", icon: <Users size={17} />, roles: ["SUPER_ADMIN", "COMMUNITY_MANAGER", "TRUST_OFFICER"] },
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
              onAddUser={(u) => setState((s) => ({ ...s, users: [u, ...s.users] }))}
              onUpdateUser={(id, patch) =>
                setState((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) }))
              }
              onRemoveUser={(id) => setState((s) => ({ ...s, users: s.users.filter((u) => u.id !== id) }))}
            />
          )}

          {currentItem.id === "friendsActivity" && (
            <FriendsAndActivityView
              state={state}
              onAddFriendship={(f) => setState((s) => ({ ...s, friendships: [f, ...s.friendships] }))}
              onUpdateFriendship={(id, patch) =>
                setState((s) => ({ ...s, friendships: s.friendships.map((f) => (f.id === id ? { ...f, ...patch } : f)) }))
              }
              onRemoveFriendship={(id) => setState((s) => ({ ...s, friendships: s.friendships.filter((f) => f.id !== id) }))}
              onAddActivity={(a) => setState((s) => ({ ...s, userActivities: [a, ...s.userActivities] }))}
              onUpdateActivity={(id, patch) =>
                setState((s) => ({ ...s, userActivities: s.userActivities.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
              }
              onRemoveActivity={(id) => setState((s) => ({ ...s, userActivities: s.userActivities.filter((a) => a.id !== id) }))}
              onAddPlusAction={(p) => setState((s) => ({ ...s, plusActions: [...s.plusActions, p] }))}
              onUpdatePlusAction={(id, patch) =>
                setState((s) => ({ ...s, plusActions: s.plusActions.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
              }
              onRemovePlusAction={(id) => setState((s) => ({ ...s, plusActions: s.plusActions.filter((p) => p.id !== id) }))}
              onAddInviteableSociety={(soc) => setState((s) => ({ ...s, inviteableSocieties: [soc, ...s.inviteableSocieties] }))}
              onUpdateInviteableSociety={(id, patch) =>
                setState((s) => ({
                  ...s,
                  inviteableSocieties: s.inviteableSocieties.map((soc) => (soc.id === id ? { ...soc, ...patch } : soc)),
                }))
              }
              onRemoveInviteableSociety={(id) =>
                setState((s) => ({ ...s, inviteableSocieties: s.inviteableSocieties.filter((soc) => soc.id !== id) }))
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
              onRemoveCommunity={(id) => setState((s) => ({ ...s, communities: s.communities.filter((c) => c.id !== id) }))}
            />
          )}

          {currentItem.id === "marketplace" && (
            <MarketplaceView
              state={state}
              onAddShop={(sh) => setState((s) => ({ ...s, shops: [sh, ...s.shops] }))}
              onUpdateShop={(id, patch) =>
                setState((s) => ({ ...s, shops: s.shops.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh)) }))
              }
              onRemoveShop={(id) => setState((s) => ({ ...s, shops: s.shops.filter((sh) => sh.id !== id) }))}
              onToggleCategory={(name) =>
                setState((s) => ({ ...s, categories: s.categories.map((c) => (c.name === name ? { ...c, active: !c.active } : c)) }))
              }
              onAddCategory={(name) =>
                setState((s) => ({ ...s, categories: [...s.categories, { name, active: true }] }))
              }
              onRemoveCategory={(name) =>
                setState((s) => ({ ...s, categories: s.categories.filter((c) => c.name !== name) }))
              }
              onAddListing={(l) => setState((s) => ({ ...s, listings: [l, ...s.listings] }))}
              onUpdateListing={(id, patch) =>
                setState((s) => ({ ...s, listings: s.listings.map((l) => (l.id === id ? { ...l, ...patch } : l)) }))
              }
              onRemoveListing={(id) => setState((s) => ({ ...s, listings: s.listings.filter((l) => l.id !== id) }))}
              onUpdateReview={(id, patch) =>
                setState((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)) }))
              }
              onUpdateOrder={(id, patch) =>
                setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) }))
              }
              onUpdatePayout={(id, patch) =>
                setState((s) => ({ ...s, payouts: s.payouts.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
              }
              onAddWalletRequest={(w) => setState((s) => ({ ...s, walletRequests: [w, ...s.walletRequests] }))}
              onUpdateWalletRequest={(id, patch) =>
                setState((s) => ({ ...s, walletRequests: s.walletRequests.map((w) => (w.id === id ? { ...w, ...patch } : w)) }))
              }
              onRemoveWalletRequest={(id) =>
                setState((s) => ({ ...s, walletRequests: s.walletRequests.filter((w) => w.id !== id) }))
              }
              onUpdateCommission={(commissionPct, zeroCommissionActive) =>
                setState((s) => ({ ...s, commissionPct, zeroCommissionActive }))
              }
            />
          )}

          {currentItem.id === "plans" && (
            <PlansBillingView
              plans={state.plans}
              users={state.users}
              onUpdatePlan={(tier, patch) =>
                setState((s) => ({ ...s, plans: s.plans.map((p) => (p.tier === tier ? { ...p, ...patch } : p)) }))
              }
              onUpdateUser={(id, patch) =>
                setState((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) }))
              }
              onRemoveUser={(id) => setState((s) => ({ ...s, users: s.users.filter((u) => u.id !== id) }))}
            />
          )}

          {currentItem.id === "friendsActivity" && (
            <FriendsAndActivityView
              state={state}
              onAddFriendship={(f) => setState((s) => ({ ...s, friendships: [f, ...s.friendships] }))}
              onUpdateFriendship={(id, patch) =>
                setState((s) => ({ ...s, friendships: s.friendships.map((f) => (f.id === id ? { ...f, ...patch } : f)) }))
              }
              onRemoveFriendship={(id) => setState((s) => ({ ...s, friendships: s.friendships.filter((f) => f.id !== id) }))}
              onAddActivity={(a) => setState((s) => ({ ...s, userActivities: [a, ...s.userActivities] }))}
              onUpdateActivity={(id, patch) =>
                setState((s) => ({ ...s, userActivities: s.userActivities.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
              }
              onRemoveActivity={(id) => setState((s) => ({ ...s, userActivities: s.userActivities.filter((a) => a.id !== id) }))}
              onAddPlusAction={(p) => setState((s) => ({ ...s, plusActions: [...s.plusActions, p] }))}
              onUpdatePlusAction={(id, patch) =>
                setState((s) => ({ ...s, plusActions: s.plusActions.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
              }
              onRemovePlusAction={(id) => setState((s) => ({ ...s, plusActions: s.plusActions.filter((p) => p.id !== id) }))}
              onAddInviteableSociety={(soc) => setState((s) => ({ ...s, inviteableSocieties: [soc, ...s.inviteableSocieties] }))}
              onUpdateInviteableSociety={(id, patch) =>
                setState((s) => ({
                  ...s,
                  inviteableSocieties: s.inviteableSocieties.map((soc) => (soc.id === id ? { ...soc, ...patch } : soc)),
                }))
              }
              onRemoveInviteableSociety={(id) =>
                setState((s) => ({ ...s, inviteableSocieties: s.inviteableSocieties.filter((soc) => soc.id !== id) }))
              }
            />
          )}

          {currentItem.id === "events" && (
            <EventsKittyView
              state={state}
              onAddEvent={(ev) => setState((s) => ({ ...s, events: [ev, ...s.events] }))}
              onUpdateEvent={(id, patch) =>
                setState((s) => ({ ...s, events: s.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)) }))
              }
              onRemoveEvent={(id) => setState((s) => ({ ...s, events: s.events.filter((ev) => ev.id !== id) }))}
              onUpdateStall={(id, patch) =>
                setState((s) => ({ ...s, stalls: s.stalls.map((st) => (st.id === id ? { ...st, ...patch } : st)) }))
              }
              onAddKitty={(k) => setState((s) => ({ ...s, kitties: [k, ...s.kitties] }))}
              onUpdateKitty={(id, patch) =>
                setState((s) => ({ ...s, kitties: s.kitties.map((k) => (k.id === id ? { ...k, ...patch } : k)) }))
              }
              onRemoveKitty={(id) => setState((s) => ({ ...s, kitties: s.kitties.filter((k) => k.id !== id) }))}
              onAddOuting={(o) => setState((s) => ({ ...s, outings: [o, ...s.outings] }))}
              onUpdateOuting={(id, patch) =>
                setState((s) => ({ ...s, outings: s.outings.map((o) => (o.id === id ? { ...o, ...patch } : o)) }))
              }
              onRemoveOuting={(id) => setState((s) => ({ ...s, outings: s.outings.filter((o) => o.id !== id) }))}
            />
          )}

          {currentItem.id === "help" && (
            <SocietyHelpView
              state={state}
              onAddService={(sv) => setState((s) => ({ ...s, services: [sv, ...s.services] }))}
              onUpdateService={(id, patch) =>
                setState((s) => ({ ...s, services: s.services.map((sv) => (sv.id === id ? { ...sv, ...patch } : sv)) }))
              }
              onRemoveService={(id) => setState((s) => ({ ...s, services: s.services.filter((sv) => sv.id !== id) }))}
              onUpdateUrgent={(id, patch) =>
                setState((s) => ({ ...s, urgentRequests: s.urgentRequests.map((u) => (u.id === id ? { ...u, ...patch } : u)) }))
              }
              onRemoveUrgent={(id) => setState((s) => ({ ...s, urgentRequests: s.urgentRequests.filter((u) => u.id !== id) }))}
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
              onAddRule={(action, label, points) =>
                setState((s) => ({ ...s, scoreRules: [...s.scoreRules, { action, label, points }] }))
              }
              onUpdateRule={(action, points) =>
                setState((s) => ({ ...s, scoreRules: s.scoreRules.map((r) => (r.action === action ? { ...r, points } : r)) }))
              }
              onRemoveRule={(action) =>
                setState((s) => ({ ...s, scoreRules: s.scoreRules.filter((r) => r.action !== action) }))
              }
              onAddOffer={(brand, title, coinsCost) =>
                setState((s) => ({ ...s, partnerOffers: [{ id: `po_${Date.now()}`, brand, title, coinsCost, active: true }, ...s.partnerOffers] }))
              }
              onToggleOffer={(id) =>
                setState((s) => ({ ...s, partnerOffers: s.partnerOffers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)) }))
              }
              onRemoveOffer={(id) =>
                setState((s) => ({ ...s, partnerOffers: s.partnerOffers.filter((o) => o.id !== id) }))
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
              onAddCourse={(title, duration) =>
                setState((s) => ({ ...s, courses: [{ id: `cr_${Date.now()}`, title, duration, enrolled: 0, active: true }, ...s.courses] }))
              }
              onToggleCourse={(id) =>
                setState((s) => ({ ...s, courses: s.courses.map((c) => (c.id === id ? { ...c, active: !c.active } : c)) }))
              }
              onRemoveCourse={(id) =>
                setState((s) => ({ ...s, courses: s.courses.filter((c) => c.id !== id) }))
              }
              onAddMentor={(name, expertise) =>
                setState((s) => ({ ...s, mentors: [{ id: `m_${Date.now()}`, name, expertise, slotsBooked: 0, verified: true }, ...s.mentors] }))
              }
              onToggleMentor={(id) =>
                setState((s) => ({ ...s, mentors: s.mentors.map((m) => (m.id === id ? { ...m, verified: !m.verified } : m)) }))
              }
              onRemoveMentor={(id) =>
                setState((s) => ({ ...s, mentors: s.mentors.filter((m) => m.id !== id) }))
              }
              onAddMeetup={(title, city) =>
                setState((s) => ({ ...s, meetups: [{ id: `mt_${Date.now()}`, title, city, date: "2026-12-20", attendees: 0, active: true }, ...s.meetups] }))
              }
              onToggleMeetup={(id) =>
                setState((s) => ({ ...s, meetups: s.meetups.map((mt) => (mt.id === id ? { ...mt, active: !mt.active } : mt)) }))
              }
              onRemoveMeetup={(id) =>
                setState((s) => ({ ...s, meetups: s.meetups.filter((mt) => mt.id !== id) }))
              }
              onToggleCollab={(id) =>
                setState((s) => ({ ...s, collaborations: s.collaborations.map((col) => (col.id === id ? { ...col, active: !col.active } : col)) }))
              }
              onRemoveCollab={(id) =>
                setState((s) => ({ ...s, collaborations: s.collaborations.filter((col) => col.id !== id) }))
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
              onRemoveNotification={(id) =>
                setState((s) => ({ ...s, notifications: s.notifications.filter((n) => n.id !== id) }))
              }
              onToggleBanner={(id) =>
                setState((s) => ({ ...s, banners: s.banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)) }))
              }
              onAddBanner={(title, placement) =>
                setState((s) => ({ ...s, banners: [{ id: `b_${Date.now()}`, title, placement, active: true }, ...s.banners] }))
              }
              onRemoveBanner={(id) =>
                setState((s) => ({ ...s, banners: s.banners.filter((b) => b.id !== id) }))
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
              onAddCms={(slug, title) =>
                setState((s) => ({ ...s, cmsPages: [...s.cmsPages, { slug, title, updatedAt: new Date().toISOString().slice(0, 10), content: "" }] }))
              }
              onUpdateCms={(slug, content) =>
                setState((s) => ({ ...s, cmsPages: s.cmsPages.map((p) => (p.slug === slug ? { ...p, content } : p)) }))
              }
              onRemoveCms={(slug) =>
                setState((s) => ({ ...s, cmsPages: s.cmsPages.filter((p) => p.slug !== slug) }))
              }
              onAddLang={(key) =>
                setState((s) => ({ ...s, languageStrings: [...s.languageStrings, { key, en: "", hi: "", te: "" }] }))
              }
              onUpdateLang={(key, lang, val) =>
                setState((s) => ({ ...s, languageStrings: s.languageStrings.map((ls) => (ls.key === key ? { ...ls, [lang]: val } : ls)) }))
              }
              onRemoveLang={(key) =>
                setState((s) => ({ ...s, languageStrings: s.languageStrings.filter((ls) => ls.key !== key) }))
              }
              onUpdateSettings={(patch) => setState((s) => ({ ...s, appSettings: { ...s.appSettings, ...patch } }))}
            />
          )}
        </main>
      </div>
    </div>
  );
}
