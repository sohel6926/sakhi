import { useState } from "react";
import { downloadCsv, type AdminPlan, type AdminState, type AdminTicket } from "../data/store";

export function PlansBillingView({
  plans,
  onUpdatePlan,
}: {
  plans: AdminPlan[];
  onUpdatePlan: (tier: AdminPlan["tier"], patch: Partial<AdminPlan>) => void;
}) {
  return (
    <div className="card">
      <div className="card-title">Subscription Plans, Pricing & Seller Limits (RevenueCat / Play & App Store)</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Tier</th><th>Monthly (₹)</th><th>Yearly (₹)</th><th>Max Listings</th><th>Boosts / Mo</th><th>Subscribers</th></tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.tier}>
                <td><strong>{p.name}</strong> <span className="badge badge-pink">{p.tier}</span></td>
                <td><input type="number" className="input" style={{ width: 90 }} value={p.priceMonthly} onChange={(e) => onUpdatePlan(p.tier, { priceMonthly: Number(e.target.value) || 0 })} /></td>
                <td><input type="number" className="input" style={{ width: 95 }} value={p.priceYearly} onChange={(e) => onUpdatePlan(p.tier, { priceYearly: Number(e.target.value) || 0 })} /></td>
                <td>{p.activeListingsLimit ?? "Unlimited"}</td>
                <td><input type="number" className="input" style={{ width: 75 }} value={p.boostsPerMonth} onChange={(e) => onUpdatePlan(p.tier, { boostsPerMonth: Number(e.target.value) || 0 })} /></td>
                <td><strong>{p.subscribers}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AiStudioView({
  state,
  onToggleAi,
  onUpdateAiLimit,
}: {
  state: AdminState;
  onToggleAi: (key: string) => void;
  onUpdateAiLimit: (key: string, field: "freeLimit" | "plusLimit", val: number) => void;
}) {
  return (
    <div className="card">
      <div className="card-title">AI Studio Features, Usage & Plan Limits</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Feature</th><th>Monthly Calls</th><th>Free Limit (/mo)</th><th>Plus Limit (/mo)</th><th>Pro Limit</th><th>Status</th></tr>
          </thead>
          <tbody>
            {state.aiFeatures.map((f) => (
              <tr key={f.key}>
                <td><strong>{f.name}</strong></td>
                <td>{f.monthlyCalls.toLocaleString("en-IN")}</td>
                <td><input type="number" className="input" style={{ width: 80 }} value={f.freeLimit} onChange={(e) => onUpdateAiLimit(f.key, "freeLimit", Number(e.target.value) || 0)} /></td>
                <td><input type="number" className="input" style={{ width: 80 }} value={f.plusLimit} onChange={(e) => onUpdateAiLimit(f.key, "plusLimit", Number(e.target.value) || 0)} /></td>
                <td>Unlimited</td>
                <td>
                  <button className={`btn btn-sm ${f.enabled ? "btn-green" : "btn-red"}`} onClick={() => onToggleAi(f.key)}>
                    {f.enabled ? "Enabled" : "Disabled"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LearnMentorsView({
  state,
  onToggleCourse,
  onToggleMentor,
  onToggleMeetup,
  onToggleCollab,
}: {
  state: AdminState;
  onToggleCourse: (id: string) => void;
  onToggleMentor: (id: string) => void;
  onToggleMeetup: (id: string) => void;
  onToggleCollab: (id: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Courses & 21-Day Tracks</div>
          <table>
            <thead><tr><th>Course</th><th>Enrolled</th><th>Status</th></tr></thead>
            <tbody>
              {state.courses.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.title}</strong><div className="kpi-sub">{c.duration}</div></td>
                  <td>{c.enrolled}</td>
                  <td><button className={`btn btn-sm ${c.active ? "btn-green" : ""}`} onClick={() => onToggleCourse(c.id)}>{c.active ? "Active" : "Paused"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title">Mentors & Circles</div>
          <table>
            <thead><tr><th>Mentor / Circle</th><th>Detail</th><th>Status</th></tr></thead>
            <tbody>
              {state.mentors.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong><div className="kpi-sub">{m.expertise}</div></td>
                  <td>{m.slotsBooked} slots booked</td>
                  <td><button className={`btn btn-sm ${m.verified ? "btn-green" : "btn-amber"}`} onClick={() => onToggleMentor(m.id)}>{m.verified ? "Verified" : "Pending"}</button></td>
                </tr>
              ))}
              {state.circles.map((cir) => (
                <tr key={cir.id}>
                  <td><strong>{cir.name}</strong><div className="kpi-sub">Circle · {cir.city}</div></td>
                  <td>{cir.members}/{cir.maxMembers} members</td>
                  <td><span className="badge badge-pink">Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">City Meetups ({state.meetups.length})</div>
          <table>
            <thead><tr><th>Meetup</th><th>City & Date</th><th>Attendees</th><th>Status</th></tr></thead>
            <tbody>
              {state.meetups.map((mt) => (
                <tr key={mt.id}>
                  <td><strong>{mt.title}</strong></td>
                  <td>{mt.city} · {mt.date}</td>
                  <td>{mt.attendees}</td>
                  <td><button className={`btn btn-sm ${mt.active ? "btn-green" : ""}`} onClick={() => onToggleMeetup(mt.id)}>{mt.active ? "Live" : "Paused"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title">Collaboration Board ({state.collaborations.length})</div>
          <table>
            <thead><tr><th>Collaboration</th><th>Author & Kind</th><th>Status</th></tr></thead>
            <tbody>
              {state.collaborations.map((col) => (
                <tr key={col.id}>
                  <td><strong>{col.title}</strong><div className="kpi-sub">{col.community}</div></td>
                  <td>{col.author} · <span className="badge badge-blue">{col.kind}</span></td>
                  <td><button className={`btn btn-sm ${col.active ? "btn-green" : ""}`} onClick={() => onToggleCollab(col.id)}>{col.active ? "Live" : "Hidden"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function NotificationsBannersView({
  state,
  onSendNotification,
  onToggleBanner,
  onAddBanner,
}: {
  state: AdminState;
  onSendNotification: (title: string, audience: string) => void;
  onToggleBanner: (id: string) => void;
  onAddBanner: (title: string, placement: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState("All Verified Users");
  const [bannerTitle, setBannerTitle] = useState("");
  const [placement, setPlacement] = useState("Home Feed");

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSendNotification(title.trim(), audience);
    setTitle("");
  }

  function addBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!bannerTitle.trim()) return;
    onAddBanner(bannerTitle.trim(), placement);
    setBannerTitle("");
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-title">Send Push Notification</div>
        <form onSubmit={send} style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
          <input className="input" placeholder="Notification message…" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="row">
            <select className="select" style={{ flex: 1 }} value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option>All Verified Users</option>
              <option>All Verified Sellers</option>
              <option>Hyderabad Cluster</option>
              <option>Bengaluru Cluster</option>
            </select>
            <button className="btn btn-primary" type="submit">Send Push</button>
          </div>
        </form>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {state.notifications.map((n) => (
            <div key={n.id} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <strong>{n.title}</strong>
              <div className="kpi-sub">{n.audience} · {n.sentAt} · {n.reach} reached</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">In-App Banners</div>
        <form onSubmit={addBanner} className="row" style={{ marginBottom: 12 }}>
          <input className="input" style={{ flex: 1 }} placeholder="New banner headline…" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} />
          <select className="select" style={{ width: 130 }} value={placement} onChange={(e) => setPlacement(e.target.value)}>
            <option>Home Feed</option>
            <option>Bazaar Top</option>
            <option>Events Top</option>
          </select>
          <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
        </form>
        <table>
          <thead><tr><th>Banner</th><th>Placement</th><th>Status</th></tr></thead>
          <tbody>
            {state.banners.map((b) => (
              <tr key={b.id}>
                <td><strong>{b.title}</strong></td>
                <td>{b.placement}</td>
                <td><button className={`btn btn-sm ${b.active ? "btn-green" : ""}`} onClick={() => onToggleBanner(b.id)}>{b.active ? "Live" : "Off"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReportsView({ state }: { state: AdminState }) {
  const reports = [
    { name: "User Report", count: state.users.length, file: "sakhi-users.csv", rows: state.users },
    { name: "Revenue Report", count: state.orders.length, file: "sakhi-revenue.csv", rows: state.orders.map((o) => ({ id: o.id, amount: o.amount, commission: o.commission, status: o.status, createdAt: o.createdAt })) },
    { name: "Order Report", count: state.orders.length, file: "sakhi-orders.csv", rows: state.orders },
    { name: "Engagement Report", count: state.posts.length + state.urgentRequests.length, file: "sakhi-engagement.csv", rows: state.urgentRequests },
    { name: "Verification Report", count: state.users.length, file: "sakhi-verification.csv", rows: state.users.map((u) => ({ id: u.id, name: u.name, community: u.community, idType: u.idType, verification: u.verification, livenessScore: u.livenessScore, faceMatchScore: u.faceMatchScore })) },
    { name: "Payout Report", count: state.payouts.length + state.winners.length, file: "sakhi-payouts.csv", rows: state.payouts },
  ];

  return (
    <div className="card">
      <div className="card-title">Reports & CSV Exports</div>
      <div className="grid-2">
        {reports.map((r) => (
          <div key={r.file} className="toolbar" style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 14 }}>
            <div>
              <strong>{r.name}</strong>
              <div className="kpi-sub">{r.count} records ready</div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => downloadCsv(r.file, r.rows as unknown as Record<string, unknown>[])}>
              Export CSV
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SupportCmsView({
  state,
  onUpdateTicket,
  onUpdateCms,
  onUpdateLang,
  onUpdateSettings,
}: {
  state: AdminState;
  onUpdateTicket: (id: string, status: AdminTicket["status"]) => void;
  onUpdateCms: (slug: string, content: string) => void;
  onUpdateLang: (key: string, lang: "en" | "hi" | "te", val: string) => void;
  onUpdateSettings: (patch: Partial<AdminState["appSettings"]>) => void;
}) {
  const [tab, setTab] = useState<"tickets" | "cms" | "lang" | "settings">("tickets");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "tickets" ? "active" : ""}`} onClick={() => setTab("tickets")}>Support Tickets ({state.tickets.length})</button>
        <button className={`tab ${tab === "cms" ? "active" : ""}`} onClick={() => setTab("cms")}>CMS Static Pages</button>
        <button className={`tab ${tab === "lang" ? "active" : ""}`} onClick={() => setTab("lang")}>Language Content (EN / HI / TE)</button>
        <button className={`tab ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>Settings & DPDP</button>
      </div>

      {tab === "tickets" && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ticket</th><th>User</th><th>Subject</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              {state.tickets.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.id}</strong><div className="kpi-sub">{t.category} · {t.createdAt}</div></td>
                  <td>{t.user}</td>
                  <td>{t.subject}</td>
                  <td><span className={`badge ${t.status === "RESOLVED" ? "badge-green" : t.status === "OPEN" ? "badge-red" : "badge-amber"}`}>{t.status}</span></td>
                  <td>
                    <select className="select" style={{ width: 130 }} value={t.status} onChange={(e) => onUpdateTicket(t.id, e.target.value as AdminTicket["status"])}>
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "cms" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {state.cmsPages.map((p) => (
            <div key={p.slug}>
              <div className="kpi-label" style={{ marginBottom: 4 }}>{p.title} (/{p.slug})</div>
              <textarea className="textarea" rows={3} value={p.content} onChange={(e) => onUpdateCms(p.slug, e.target.value)} />
            </div>
          ))}
        </div>
      )}

      {tab === "lang" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {state.languageStrings.map((ls) => (
            <div key={ls.key} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              <strong><code>{ls.key}</code></strong>
              <input className="input" value={ls.en} onChange={(e) => onUpdateLang(ls.key, "en", e.target.value)} placeholder="English" />
              <input className="input" value={ls.hi} onChange={(e) => onUpdateLang(ls.key, "hi", e.target.value)} placeholder="Hindi" />
              <input className="input" value={ls.te} onChange={(e) => onUpdateLang(ls.key, "te", e.target.value)} placeholder="Telugu" />
            </div>
          ))}
        </div>
      )}

      {tab === "settings" && (
        <div style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div className="kpi-label" style={{ marginBottom: 4 }}>Default App Language</div>
            <select
              className="select"
              value={state.appSettings.defaultLanguage}
              onChange={(e) => onUpdateSettings({ defaultLanguage: e.target.value as "English" | "Hindi" | "Telugu" })}
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Telugu</option>
            </select>
          </div>
          <div>
            <div className="kpi-label" style={{ marginBottom: 4 }}>DPDP Data Retention (Days)</div>
            <input
              type="number"
              className="input"
              value={state.appSettings.dpdpRetentionDays}
              onChange={(e) => onUpdateSettings({ dpdpRetentionDays: Number(e.target.value) || 90 })}
            />
          </div>
          <div>
            <div className="kpi-label" style={{ marginBottom: 4 }}>Referral Reward (Sakhi Coins)</div>
            <input
              type="number"
              className="input"
              value={state.appSettings.referralRewardCoins}
              onChange={(e) => onUpdateSettings({ referralRewardCoins: Number(e.target.value) || 0 })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
