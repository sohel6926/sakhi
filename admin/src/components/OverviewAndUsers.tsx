import { Building2, Clock, IndianRupee, TrendingUp, Users } from "lucide-react";
import { useState } from "react";
import type { AdminState, AdminUser } from "../data/store";

const WEEKLY_STATS = [
  { day: "Mon", gmv: 4200, dau: 245 },
  { day: "Tue", gmv: 5850, dau: 268 },
  { day: "Wed", gmv: 5100, dau: 274 },
  { day: "Thu", gmv: 7400, dau: 292 },
  { day: "Fri", gmv: 8900, dau: 310 },
  { day: "Sat", gmv: 11400, dau: 342 },
  { day: "Sun", gmv: 9600, dau: 318 },
];

export function DashboardView({
  state,
  onNavigate,
}: {
  state: AdminState;
  onNavigate: (tab: string) => void;
}) {
  const [chartMetric, setChartMetric] = useState<"gmv" | "dau">("gmv");
  const verifiedCount = state.users.filter((u) => u.verification === "VERIFIED").length;
  const pendingVerify = state.users.filter((u) => u.verification === "PENDING" || u.verification === "HOLD").length;
  const openUrgent = state.urgentRequests.filter((u) => u.status === "OPEN").length;
  const reportedPosts = state.posts.filter((p) => p.reports > 0 && p.status === "LIVE").length;
  const totalRevenue = state.orders.reduce((s, o) => s + o.amount, 0) + 51090;
  const resolvedMins = state.urgentRequests.filter((u) => u.resolutionMins != null).map((u) => u.resolutionMins!);
  const avgResolution = resolvedMins.length ? Math.round(resolvedMins.reduce((a, b) => a + b, 0) / resolvedMins.length) : 9;

  const totalSubscribers = state.plans.reduce((s, p) => s + p.subscribers, 0);
  const mrr = state.plans.reduce((s, p) => s + p.subscribers * p.priceMonthly, 0);
  const freePct = Math.round(((state.plans.find((p) => p.tier === "FREE")?.subscribers ?? 0) / Math.max(1, totalSubscribers)) * 100);
  const plusPct = Math.round(((state.plans.find((p) => p.tier === "PLUS")?.subscribers ?? 0) / Math.max(1, totalSubscribers)) * 100);
  const proPct = Math.max(0, 100 - freePct - plusPct);

  const maxChartVal = Math.max(...WEEKLY_STATS.map((d) => (chartMetric === "gmv" ? d.gmv : d.dau)));
  const totalSakhisAcrossCommunities = state.communities.reduce((s, c) => s + c.sakhis, 0);

  return (
    <>
      <div className="hero-banner">
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", opacity: 0.9, textTransform: "uppercase" }}>
            Sakhi Operations Command Center
          </div>
          <h2 style={{ margin: "4px 0 6px", fontSize: 22, fontWeight: 800 }}>
            {totalSakhisAcrossCommunities} Verified Sakhis across {state.communities.length} Communities
          </h2>
          <div style={{ fontSize: 13, opacity: 0.92 }}>
            Monthly Recurring Subscription Revenue: <strong>₹{mrr.toLocaleString("en-IN")}/mo</strong> · AI Studio Calls: <strong>{state.aiFeatures.reduce((s, f) => s + f.monthlyCalls, 0).toLocaleString("en-IN")}</strong>
          </div>
        </div>
        <div className="row">
          <button className="btn" style={{ background: "rgba(255,255,255,0.18)", color: "#fff", borderColor: "rgba(255,255,255,0.35)" }} onClick={() => onNavigate("users")}>
            Review {pendingVerify} KYC
          </button>
          <button className="btn" style={{ background: "#fff", color: "var(--pink-dark)", borderColor: "#fff" }} onClick={() => onNavigate("reports")}>
            Download CSV Reports
          </button>
        </div>
      </div>

      <div className="grid-4">
        <div className="card kpi-card">
          <div className="toolbar">
            <div className="kpi-label">Active / Verified Users</div>
            <div className="kpi-icon" style={{ background: "var(--pink-soft)", color: "var(--pink-dark)" }}><Users size={18} /></div>
          </div>
          <div className="kpi-value">
            {state.activeUsersToday} <span style={{ fontSize: 15, color: "var(--green)", fontWeight: 700 }}>/ {verifiedCount} KYC</span>
          </div>
          <div className="row" style={{ marginTop: 6 }}>
            <span className="badge badge-green"><TrendingUp size={11} /> +18.4%</span>
            <span className="kpi-sub" style={{ marginTop: 0 }}>{pendingVerify} pending review</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="toolbar">
            <div className="kpi-label">Communities & Events</div>
            <div className="kpi-icon" style={{ background: "var(--blue-soft)", color: "var(--blue)" }}><Building2 size={18} /></div>
          </div>
          <div className="kpi-value">{state.communities.length} / {state.events.length}</div>
          <div className="row" style={{ marginTop: 6 }}>
            <span className="badge badge-blue">{state.communities.filter((c) => c.clusterActive).length} clusters live</span>
            <span className="kpi-sub" style={{ marginTop: 0 }}>{state.kitties.length} kitty pots</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="toolbar">
            <div className="kpi-label">Weekly Bazaar GMV</div>
            <div className="kpi-icon" style={{ background: "var(--green-soft)", color: "var(--green)" }}><IndianRupee size={18} /></div>
          </div>
          <div className="kpi-value">₹{totalRevenue.toLocaleString("en-IN")}</div>
          <div className="row" style={{ marginTop: 6 }}>
            <span className="badge badge-green"><TrendingUp size={11} /> +24.6%</span>
            <span className="kpi-sub" style={{ marginTop: 0 }}>{state.zeroCommissionActive ? "0% fee promo" : `${state.commissionPct}% fee`}</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="toolbar">
            <div className="kpi-label">Urgent Help Resolution</div>
            <div className="kpi-icon" style={{ background: "var(--amber-soft)", color: "var(--amber)" }}><Clock size={18} /></div>
          </div>
          <div className="kpi-value">{avgResolution} min</div>
          <div className="row" style={{ marginTop: 6 }}>
            <span className="badge badge-green">22% faster</span>
            <span className="kpi-sub" style={{ marginTop: 0 }}>{openUrgent} open alert</span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <span>7-Day Platform Activity</span>
            <div className="row">
              <button className={`btn btn-sm ${chartMetric === "gmv" ? "btn-primary" : ""}`} onClick={() => setChartMetric("gmv")}>Bazaar GMV (₹)</button>
              <button className={`btn btn-sm ${chartMetric === "dau" ? "btn-primary" : ""}`} onClick={() => setChartMetric("dau")}>Active Sakhis</button>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 185, paddingTop: 22 }}>
            {WEEKLY_STATS.map((d) => {
              const val = chartMetric === "gmv" ? d.gmv : d.dau;
              const pct = Math.max(12, Math.round((val / maxChartVal) * 100));
              const isPeak = val === maxChartVal;
              return (
                <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: isPeak ? "var(--pink-dark)" : "var(--muted)" }}>
                    {chartMetric === "gmv" ? `₹${(val / 1000).toFixed(1)}k` : val}
                  </div>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: 42,
                      height: `${pct}%`,
                      borderRadius: "8px 8px 4px 4px",
                      background: isPeak ? "linear-gradient(180deg, #e0407b, #be185d)" : "linear-gradient(180deg, #f9a8d4, #f472b6)",
                      transition: "height 0.25s ease",
                    }}
                  />
                  <div style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 600 }}>{d.day}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Subscription Mix & Category Share</span>
            <button className="btn btn-sm" onClick={() => onNavigate("plans")}>Manage Plans</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
            <svg width="128" height="128" viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f3eaf0" strokeWidth="4.2" />
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#9ca3af" strokeWidth="4.2" strokeDasharray={`${freePct} ${100 - freePct}`} strokeDashoffset="25" />
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f472b6" strokeWidth="4.2" strokeDasharray={`${plusPct} ${100 - plusPct}`} strokeDashoffset={25 - freePct} />
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#be185d" strokeWidth="4.2" strokeDasharray={`${proPct} ${100 - proPct}`} strokeDashoffset={25 - freePct - plusPct} />
              <text x="18" y="17.5" textAnchor="middle" fontSize="5.2" fontWeight="800" fill="#1e1620">{totalSubscribers}</text>
              <text x="18" y="22.5" textAnchor="middle" fontSize="2.7" fill="#6e5f6e">USERS</text>
            </svg>
            <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <div className="toolbar" style={{ fontSize: 12.5, marginBottom: 4 }}><span>🌸 Free ({freePct}%)</span><strong>{state.plans[0]?.subscribers}</strong></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${freePct}%`, background: "#9ca3af" }} /></div>
              </div>
              <div>
                <div className="toolbar" style={{ fontSize: 12.5, marginBottom: 4 }}><span>✨ Sakhi Plus ({plusPct}%)</span><strong>{state.plans[1]?.subscribers}</strong></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${plusPct}%`, background: "#f472b6" }} /></div>
              </div>
              <div>
                <div className="toolbar" style={{ fontSize: 12.5, marginBottom: 4 }}><span>💎 Sakhi Pro ({proPct}%)</span><strong>{state.plans[2]?.subscribers}</strong></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${proPct}%`, background: "#be185d" }} /></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <span>Action Queues</span>
            <span className="badge badge-pink">Live</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="toolbar" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
              <span>🪪 Pending / On-Hold Verifications</span>
              <div className="row">
                <span className="badge badge-amber">{pendingVerify}</span>
                <button className="btn btn-sm" onClick={() => onNavigate("users")}>Review</button>
              </div>
            </div>
            <div className="toolbar" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
              <span>🚩 Reported Posts & Content</span>
              <div className="row">
                <span className="badge badge-red">{reportedPosts}</span>
                <button className="btn btn-sm" onClick={() => onNavigate("safety")}>Moderate</button>
              </div>
            </div>
            <div className="toolbar" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
              <span>🎉 Events Awaiting Approval</span>
              <div className="row">
                <span className="badge badge-blue">{state.events.filter((e) => e.status === "PENDING").length}</span>
                <button className="btn btn-sm" onClick={() => onNavigate("events")}>Open</button>
              </div>
            </div>
            <div className="toolbar" style={{ padding: "8px 0" }}>
              <span>🏆 Weekly Prize Payouts Pending</span>
              <div className="row">
                <span className="badge badge-green">{state.winners.filter((w) => w.payoutStatus === "PENDING").length}</span>
                <button className="btn btn-sm" onClick={() => onNavigate("rewards")}>Review</button>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Top Communities by Verified Sakhis</span>
            <button className="btn btn-sm" onClick={() => onNavigate("communities")}>View All</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[...state.communities].sort((a, b) => b.sakhis - a.sakhis).map((c) => {
              const pct = Math.min(100, Math.round((c.sakhis / 220) * 100));
              return (
                <div key={c.id}>
                  <div className="toolbar" style={{ fontSize: 13, marginBottom: 4 }}>
                    <span><strong>{c.name}</strong> <span className="kpi-sub">({c.city})</span></span>
                    <strong>{c.sakhis} Sakhis</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: "linear-gradient(90deg, #e0407b, #f472b6)" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

export function UsersVerificationView({
  users,
  apiUrl,
  adminKey,
  onAddUser,
  onUpdateUser,
  onRemoveUser,
}: {
  users: AdminUser[];
  apiUrl: string;
  adminKey: string;
  onAddUser: (u: AdminUser) => void;
  onUpdateUser: (id: string, patch: Partial<AdminUser>) => void;
  onRemoveUser: (id: string) => void;
}) {
  const [tab, setTab] = useState<"queue" | "all" | "calls">("queue");
  const [planFilter, setPlanFilter] = useState<"ALL" | "FREE" | "PLUS" | "PRO">("ALL");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", phone: "", community: "My Home Bhooja", tower: "Tower A", flat: "A-101", plan: "FREE" as AdminUser["plan"] });
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [reasonDraft, setReasonDraft] = useState<{ userId: string; status: "HOLD" | "REJECTED"; text: string } | null>(null);
  const [syncNote, setSyncNote] = useState<string | null>(null);

  function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.phone.trim()) return;
    onAddUser({
      id: `u_${Date.now()}`,
      name: newUser.name.trim(),
      phone: newUser.phone.trim(),
      community: newUser.community,
      tower: newUser.tower,
      flat: newUser.flat,
      residentType: "Owner",
      verification: "VERIFIED",
      idType: "DigiLocker (Aadhaar)",
      livenessScore: 99,
      faceMatchScore: 98,
      holdReason: null,
      appealNote: null,
      videoCallSlot: null,
      blocked: false,
      plan: newUser.plan,
      score: 10,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
    setNewUser({ name: "", phone: "", community: "My Home Bhooja", tower: "Tower A", flat: "A-101", plan: "FREE" });
    setShowAdd(false);
  }

  async function applyVerification(u: AdminUser, status: "VERIFIED" | "HOLD" | "REJECTED", customReason?: string) {
    const reason = status === "VERIFIED" ? null : customReason?.trim() || (status === "REJECTED" ? "ID / face match rejected" : "Document or face check unclear — please retry");
    onUpdateUser(u.id, { verification: status, holdReason: reason });
    setReasonDraft(null);

    if (apiUrl && adminKey && status !== "REJECTED") {
      try {
        const res = await fetch(`${apiUrl.replace(/\/$/, "")}/admin/users/${u.id}/verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
          body: JSON.stringify({ status, reason }),
        });
        setSyncNote(res.ok ? `Synced ${u.name} (${status}) to live API` : `Local updated (API returned ${res.status})`);
      } catch {
        setSyncNote("Updated in Admin UI (live API unreachable)");
      }
    }
  }

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matches = !q || u.name.toLowerCase().includes(q) || u.phone.includes(q) || u.community.toLowerCase().includes(q);
    if (!matches) return false;
    if (planFilter !== "ALL" && u.plan !== planFilter) return false;
    if (tab === "queue") return u.verification === "PENDING" || u.verification === "HOLD";
    if (tab === "calls") return Boolean(u.videoCallSlot) || Boolean(u.appealNote) || u.verification === "HOLD";
    return true;
  });

  const badgeClass = (v: AdminUser["verification"]) =>
    v === "VERIFIED" ? "badge-green" : v === "PENDING" ? "badge-amber" : v === "HOLD" || v === "REJECTED" ? "badge-red" : "badge-gray";

  return (
    <div className="card">
      <div className="toolbar" style={{ marginBottom: 14 }}>
        <div className="tabs" style={{ borderBottom: "none", paddingBottom: 0 }}>
          <button className={`tab ${tab === "queue" ? "active" : ""}`} onClick={() => setTab("queue")}>
            Verification Queue ({users.filter((u) => u.verification === "PENDING" || u.verification === "HOLD").length})
          </button>
          <button className={`tab ${tab === "all" ? "active" : ""}`} onClick={() => setTab("all")}>
            All Users ({users.length})
          </button>
          <button className={`tab ${tab === "calls" ? "active" : ""}`} onClick={() => setTab("calls")}>
            Video-Call Reviews & Appeals ({users.filter((u) => Boolean(u.appealNote) || Boolean(u.videoCallSlot)).length})
          </button>
        </div>
        <div className="row">
          <select
            className="select"
            style={{ width: 145, fontWeight: 600, fontSize: 13 }}
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as "ALL" | "FREE" | "PLUS" | "PRO")}
          >
            <option value="ALL">All Plans ({users.length})</option>
            <option value="FREE">🌸 Free ({users.filter((u) => u.plan === "FREE").length})</option>
            <option value="PLUS">✨ Plus ({users.filter((u) => u.plan === "PLUS").length})</option>
            <option value="PRO">💎 Pro ({users.filter((u) => u.plan === "PRO").length})</option>
          </select>
          <input
            className="input"
            style={{ width: 220 }}
            placeholder="Search name, phone, community…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd((v) => !v)}>
            {showAdd ? "Close" : "+ Add User"}
          </button>
        </div>
      </div>

      {showAdd ? (
        <form onSubmit={handleAddUser} style={{ padding: 12, marginBottom: 14, background: "var(--bg)", borderRadius: 10, border: "1px solid var(--line)" }}>
          <div className="grid-4" style={{ gap: 8 }}>
            <input className="input" placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
            <input className="input" placeholder="10-digit Phone" value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} />
            <input className="input" placeholder="Community" value={newUser.community} onChange={(e) => setNewUser({ ...newUser, community: e.target.value })} />
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <input className="input" placeholder="Flat (e.g. A-101)" value={newUser.flat} onChange={(e) => setNewUser({ ...newUser, flat: e.target.value })} />
              <select className="select" style={{ width: 95 }} value={newUser.plan} onChange={(e) => setNewUser({ ...newUser, plan: e.target.value as AdminUser["plan"] })}>
                <option value="FREE">FREE</option>
                <option value="PLUS">PLUS</option>
                <option value="PRO">PRO</option>
              </select>
              <button className="btn btn-primary btn-sm" type="submit">Save</button>
            </div>
          </div>
        </form>
      ) : null}

      {editingUser ? (
        <div style={{ padding: 12, marginBottom: 14, background: "var(--bg)", borderRadius: 10, border: "1px solid var(--line)" }}>
          <div className="row" style={{ marginBottom: 8 }}>
            <strong>Edit User: {editingUser.name}</strong>
          </div>
          <div className="grid-4" style={{ gap: 8 }}>
            <input className="input" value={editingUser.name} onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })} placeholder="Name" />
            <input className="input" value={editingUser.community} onChange={(e) => setEditingUser({ ...editingUser, community: e.target.value })} placeholder="Community" />
            <input className="input" value={editingUser.flat} onChange={(e) => setEditingUser({ ...editingUser, flat: e.target.value })} placeholder="Flat" />
            <div className="row">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onUpdateUser(editingUser.id, { name: editingUser.name, community: editingUser.community, flat: editingUser.flat });
                  setEditingUser(null);
                }}
              >
                Save Changes
              </button>
              <button className="btn btn-sm" onClick={() => setEditingUser(null)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : null}

      {syncNote ? <div className="badge badge-blue" style={{ marginBottom: 10 }}>{syncNote}</div> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Community & Flat</th>
              <th>ID & Biometrics</th>
              <th>Status & Appeals</th>
              <th>Plan / Score</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "36px 16px", color: "var(--muted)" }}>
                  No users found matching current filters ({planFilter !== "ALL" ? `Plan: ${planFilter}` : ""}{search ? ` Search: "${search}"` : ""})
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.name}</strong>
                  <div className="kpi-sub">+91 {u.phone} · {u.residentType}</div>
                </td>
                <td>
                  {u.community}
                  <div className="kpi-sub">{u.tower}, {u.flat}</div>
                </td>
                <td>
                  <div>{u.idType}</div>
                  <div className="kpi-sub">Liveness {u.livenessScore}% · Match {u.faceMatchScore}%</div>
                  {u.videoCallSlot ? <div className="kpi-sub" style={{ color: "var(--blue)" }}>📹 {u.videoCallSlot}</div> : null}
                </td>
                <td>
                  <span className={`badge ${badgeClass(u.verification)}`}>{u.verification}</span>
                  {u.blocked ? <span className="badge badge-red" style={{ marginLeft: 4 }}>BLOCKED</span> : null}
                  {u.holdReason ? <div className="kpi-sub" style={{ maxWidth: 220 }}>{u.holdReason}</div> : null}
                  {u.appealNote ? <div className="kpi-sub" style={{ color: "var(--blue)", maxWidth: 220 }}>Appeal: {u.appealNote}</div> : null}
                </td>
                <td>
                  <select
                    className="select"
                    style={{ width: 92, padding: "4px 6px", fontSize: 12 }}
                    value={u.plan}
                    onChange={(e) => onUpdateUser(u.id, { plan: e.target.value as AdminUser["plan"] })}
                  >
                    <option value="FREE">FREE</option>
                    <option value="PLUS">PLUS</option>
                    <option value="PRO">PRO</option>
                  </select>
                  <div className="kpi-sub">Score: {u.score}</div>
                </td>
                <td style={{ width: 190 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <select
                      className="select"
                      style={{ width: 170, fontSize: 12.5, fontWeight: 600, padding: "6px 10px", cursor: "pointer" }}
                      value=""
                      onChange={(e) => {
                        const act = e.target.value;
                        if (act === "APPROVE") applyVerification(u, "VERIFIED");
                        else if (act === "HOLD") setReasonDraft({ userId: u.id, status: "HOLD", text: "" });
                        else if (act === "REJECT") setReasonDraft({ userId: u.id, status: "REJECTED", text: "" });
                        else if (act === "CALL") onUpdateUser(u.id, { videoCallSlot: "Scheduled: Tomorrow 4:00 PM" });
                        else if (act === "EDIT") setEditingUser(u);
                        else if (act === "BLOCK") onUpdateUser(u.id, { blocked: !u.blocked });
                        else if (act === "REMOVE") onRemoveUser(u.id);
                      }}
                    >
                      <option value="" disabled>Actions ▾</option>
                      {u.verification !== "VERIFIED" ? <option value="APPROVE">✓ Approve</option> : null}
                      {u.verification !== "HOLD" ? <option value="HOLD">⏸ Hold (with reason)</option> : null}
                      {u.verification !== "REJECTED" ? <option value="REJECT">✕ Reject (with reason)</option> : null}
                      <option value="CALL">📹 Schedule Video Call</option>
                      <option value="EDIT">✏️ Edit User</option>
                      <option value="BLOCK">{u.blocked ? "🔓 Unblock User" : "🚫 Block User"}</option>
                      <option value="REMOVE">🗑 Remove User</option>
                    </select>

                    {reasonDraft?.userId === u.id ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 2, padding: 8, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
                        <input
                          className="input"
                          style={{ fontSize: 12, padding: "5px 8px" }}
                          placeholder={`Reason for ${reasonDraft.status.toLowerCase()}…`}
                          value={reasonDraft.text}
                          onChange={(e) => setReasonDraft({ ...reasonDraft, text: e.target.value })}
                          autoFocus
                        />
                        <div style={{ display: "flex", gap: 5 }}>
                          <button
                            className={`btn btn-sm ${reasonDraft.status === "HOLD" ? "btn-amber" : "btn-red"}`}
                            onClick={() => applyVerification(u, reasonDraft.status, reasonDraft.text)}
                          >
                            Confirm {reasonDraft.status === "HOLD" ? "Hold" : "Reject"}
                          </button>
                          <button className="btn btn-sm" onClick={() => setReasonDraft(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
