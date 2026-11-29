import { useState } from "react";
import type { AdminState, AdminUser } from "../data/store";

export function DashboardView({
  state,
  onNavigate,
}: {
  state: AdminState;
  onNavigate: (tab: string) => void;
}) {
  const verifiedCount = state.users.filter((u) => u.verification === "VERIFIED").length;
  const pendingVerify = state.users.filter((u) => u.verification === "PENDING" || u.verification === "HOLD").length;
  const openUrgent = state.urgentRequests.filter((u) => u.status === "OPEN").length;
  const reportedPosts = state.posts.filter((p) => p.reports > 0 && p.status === "LIVE").length;
  const totalRevenue = state.orders.reduce((s, o) => s + o.amount, 0);
  const resolvedMins = state.urgentRequests.filter((u) => u.resolutionMins != null).map((u) => u.resolutionMins!);
  const avgResolution = resolvedMins.length ? Math.round(resolvedMins.reduce((a, b) => a + b, 0) / resolvedMins.length) : 11;

  return (
    <>
      <div className="grid-4">
        <div className="card">
          <div className="kpi-label">Users / Verified / Active Today</div>
          <div className="kpi-value">
            {state.users.length} <span style={{ fontSize: 16, color: "var(--green)" }}>/ {verifiedCount}</span>
          </div>
          <div className="kpi-sub">{state.activeUsersToday} active today · {pendingVerify} pending KYC</div>
        </div>
        <div className="card">
          <div className="kpi-label">Communities & Events</div>
          <div className="kpi-value">{state.communities.length} / {state.events.length}</div>
          <div className="kpi-sub">{state.communities.filter((c) => c.clusterActive).length} clusters · {state.events.filter((e) => e.status === "APPROVED").length} live events</div>
        </div>
        <div className="card">
          <div className="kpi-label">Orders & Revenue (GMV)</div>
          <div className="kpi-value">₹{totalRevenue.toLocaleString("en-IN")}</div>
          <div className="kpi-sub">{state.orders.length} orders · {state.zeroCommissionActive ? "0% promo active" : `${state.commissionPct}% fee`}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Urgent Help & Avg Resolution</div>
          <div className="kpi-value">{avgResolution} min</div>
          <div className="kpi-sub">{openUrgent} open request(s) right now</div>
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
            <span>Platform Snapshot</span>
            <button className="btn btn-sm" onClick={() => onNavigate("reports")}>Export Reports</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13.5 }}>
            <div className="toolbar"><span>Active Bazaar Listings</span><strong>{state.listings.filter((l) => l.status === "ACTIVE").length}</strong></div>
            <div className="toolbar"><span>Verified Service Providers</span><strong>{state.services.filter((s) => s.verified).length} / {state.services.length}</strong></div>
            <div className="toolbar"><span>Active Kitty Pots</span><strong>{state.kitties.length} (₹{state.kitties.reduce((s, k) => s + k.potAmount, 0).toLocaleString("en-IN")})</strong></div>
            <div className="toolbar"><span>AI Studio Monthly Calls</span><strong>{state.aiFeatures.reduce((s, f) => s + f.monthlyCalls, 0).toLocaleString("en-IN")}</strong></div>
            <div className="toolbar"><span>Open Support Tickets</span><strong>{state.tickets.filter((t) => t.status !== "RESOLVED").length}</strong></div>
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
  onUpdateUser,
}: {
  users: AdminUser[];
  apiUrl: string;
  adminKey: string;
  onUpdateUser: (id: string, patch: Partial<AdminUser>) => void;
}) {
  const [tab, setTab] = useState<"queue" | "all" | "calls">("queue");
  const [search, setSearch] = useState("");
  const [reasonDraft, setReasonDraft] = useState<{ userId: string; status: "HOLD" | "REJECTED"; text: string } | null>(null);
  const [syncNote, setSyncNote] = useState<string | null>(null);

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
        <input
          className="input"
          style={{ maxWidth: 260 }}
          placeholder="Search name, phone, community…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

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
            {filtered.map((u) => (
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
                <td style={{ width: 225 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6 }}>
                      {u.verification !== "VERIFIED" ? (
                        <button className="btn btn-sm btn-green" style={{ justifyContent: "center" }} onClick={() => applyVerification(u, "VERIFIED")}>
                          Approve
                        </button>
                      ) : <span />}
                      {u.verification !== "HOLD" ? (
                        <button
                          className="btn btn-sm btn-amber"
                          style={{ justifyContent: "center" }}
                          onClick={() => setReasonDraft({ userId: u.id, status: "HOLD", text: "" })}
                        >
                          Hold
                        </button>
                      ) : <span />}
                      {u.verification !== "REJECTED" ? (
                        <button
                          className="btn btn-sm btn-red"
                          style={{ justifyContent: "center" }}
                          onClick={() => setReasonDraft({ userId: u.id, status: "REJECTED", text: "" })}
                        >
                          Reject
                        </button>
                      ) : <span />}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 6 }}>
                      <button
                        className="btn btn-sm"
                        style={{ justifyContent: "center", whiteSpace: "nowrap" }}
                        onClick={() => onUpdateUser(u.id, { videoCallSlot: "Scheduled: Tomorrow 4:00 PM" })}
                      >
                        📹 Call
                      </button>
                      <button
                        className={`btn btn-sm ${u.blocked ? "btn-green" : "btn-red"}`}
                        style={{ justifyContent: "center" }}
                        onClick={() => onUpdateUser(u.id, { blocked: !u.blocked })}
                      >
                        {u.blocked ? "Unblock" : "Block"}
                      </button>
                    </div>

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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
