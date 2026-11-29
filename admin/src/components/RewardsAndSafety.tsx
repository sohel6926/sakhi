import { useState } from "react";
import type { AdminComment, AdminPost, AdminReportBlock, AdminSos, AdminState, AdminWinner } from "../data/store";

export function ScoreRewardsView({
  state,
  onUpdateWinner,
  onAddRule,
  onUpdateRule,
  onRemoveRule,
  onAddOffer,
  onToggleOffer,
  onRemoveOffer,
  onUpdateReferralCoins,
}: {
  state: AdminState;
  onUpdateWinner: (id: string, patch: Partial<AdminWinner>) => void;
  onAddRule: (action: string, label: string, points: number) => void;
  onUpdateRule: (action: string, points: number) => void;
  onRemoveRule: (action: string) => void;
  onAddOffer: (brand: string, title: string, coinsCost: number) => void;
  onToggleOffer: (id: string) => void;
  onRemoveOffer: (id: string) => void;
  onUpdateReferralCoins: (coins: number) => void;
}) {
  const [tab, setTab] = useState<"winners" | "leaderboard" | "rules" | "offers">("winners");
  const [scope, setScope] = useState<"Society" | "City" | "All India">("City");
  const [newRule, setNewRule] = useState({ action: "", label: "", points: "5" });
  const [newOffer, setNewOffer] = useState({ brand: "", title: "", coins: "100" });

  const sortedBoard = [...state.users].sort((a, b) => b.score - a.score);

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "winners" ? "active" : ""}`} onClick={() => setTab("winners")}>Weekly Winners & Payouts</button>
        <button className={`tab ${tab === "leaderboard" ? "active" : ""}`} onClick={() => setTab("leaderboard")}>Leaderboard ({scope})</button>
        <button className={`tab ${tab === "rules" ? "active" : ""}`} onClick={() => setTab("rules")}>Point Rules & Referrals</button>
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

      {tab === "leaderboard" && (
        <div>
          <div className="row" style={{ marginBottom: 12 }}>
            {(["Society", "City", "All India"] as const).map((sc) => (
              <button key={sc} className={`btn btn-sm ${scope === sc ? "btn-primary" : ""}`} onClick={() => setScope(sc)}>{sc}</button>
            ))}
            <span className="kpi-sub">8-week prize cooldown enforced automatically</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Rank</th><th>Sakhi</th><th>Community</th><th>90-Day Score</th><th>Plan</th></tr></thead>
              <tbody>
                {sortedBoard.map((u, i) => (
                  <tr key={u.id}>
                    <td><strong>#{i + 1}</strong></td>
                    <td>{u.name}</td>
                    <td>{u.community}</td>
                    <td><strong>{u.score} pts</strong></td>
                    <td><span className="badge badge-pink">{u.plan}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "rules" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ maxWidth: 360 }}>
            <div className="kpi-label" style={{ marginBottom: 4 }}>Verified Neighbour Referral Reward (Sakhi Coins)</div>
            <input
              type="number"
              className="input"
              value={state.appSettings.referralRewardCoins}
              onChange={(e) => onUpdateReferralCoins(Number(e.target.value) || 0)}
            />
          </div>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newRule.action.trim() || !newRule.label.trim()) return;
              onAddRule(newRule.action.trim().toUpperCase().replace(/\s+/g, "_"), newRule.label.trim(), Number(newRule.points) || 0);
              setNewRule({ action: "", label: "", points: "5" });
            }}
          >
            <input className="input" style={{ flex: 1 }} placeholder="ACTION_KEY" value={newRule.action} onChange={(e) => setNewRule({ ...newRule, action: e.target.value })} />
            <input className="input" style={{ flex: 2 }} placeholder="Rule description…" value={newRule.label} onChange={(e) => setNewRule({ ...newRule, label: e.target.value })} />
            <input className="input" style={{ width: 85 }} type="number" value={newRule.points} onChange={(e) => setNewRule({ ...newRule, points: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Rule</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Action</th><th>Rule Description</th><th>Points</th><th>Remove</th></tr>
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
                    <td><button className="btn btn-sm btn-red" onClick={() => onRemoveRule(r.action)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "offers" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newOffer.brand.trim() || !newOffer.title.trim()) return;
              onAddOffer(newOffer.brand.trim(), newOffer.title.trim(), Number(newOffer.coins) || 100);
              setNewOffer({ brand: "", title: "", coins: "100" });
            }}
          >
            <input className="input" style={{ flex: 1 }} placeholder="Partner brand…" value={newOffer.brand} onChange={(e) => setNewOffer({ ...newOffer, brand: e.target.value })} />
            <input className="input" style={{ flex: 2 }} placeholder="Offer title…" value={newOffer.title} onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })} />
            <input className="input" style={{ width: 95 }} type="number" placeholder="Coins" value={newOffer.coins} onChange={(e) => setNewOffer({ ...newOffer, coins: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Offer</button>
          </form>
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
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" onClick={() => onToggleOffer(o.id)}>{o.active ? "Pause" : "Activate"}</button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveOffer(o.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export function ContentSafetyView({
  posts,
  comments,
  reportsBlocks,
  sosAlerts,
  onUpdatePost,
  onUpdateComment,
  onUpdateReportBlock,
  onUpdateSos,
}: {
  posts: AdminPost[];
  comments: AdminComment[];
  reportsBlocks: AdminReportBlock[];
  sosAlerts: AdminSos[];
  onUpdatePost: (id: string, patch: Partial<AdminPost>) => void;
  onUpdateComment: (id: string, patch: Partial<AdminComment>) => void;
  onUpdateReportBlock: (id: string, patch: Partial<AdminReportBlock>) => void;
  onUpdateSos: (id: string, patch: Partial<AdminSos>) => void;
}) {
  const [tab, setTab] = useState<"posts" | "comments" | "reports" | "sos">("posts");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "posts" ? "active" : ""}`} onClick={() => setTab("posts")}>Posts ({posts.length})</button>
        <button className={`tab ${tab === "comments" ? "active" : ""}`} onClick={() => setTab("comments")}>Comments ({comments.length})</button>
        <button className={`tab ${tab === "reports" ? "active" : ""}`} onClick={() => setTab("reports")}>Reports & Blocks ({reportsBlocks.length})</button>
        <button className={`tab ${tab === "sos" ? "active" : ""}`} onClick={() => setTab("sos")}>SOS Alerts Log ({sosAlerts.length})</button>
      </div>

      {tab === "posts" && (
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
      )}

      {tab === "comments" && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Author</th><th>Comment & Post</th><th>Reports</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {comments.map((cm) => (
                <tr key={cm.id}>
                  <td><strong>{cm.author}</strong></td>
                  <td>{cm.text}<div className="kpi-sub">On: {cm.postTitle}</div></td>
                  <td>{cm.reports > 0 ? <span className="badge badge-red">{cm.reports}</span> : "0"}</td>
                  <td><span className={`badge ${cm.status === "LIVE" ? "badge-green" : "badge-red"}`}>{cm.status}</span></td>
                  <td><button className={`btn btn-sm ${cm.status === "LIVE" ? "btn-red" : "btn-green"}`} onClick={() => onUpdateComment(cm.id, { status: cm.status === "LIVE" ? "REMOVED" : "LIVE" })}>{cm.status === "LIVE" ? "Remove" : "Restore"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "reports" && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Type</th><th>Reporter → Target</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {reportsBlocks.map((rb) => (
                <tr key={rb.id}>
                  <td><span className={`badge ${rb.type === "REPORT" ? "badge-red" : "badge-amber"}`}>{rb.type}</span></td>
                  <td>{rb.reporter} → <strong>{rb.target}</strong></td>
                  <td>{rb.reason}</td>
                  <td><span className={`badge ${rb.status === "RESOLVED" ? "badge-green" : "badge-amber"}`}>{rb.status}</span></td>
                  <td>
                    {rb.status === "OPEN" ? (
                      <button className="btn btn-sm btn-green" onClick={() => onUpdateReportBlock(rb.id, { status: "RESOLVED" })}>Resolve</button>
                    ) : <span className="kpi-sub">Closed</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "sos" && (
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
