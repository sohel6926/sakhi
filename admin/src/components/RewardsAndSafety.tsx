import { useState } from "react";
import type { AdminPost, AdminSos, AdminState, AdminWinner } from "../data/store";

export function ScoreRewardsView({
  state,
  onUpdateWinner,
  onUpdateRule,
  onToggleOffer,
}: {
  state: AdminState;
  onUpdateWinner: (id: string, patch: Partial<AdminWinner>) => void;
  onUpdateRule: (action: string, points: number) => void;
  onToggleOffer: (id: string) => void;
}) {
  const [tab, setTab] = useState<"winners" | "rules" | "offers">("winners");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "winners" ? "active" : ""}`} onClick={() => setTab("winners")}>Weekly Winners & Payouts</button>
        <button className={`tab ${tab === "rules" ? "active" : ""}`} onClick={() => setTab("rules")}>Sakhi Score Point Rules</button>
        <button className={`tab ${tab === "offers" ? "active" : ""}`} onClick={() => setTab("offers")}>Sakhi Coins & Partner Offers</button>
      </div>

      {tab === "winners" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Award</th><th>Winner</th><th>Points</th><th>Prize & UPI</th><th>Human Review</th><th>Payout</th></tr>
            </thead>
            <tbody>
              {state.winners.map((w) => (
                <tr key={w.id}>
                  <td><strong>{w.award}</strong></td>
                  <td>{w.user}<div className="kpi-sub">{w.city}</div></td>
                  <td>{w.points} pts</td>
                  <td><strong>₹{w.prize.toLocaleString("en-IN")}</strong><div className="kpi-sub"><code>{w.upi}</code></div></td>
                  <td>
                    <button
                      className={`btn btn-sm ${w.humanReviewed ? "btn-green" : "btn-amber"}`}
                      onClick={() => onUpdateWinner(w.id, { humanReviewed: !w.humanReviewed })}
                    >
                      {w.humanReviewed ? "Reviewed ✓" : "Mark Reviewed"}
                    </button>
                  </td>
                  <td>
                    {w.payoutStatus === "PENDING" ? (
                      <button
                        className="btn btn-sm btn-primary"
                        disabled={!w.humanReviewed}
                        onClick={() => onUpdateWinner(w.id, { payoutStatus: "PAID" })}
                      >
                        Pay Prize
                      </button>
                    ) : (
                      <span className="badge badge-green">PAID</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "rules" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Action</th><th>Rule Description</th><th>Points</th></tr>
            </thead>
            <tbody>
              {state.scoreRules.map((r) => (
                <tr key={r.action}>
                  <td><code>{r.action}</code></td>
                  <td>{r.label}</td>
                  <td>
                    <input
                      type="number"
                      className="input"
                      style={{ width: 90 }}
                      value={r.points}
                      onChange={(e) => onUpdateRule(r.action, Number(e.target.value) || 0)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "offers" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Partner Brand</th><th>Offer Title</th><th>Coins Required</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {state.partnerOffers.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.brand}</strong></td>
                  <td>{o.title}</td>
                  <td>{o.coinsCost} coins</td>
                  <td><span className={`badge ${o.active ? "badge-green" : "badge-gray"}`}>{o.active ? "ACTIVE" : "PAUSED"}</span></td>
                  <td><button className="btn btn-sm" onClick={() => onToggleOffer(o.id)}>{o.active ? "Pause" : "Activate"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ContentSafetyView({
  posts,
  sosAlerts,
  onUpdatePost,
  onUpdateSos,
}: {
  posts: AdminPost[];
  sosAlerts: AdminSos[];
  onUpdatePost: (id: string, patch: Partial<AdminPost>) => void;
  onUpdateSos: (id: string, patch: Partial<AdminSos>) => void;
}) {
  const [tab, setTab] = useState<"posts" | "sos">("posts");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "posts" ? "active" : ""}`} onClick={() => setTab("posts")}>Posts & Moderation ({posts.length})</button>
        <button className={`tab ${tab === "sos" ? "active" : ""}`} onClick={() => setTab("sos")}>SOS Alerts Log ({sosAlerts.length})</button>
      </div>

      {tab === "posts" ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Author & Community</th><th>Content</th><th>Reports</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.author}</strong><div className="kpi-sub">{p.community} · {p.createdAt}</div></td>
                  <td style={{ maxWidth: 380 }}>{p.text}</td>
                  <td>{p.reports > 0 ? <span className="badge badge-red">{p.reports} reports</span> : <span className="kpi-sub">0</span>}</td>
                  <td><span className={`badge ${p.status === "LIVE" ? "badge-green" : "badge-red"}`}>{p.status}</span></td>
                  <td>
                    <button
                      className={`btn btn-sm ${p.status === "LIVE" ? "btn-red" : "btn-green"}`}
                      onClick={() => onUpdatePost(p.id, { status: p.status === "LIVE" ? "REMOVED" : "LIVE" })}
                    >
                      {p.status === "LIVE" ? "Remove Post" : "Restore"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>User</th><th>Community</th><th>Category</th><th>Guard Notified</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {sosAlerts.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.user}</strong><div className="kpi-sub">{s.timestamp}</div></td>
                  <td>{s.community}</td>
                  <td><span className="badge badge-pink">{s.category}</span></td>
                  <td>{s.guardNotified ? "Yes ✓" : "No"}</td>
                  <td><span className={`badge ${s.status === "RESOLVED" ? "badge-green" : "badge-red"}`}>{s.status}</span></td>
                  <td>
                    {s.status === "ACTIVE" ? (
                      <button className="btn btn-sm btn-green" onClick={() => onUpdateSos(s.id, { status: "RESOLVED" })}>Resolve SOS</button>
                    ) : (
                      <span className="kpi-sub">Closed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
