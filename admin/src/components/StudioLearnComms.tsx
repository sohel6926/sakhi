import { useState } from "react";
import { downloadCsv, type AdminPlan, type AdminState, type AdminTicket, type AdminUser } from "../data/store";

export function PlansBillingView({
  plans,
  users,
  onUpdatePlan,
  onUpdateUser,
  onRemoveUser,
}: {
  plans: AdminPlan[];
  users: AdminUser[];
  onUpdatePlan: (tier: AdminPlan["tier"], patch: Partial<AdminPlan>) => void;
  onUpdateUser: (id: string, patch: Partial<AdminUser>) => void;
  onRemoveUser: (id: string) => void;
}) {
  const [planFilter, setPlanFilter] = useState<"ALL" | "FREE" | "PLUS" | "PRO">("ALL");
  const [search, setSearch] = useState("");

  const filteredUsers = users.filter((u) => {
    if (planFilter !== "ALL" && u.plan !== planFilter) return false;
    const q = search.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.phone.includes(q) || u.community.toLowerCase().includes(q);
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card">
        <div className="card-title">Subscription Plans, Pricing & Seller Limits (RevenueCat / Play & App Store)</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tier</th><th>Monthly (₹)</th><th>Yearly (₹)</th><th>Max Listings (0 = ∞)</th><th>Boosts / Mo</th><th>Subscribers</th></tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.tier}>
                  <td><strong>{p.name}</strong> <span className="badge badge-pink">{p.tier}</span></td>
                  <td><input type="number" className="input" style={{ width: 90 }} value={p.priceMonthly} onChange={(e) => onUpdatePlan(p.tier, { priceMonthly: Number(e.target.value) || 0 })} /></td>
                  <td><input type="number" className="input" style={{ width: 95 }} value={p.priceYearly} onChange={(e) => onUpdatePlan(p.tier, { priceYearly: Number(e.target.value) || 0 })} /></td>
                  <td>
                    <input
                      type="number"
                      className="input"
                      style={{ width: 95 }}
                      value={p.activeListingsLimit ?? 0}
                      onChange={(e) => {
                        const v = Number(e.target.value) || 0;
                        onUpdatePlan(p.tier, { activeListingsLimit: v === 0 ? null : v });
                      }}
                    />
                  </td>
                  <td><input type="number" className="input" style={{ width: 75 }} value={p.boostsPerMonth} onChange={(e) => onUpdatePlan(p.tier, { boostsPerMonth: Number(e.target.value) || 0 })} /></td>
                  <td><strong>{p.subscribers}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="toolbar" style={{ marginBottom: 14 }}>
          <div className="tabs" style={{ borderBottom: "none", paddingBottom: 0 }}>
            <button className={`tab ${planFilter === "ALL" ? "active" : ""}`} onClick={() => setPlanFilter("ALL")}>
              All Users ({users.length})
            </button>
            <button className={`tab ${planFilter === "FREE" ? "active" : ""}`} onClick={() => setPlanFilter("FREE")}>
              🌸 Free ({users.filter((u) => u.plan === "FREE").length})
            </button>
            <button className={`tab ${planFilter === "PLUS" ? "active" : ""}`} onClick={() => setPlanFilter("PLUS")}>
              ✨ Sakhi Plus ({users.filter((u) => u.plan === "PLUS").length})
            </button>
            <button className={`tab ${planFilter === "PRO" ? "active" : ""}`} onClick={() => setPlanFilter("PRO")}>
              💎 Sakhi Pro ({users.filter((u) => u.plan === "PRO").length})
            </button>
          </div>
          <input
            className="input"
            style={{ maxWidth: 240 }}
            placeholder="Filter by name, phone, society…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>User</th><th>Community</th><th>Verification</th><th>Current Plan</th><th>Change Plan</th><th>Remove</th></tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong><div className="kpi-sub">+91 {u.phone}</div></td>
                  <td>{u.community}<div className="kpi-sub">{u.tower}, {u.flat}</div></td>
                  <td><span className={`badge ${u.verification === "VERIFIED" ? "badge-green" : "badge-amber"}`}>{u.verification}</span></td>
                  <td><span className="badge badge-pink">{u.plan}</span></td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 120 }}
                      value={u.plan}
                      onChange={(e) => onUpdateUser(u.id, { plan: e.target.value as AdminUser["plan"] })}
                    >
                      <option value="FREE">Sakhi Free</option>
                      <option value="PLUS">Sakhi Plus</option>
                      <option value="PRO">Sakhi Pro</option>
                    </select>
                  </td>
                  <td><button className="btn btn-sm btn-red" onClick={() => onRemoveUser(u.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
  onAddCourse,
  onToggleCourse,
  onRemoveCourse,
  onAddMentor,
  onToggleMentor,
  onRemoveMentor,
  onAddMeetup,
  onToggleMeetup,
  onRemoveMeetup,
  onToggleCollab,
  onRemoveCollab,
}: {
  state: AdminState;
  onAddCourse: (title: string, duration: string) => void;
  onToggleCourse: (id: string) => void;
  onRemoveCourse: (id: string) => void;
  onAddMentor: (name: string, expertise: string) => void;
  onToggleMentor: (id: string) => void;
  onRemoveMentor: (id: string) => void;
  onAddMeetup: (title: string, city: string) => void;
  onToggleMeetup: (id: string) => void;
  onRemoveMeetup: (id: string) => void;
  onToggleCollab: (id: string) => void;
  onRemoveCollab: (id: string) => void;
}) {
  const [course, setCourse] = useState({ title: "", duration: "14 days" });
  const [mentor, setMentor] = useState({ name: "", expertise: "" });
  const [meetup, setMeetup] = useState({ title: "", city: "Hyderabad" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Courses & 21-Day Tracks</div>
          <form className="row" style={{ marginBottom: 10 }} onSubmit={(e) => { e.preventDefault(); if (course.title.trim()) { onAddCourse(course.title.trim(), course.duration); setCourse({ title: "", duration: "14 days" }); } }}>
            <input className="input" style={{ flex: 1 }} placeholder="Course title…" value={course.title} onChange={(e) => setCourse({ ...course, title: e.target.value })} />
            <input className="input" style={{ width: 95 }} placeholder="Duration" value={course.duration} onChange={(e) => setCourse({ ...course, duration: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </form>
          <table>
            <thead><tr><th>Course</th><th>Enrolled</th><th>Actions</th></tr></thead>
            <tbody>
              {state.courses.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.title}</strong><div className="kpi-sub">{c.duration}</div></td>
                  <td>{c.enrolled}</td>
                  <td>
                    <div className="row">
                      <button className={`btn btn-sm ${c.active ? "btn-green" : ""}`} onClick={() => onToggleCourse(c.id)}>{c.active ? "Active" : "Paused"}</button>
                      <button className="btn btn-sm btn-red" onClick={() => onRemoveCourse(c.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title">Mentors & Circles</div>
          <form className="row" style={{ marginBottom: 10 }} onSubmit={(e) => { e.preventDefault(); if (mentor.name.trim()) { onAddMentor(mentor.name.trim(), mentor.expertise.trim() || "Business Growth"); setMentor({ name: "", expertise: "" }); } }}>
            <input className="input" style={{ flex: 1 }} placeholder="Mentor name…" value={mentor.name} onChange={(e) => setMentor({ ...mentor, name: e.target.value })} />
            <input className="input" style={{ flex: 1 }} placeholder="Expertise…" value={mentor.expertise} onChange={(e) => setMentor({ ...mentor, expertise: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </form>
          <table>
            <thead><tr><th>Mentor / Circle</th><th>Detail</th><th>Actions</th></tr></thead>
            <tbody>
              {state.mentors.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong><div className="kpi-sub">{m.expertise}</div></td>
                  <td>{m.slotsBooked} slots</td>
                  <td>
                    <div className="row">
                      <button className={`btn btn-sm ${m.verified ? "btn-green" : "btn-amber"}`} onClick={() => onToggleMentor(m.id)}>{m.verified ? "Verified" : "Pending"}</button>
                      <button className="btn btn-sm btn-red" onClick={() => onRemoveMentor(m.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
              {state.circles.map((cir) => (
                <tr key={cir.id}>
                  <td><strong>{cir.name}</strong><div className="kpi-sub">Circle · {cir.city}</div></td>
                  <td>{cir.members}/{cir.maxMembers}</td>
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
          <form className="row" style={{ marginBottom: 10 }} onSubmit={(e) => { e.preventDefault(); if (meetup.title.trim()) { onAddMeetup(meetup.title.trim(), meetup.city); setMeetup({ title: "", city: "Hyderabad" }); } }}>
            <input className="input" style={{ flex: 1 }} placeholder="Meetup title…" value={meetup.title} onChange={(e) => setMeetup({ ...meetup, title: e.target.value })} />
            <input className="input" style={{ width: 110 }} placeholder="City" value={meetup.city} onChange={(e) => setMeetup({ ...meetup, city: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </form>
          <table>
            <thead><tr><th>Meetup</th><th>City & Date</th><th>Attendees</th><th>Actions</th></tr></thead>
            <tbody>
              {state.meetups.map((mt) => (
                <tr key={mt.id}>
                  <td><strong>{mt.title}</strong></td>
                  <td>{mt.city} · {mt.date}</td>
                  <td>{mt.attendees}</td>
                  <td>
                    <div className="row">
                      <button className={`btn btn-sm ${mt.active ? "btn-green" : ""}`} onClick={() => onToggleMeetup(mt.id)}>{mt.active ? "Live" : "Paused"}</button>
                      <button className="btn btn-sm btn-red" onClick={() => onRemoveMeetup(mt.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title">Collaboration Board ({state.collaborations.length})</div>
          <table>
            <thead><tr><th>Collaboration</th><th>Author & Kind</th><th>Actions</th></tr></thead>
            <tbody>
              {state.collaborations.map((col) => (
                <tr key={col.id}>
                  <td><strong>{col.title}</strong><div className="kpi-sub">{col.community}</div></td>
                  <td>{col.author} · <span className="badge badge-blue">{col.kind}</span></td>
                  <td>
                    <div className="row">
                      <button className={`btn btn-sm ${col.active ? "btn-green" : ""}`} onClick={() => onToggleCollab(col.id)}>{col.active ? "Live" : "Hidden"}</button>
                      <button className="btn btn-sm btn-red" onClick={() => onRemoveCollab(col.id)}>Remove</button>
                    </div>
                  </td>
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
  onRemoveNotification,
  onToggleBanner,
  onAddBanner,
  onRemoveBanner,
}: {
  state: AdminState;
  onSendNotification: (title: string, audience: string) => void;
  onRemoveNotification: (id: string) => void;
  onToggleBanner: (id: string) => void;
  onAddBanner: (title: string, placement: string) => void;
  onRemoveBanner: (id: string) => void;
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
            <div key={n.id} className="toolbar" style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <div>
                <strong>{n.title}</strong>
                <div className="kpi-sub">{n.audience} · {n.sentAt} · {n.reach} reached</div>
              </div>
              <button className="btn btn-sm btn-red" onClick={() => onRemoveNotification(n.id)}>Remove</button>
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
          <thead><tr><th>Banner</th><th>Placement</th><th>Actions</th></tr></thead>
          <tbody>
            {state.banners.map((b) => (
              <tr key={b.id}>
                <td><strong>{b.title}</strong></td>
                <td>{b.placement}</td>
                <td>
                  <div className="row">
                    <button className={`btn btn-sm ${b.active ? "btn-green" : ""}`} onClick={() => onToggleBanner(b.id)}>{b.active ? "Live" : "Off"}</button>
                    <button className="btn btn-sm btn-red" onClick={() => onRemoveBanner(b.id)}>Remove</button>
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
  onAddCms,
  onUpdateCms,
  onRemoveCms,
  onAddLang,
  onUpdateLang,
  onRemoveLang,
  onUpdateSettings,
}: {
  state: AdminState;
  onUpdateTicket: (id: string, status: AdminTicket["status"]) => void;
  onAddCms: (slug: string, title: string) => void;
  onUpdateCms: (slug: string, content: string) => void;
  onRemoveCms: (slug: string) => void;
  onAddLang: (key: string) => void;
  onUpdateLang: (key: string, lang: "en" | "hi" | "te", val: string) => void;
  onRemoveLang: (key: string) => void;
  onUpdateSettings: (patch: Partial<AdminState["appSettings"]>) => void;
}) {
  const [tab, setTab] = useState<"tickets" | "cms" | "lang" | "settings">("tickets");
  const [newPage, setNewPage] = useState({ slug: "", title: "" });
  const [newLangKey, setNewLangKey] = useState("");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "tickets" ? "active" : ""}`} onClick={() => setTab("tickets")}>Support Tickets ({state.tickets.length})</button>
        <button className={`tab ${tab === "cms" ? "active" : ""}`} onClick={() => setTab("cms")}>CMS Static Pages ({state.cmsPages.length})</button>
        <button className={`tab ${tab === "lang" ? "active" : ""}`} onClick={() => setTab("lang")}>Language Content ({state.languageStrings.length})</button>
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
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (newPage.slug.trim() && newPage.title.trim()) { onAddCms(newPage.slug.trim().toLowerCase(), newPage.title.trim()); setNewPage({ slug: "", title: "" }); } }}>
            <input className="input" style={{ width: 140 }} placeholder="slug (e.g. faq)" value={newPage.slug} onChange={(e) => setNewPage({ ...newPage, slug: e.target.value })} />
            <input className="input" style={{ flex: 1 }} placeholder="Page title…" value={newPage.title} onChange={(e) => setNewPage({ ...newPage, title: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Page</button>
          </form>
          {state.cmsPages.map((p) => (
            <div key={p.slug}>
              <div className="toolbar" style={{ marginBottom: 4 }}>
                <span className="kpi-label">{p.title} (/{p.slug})</span>
                <button className="btn btn-sm btn-red" onClick={() => onRemoveCms(p.slug)}>Remove</button>
              </div>
              <textarea className="textarea" rows={3} value={p.content} onChange={(e) => onUpdateCms(p.slug, e.target.value)} />
            </div>
          ))}
        </div>
      )}

      {tab === "lang" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (newLangKey.trim()) { onAddLang(newLangKey.trim()); setNewLangKey(""); } }}>
            <input className="input" style={{ maxWidth: 260 }} placeholder="New translation key…" value={newLangKey} onChange={(e) => setNewLangKey(e.target.value)} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Key</button>
          </form>
          {state.languageStrings.map((ls) => (
            <div key={ls.key} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="toolbar">
                <strong><code>{ls.key}</code></strong>
                <button className="btn btn-sm btn-red" onClick={() => onRemoveLang(ls.key)}>Remove</button>
              </div>
              <input className="input" value={ls.en} onChange={(e) => onUpdateLang(ls.key, "en", e.target.value)} placeholder="English" />
              <input className="input" value={ls.hi} onChange={(e) => onUpdateLang(ls.key, "hi", e.target.value)} placeholder="Hindi" />
              <input className="input" value={ls.te} onChange={(e) => onUpdateLang(ls.key, "te", e.target.value)} placeholder="Telugu" />
            </div>
          ))}
        </div>
      )}

      {tab === "settings" && (
        <div style={{ maxWidth: 520, display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="kpi-label" style={{ marginBottom: 4 }}>Default App Language</div>
            <select
              className="select"
              value={state.appSettings.defaultLanguage}
              onChange={(e) => onUpdateSettings({ defaultLanguage: e.target.value as AdminState["appSettings"]["defaultLanguage"] })}
            >
              <option value="English">English</option>
              <option value="हिंदी">हिंदी</option>
              <option value="తెలుగు">తెలుగు</option>
              <option value="ಕನ್ನಡ">ಕನ್ನಡ</option>
              <option value="தமிழ்">தமிழ்</option>
            </select>
          </div>
          <div>
            <div className="kpi-label" style={{ marginBottom: 4 }}>Default Nearby Societies Radius (km)</div>
            <select
              className="select"
              value={state.appSettings.nearbyRadiusKm}
              onChange={(e) => onUpdateSettings({ nearbyRadiusKm: Number(e.target.value) as 1 | 3 | 5 | 10 })}
            >
              <option value={1}>1 km</option>
              <option value={3}>3 km</option>
              <option value={5}>5 km (Default)</option>
              <option value={10}>10 km</option>
            </select>
          </div>
          <div style={{ padding: 12, borderRadius: 10, border: "1px solid var(--line)", background: "var(--bg)", display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="kpi-label">Nearby Societies Privacy Defaults (New Users)</div>
            <label className="row" style={{ justifyContent: "space-between", cursor: "pointer" }}>
              <span>Show nearby open events</span>
              <input
                type="checkbox"
                checked={state.appSettings.nearbyEventsDefault}
                onChange={(e) => onUpdateSettings({ nearbyEventsDefault: e.target.checked })}
              />
            </label>
            <label className="row" style={{ justifyContent: "space-between", cursor: "pointer" }}>
              <span>Show Bazaar shops within 5 km</span>
              <input
                type="checkbox"
                checked={state.appSettings.nearbyShopDefault}
                onChange={(e) => onUpdateSettings({ nearbyShopDefault: e.target.checked })}
              />
            </label>
            <label className="row" style={{ justifyContent: "space-between", cursor: "pointer" }}>
              <span>Let nearby women see profile (OFF by default)</span>
              <input
                type="checkbox"
                checked={state.appSettings.nearbyProfileDefault}
                onChange={(e) => onUpdateSettings({ nearbyProfileDefault: e.target.checked })}
              />
            </label>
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
