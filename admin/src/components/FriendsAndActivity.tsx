import { useState } from "react";
import type { AdminFriendship, AdminPlusAction, AdminState, AdminUserActivity } from "../data/store";

export function FriendsAndActivityView({
  state,
  onAddFriendship,
  onUpdateFriendship,
  onRemoveFriendship,
  onAddActivity,
  onUpdateActivity,
  onRemoveActivity,
  onAddPlusAction,
  onUpdatePlusAction,
  onRemovePlusAction,
  onAddInviteableSociety,
  onUpdateInviteableSociety,
  onRemoveInviteableSociety,
}: {
  state: AdminState;
  onAddFriendship: (f: AdminFriendship) => void;
  onUpdateFriendship: (id: string, patch: Partial<AdminFriendship>) => void;
  onRemoveFriendship: (id: string) => void;
  onAddActivity: (a: AdminUserActivity) => void;
  onUpdateActivity: (id: string, patch: Partial<AdminUserActivity>) => void;
  onRemoveActivity: (id: string) => void;
  onAddPlusAction: (p: AdminPlusAction) => void;
  onUpdatePlusAction: (id: string, patch: Partial<AdminPlusAction>) => void;
  onRemovePlusAction: (id: string) => void;
  onAddInviteableSociety: (s: { id: string; name: string; area: string; distanceKm: number; invitesSent: number }) => void;
  onUpdateInviteableSociety: (id: string, patch: Partial<{ name: string; area: string; distanceKm: number; invitesSent: number }>) => void;
  onRemoveInviteableSociety: (id: string) => void;
}) {
  const [tab, setTab] = useState<"friends" | "activity" | "plus" | "inviteable">("friends");
  const [newFriend, setNewFriend] = useState({ fromUser: "", toUser: "", community: "My Home Bhooja", status: "FRIEND" as "FRIEND" | "PENDING" });
  const [editingFriend, setEditingFriend] = useState<AdminFriendship | null>(null);
  const [newAct, setNewAct] = useState({ user: "Priya Sharma", category: "CONTACT" as AdminUserActivity["category"], title: "", detail: "" });
  const [editingAct, setEditingAct] = useState<AdminUserActivity | null>(null);
  const [newPlus, setNewPlus] = useState({ emoji: "✨", title: "", subtitle: "", route: "/new-post", urgent: false });
  const [editingPlus, setEditingPlus] = useState<AdminPlusAction | null>(null);
  const [newSoc, setNewSoc] = useState({ name: "", area: "", distanceKm: "2.5" });

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "friends" ? "active" : ""}`} onClick={() => setTab("friends")}>
          Friends Circle & Requests ({state.friendships.length})
        </button>
        <button className={`tab ${tab === "activity" ? "active" : ""}`} onClick={() => setTab("activity")}>
          User Activity & Contacts ({state.userActivities.length})
        </button>
        <button className={`tab ${tab === "plus" ? "active" : ""}`} onClick={() => setTab("plus")}>
          + Button Quick Actions ({state.plusActions.length})
        </button>
        <button className={`tab ${tab === "inviteable" ? "active" : ""}`} onClick={() => setTab("inviteable")}>
          Nearby Invite Societies ({state.inviteableSocieties.length})
        </button>
      </div>

      {tab === "friends" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newFriend.fromUser.trim() || !newFriend.toUser.trim()) return;
              onAddFriendship({
                id: `fr_${Date.now()}`,
                fromUser: newFriend.fromUser.trim(),
                toUser: newFriend.toUser.trim(),
                community: newFriend.community.trim() || "My Home Bhooja",
                status: newFriend.status,
                createdAt: new Date().toISOString().slice(0, 10),
              });
              setNewFriend({ fromUser: "", toUser: "", community: "My Home Bhooja", status: "FRIEND" });
            }}
          >
            <input className="input" style={{ flex: 1, minWidth: 130 }} placeholder="From user…" value={newFriend.fromUser} onChange={(e) => setNewFriend({ ...newFriend, fromUser: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 130 }} placeholder="To user…" value={newFriend.toUser} onChange={(e) => setNewFriend({ ...newFriend, toUser: e.target.value })} />
            <select className="select" style={{ width: 120 }} value={newFriend.status} onChange={(e) => setNewFriend({ ...newFriend, status: e.target.value as "FRIEND" | "PENDING" })}>
              <option value="FRIEND">FRIEND</option>
              <option value="PENDING">PENDING</option>
            </select>
            <button className="btn btn-primary btn-sm" type="submit">+ Add Connection</button>
          </form>

          {editingFriend ? (
            <div className="row" style={{ marginBottom: 12, padding: 10, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
              <input className="input" style={{ flex: 1 }} value={editingFriend.fromUser} onChange={(e) => setEditingFriend({ ...editingFriend, fromUser: e.target.value })} />
              <input className="input" style={{ flex: 1 }} value={editingFriend.toUser} onChange={(e) => setEditingFriend({ ...editingFriend, toUser: e.target.value })} />
              <select className="select" style={{ width: 115 }} value={editingFriend.status} onChange={(e) => setEditingFriend({ ...editingFriend, status: e.target.value as "FRIEND" | "PENDING" })}>
                <option value="FRIEND">FRIEND</option>
                <option value="PENDING">PENDING</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={() => { onUpdateFriendship(editingFriend.id, editingFriend); setEditingFriend(null); }}>Save</button>
              <button className="btn btn-sm" onClick={() => setEditingFriend(null)}>Cancel</button>
            </div>
          ) : null}

          <div className="table-wrap">
            <table>
              <thead><tr><th>From</th><th>To</th><th>Community</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {state.friendships.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.fromUser}</strong></td>
                    <td><strong>{f.toUser}</strong></td>
                    <td>{f.community}</td>
                    <td><span className={`badge ${f.status === "FRIEND" ? "badge-green" : "badge-amber"}`}>{f.status}</span></td>
                    <td>{f.createdAt}</td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" onClick={() => setEditingFriend(f)}>Edit</button>
                        {f.status === "PENDING" ? (
                          <button className="btn btn-sm btn-green" onClick={() => onUpdateFriendship(f.id, { status: "FRIEND" })}>Accept</button>
                        ) : null}
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveFriendship(f.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "activity" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAct.title.trim()) return;
              onAddActivity({
                id: `ua_${Date.now()}`,
                user: newAct.user.trim() || "Priya Sharma",
                category: newAct.category,
                title: newAct.title.trim(),
                detail: newAct.detail.trim() || "Logged by admin",
                createdAt: "Just now",
              });
              setNewAct({ user: "Priya Sharma", category: "CONTACT", title: "", detail: "" });
            }}
          >
            <input className="input" style={{ width: 140 }} placeholder="User" value={newAct.user} onChange={(e) => setNewAct({ ...newAct, user: e.target.value })} />
            <select className="select" style={{ width: 120 }} value={newAct.category} onChange={(e) => setNewAct({ ...newAct, category: e.target.value as AdminUserActivity["category"] })}>
              <option value="EVENT">EVENT</option>
              <option value="OUTING">OUTING</option>
              <option value="CONTACT">CONTACT</option>
              <option value="FRIEND">FRIEND</option>
              <option value="ORDER">ORDER</option>
              <option value="SERVICE">SERVICE</option>
            </select>
            <input className="input" style={{ flex: 1, minWidth: 150 }} placeholder="Activity title…" value={newAct.title} onChange={(e) => setNewAct({ ...newAct, title: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 140 }} placeholder="Detail…" value={newAct.detail} onChange={(e) => setNewAct({ ...newAct, detail: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Activity</button>
          </form>

          {editingAct ? (
            <div className="row" style={{ marginBottom: 12, padding: 10, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
              <input className="input" style={{ width: 140 }} value={editingAct.user} onChange={(e) => setEditingAct({ ...editingAct, user: e.target.value })} />
              <input className="input" style={{ flex: 1 }} value={editingAct.title} onChange={(e) => setEditingAct({ ...editingAct, title: e.target.value })} />
              <input className="input" style={{ flex: 1 }} value={editingAct.detail} onChange={(e) => setEditingAct({ ...editingAct, detail: e.target.value })} />
              <button className="btn btn-primary btn-sm" onClick={() => { onUpdateActivity(editingAct.id, editingAct); setEditingAct(null); }}>Save</button>
              <button className="btn btn-sm" onClick={() => setEditingAct(null)}>Cancel</button>
            </div>
          ) : null}

          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Type</th><th>Activity</th><th>Detail</th><th>When</th><th>Actions</th></tr></thead>
              <tbody>
                {state.userActivities.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.user}</strong></td>
                    <td><span className="badge badge-blue">{a.category}</span></td>
                    <td>{a.title}</td>
                    <td className="kpi-sub">{a.detail}</td>
                    <td>{a.createdAt}</td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" onClick={() => setEditingAct(a)}>Edit</button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveActivity(a.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "plus" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPlus.title.trim()) return;
              onAddPlusAction({
                id: `pa_${Date.now()}`,
                emoji: newPlus.emoji || "✨",
                title: newPlus.title.trim(),
                subtitle: newPlus.subtitle.trim() || "Quick action",
                route: newPlus.route.trim() || "/new-post",
                urgent: newPlus.urgent,
                enabled: true,
              });
              setNewPlus({ emoji: "✨", title: "", subtitle: "", route: "/new-post", urgent: false });
            }}
          >
            <input className="input" style={{ width: 60 }} value={newPlus.emoji} onChange={(e) => setNewPlus({ ...newPlus, emoji: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 130 }} placeholder="Action title…" value={newPlus.title} onChange={(e) => setNewPlus({ ...newPlus, title: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 150 }} placeholder="Subtitle…" value={newPlus.subtitle} onChange={(e) => setNewPlus({ ...newPlus, subtitle: e.target.value })} />
            <input className="input" style={{ width: 140 }} placeholder="Route" value={newPlus.route} onChange={(e) => setNewPlus({ ...newPlus, route: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Action</button>
          </form>

          {editingPlus ? (
            <div className="row" style={{ marginBottom: 12, padding: 10, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
              <input className="input" style={{ width: 60 }} value={editingPlus.emoji} onChange={(e) => setEditingPlus({ ...editingPlus, emoji: e.target.value })} />
              <input className="input" style={{ flex: 1 }} value={editingPlus.title} onChange={(e) => setEditingPlus({ ...editingPlus, title: e.target.value })} />
              <input className="input" style={{ flex: 1 }} value={editingPlus.subtitle} onChange={(e) => setEditingPlus({ ...editingPlus, subtitle: e.target.value })} />
              <input className="input" style={{ width: 140 }} value={editingPlus.route} onChange={(e) => setEditingPlus({ ...editingPlus, route: e.target.value })} />
              <button className="btn btn-primary btn-sm" onClick={() => { onUpdatePlusAction(editingPlus.id, editingPlus); setEditingPlus(null); }}>Save</button>
              <button className="btn btn-sm" onClick={() => setEditingPlus(null)}>Cancel</button>
            </div>
          ) : null}

          <div className="table-wrap">
            <table>
              <thead><tr><th>Action</th><th>Subtitle</th><th>Route</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {state.plusActions.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.emoji} {p.title}</strong> {p.urgent ? <span className="badge badge-red">Urgent Red</span> : null}</td>
                    <td>{p.subtitle}</td>
                    <td><code>{p.route}</code></td>
                    <td><span className={`badge ${p.enabled ? "badge-green" : "badge-gray"}`}>{p.enabled ? "ACTIVE" : "HIDDEN"}</span></td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" onClick={() => setEditingPlus(p)}>Edit</button>
                        <button className="btn btn-sm" onClick={() => onUpdatePlusAction(p.id, { enabled: !p.enabled })}>{p.enabled ? "Hide" : "Show"}</button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemovePlusAction(p.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "inviteable" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSoc.name.trim()) return;
              onAddInviteableSociety({
                id: `ns_${Date.now()}`,
                name: newSoc.name.trim(),
                area: newSoc.area.trim() || "Hyderabad",
                distanceKm: Number(newSoc.distanceKm) || 2.5,
                invitesSent: 0,
              });
              setNewSoc({ name: "", area: "", distanceKm: "2.5" });
            }}
          >
            <input className="input" style={{ flex: 2, minWidth: 150 }} placeholder="Society name (not on Sakhi yet)…" value={newSoc.name} onChange={(e) => setNewSoc({ ...newSoc, name: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 120 }} placeholder="Area" value={newSoc.area} onChange={(e) => setNewSoc({ ...newSoc, area: e.target.value })} />
            <input className="input" style={{ width: 95 }} type="number" step="0.1" placeholder="km" value={newSoc.distanceKm} onChange={(e) => setNewSoc({ ...newSoc, distanceKm: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Society</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Society</th><th>Area</th><th>Distance</th><th>Invites Sent</th><th>Actions</th></tr></thead>
              <tbody>
                {state.inviteableSocieties.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.area}</td>
                    <td>{s.distanceKm} km</td>
                    <td>{s.invitesSent}</td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm btn-primary" onClick={() => onUpdateInviteableSociety(s.id, { invitesSent: s.invitesSent + 1 })}>+1 Invite</button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveInviteableSociety(s.id)}>Remove</button>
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
