import { useState } from "react";
import type { AdminEvent, AdminKitty, AdminOuting, AdminService, AdminStall, AdminState, AdminUrgent } from "../data/store";

export function EventsKittyView({
  state,
  onAddEvent,
  onUpdateEvent,
  onRemoveEvent,
  onUpdateStall,
  onAddKitty,
  onUpdateKitty,
  onRemoveKitty,
  onAddOuting,
  onUpdateOuting,
  onRemoveOuting,
}: {
  state: AdminState;
  onAddEvent: (ev: AdminEvent) => void;
  onUpdateEvent: (id: string, patch: Partial<AdminEvent>) => void;
  onRemoveEvent: (id: string) => void;
  onUpdateStall: (id: string, patch: Partial<AdminStall>) => void;
  onAddKitty: (k: AdminKitty) => void;
  onUpdateKitty: (id: string, patch: Partial<AdminKitty>) => void;
  onRemoveKitty: (id: string) => void;
  onAddOuting: (o: AdminOuting) => void;
  onUpdateOuting: (id: string, patch: Partial<AdminOuting>) => void;
  onRemoveOuting: (id: string) => void;
}) {
  const [tab, setTab] = useState<"events" | "stalls" | "kitties" | "outings">("events");
  const [newEv, setNewEv] = useState({ title: "", host: "Priya Sharma", venue: "Clubhouse Lawn", price: "250", visibility: "SOCIETY" as "SOCIETY" | "NEARBY" | "CITY" });
  const [editingEv, setEditingEv] = useState<AdminEvent | null>(null);
  const [newKitty, setNewKitty] = useState({ name: "", host: "Priya Sharma", pot: "16000", members: "8" });
  const [newOuting, setNewOuting] = useState({ title: "", place: "", cost: "₹200" });
  const [editingOuting, setEditingOuting] = useState<AdminOuting | null>(null);

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "events" ? "active" : ""}`} onClick={() => setTab("events")}>Events ({state.events.length})</button>
        <button className={`tab ${tab === "stalls" ? "active" : ""}`} onClick={() => setTab("stalls")}>Stall Bookings & Tickets ({state.stalls.length + state.eventTickets.length})</button>
        <button className={`tab ${tab === "kitties" ? "active" : ""}`} onClick={() => setTab("kitties")}>Kitty Pots & Reports ({state.kitties.length})</button>
        <button className={`tab ${tab === "outings" ? "active" : ""}`} onClick={() => setTab("outings")}>Weekend Outings ({state.outings.length})</button>
      </div>

      {tab === "events" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newEv.title.trim()) return;
              onAddEvent({
                id: `e_${Date.now()}`,
                title: newEv.title.trim(),
                host: newEv.host.trim() || "Priya Sharma",
                community: "My Home Bhooja",
                venue: newEv.venue.trim() || "Clubhouse",
                startsAt: "2026-12-10 17:00",
                pricePerHead: Number(newEv.price) || 0,
                rsvps: 0,
                stallsBooked: 0,
                status: "APPROVED",
                visibility: newEv.visibility,
              });
              setNewEv({ title: "", host: "Priya Sharma", venue: "Clubhouse Lawn", price: "250", visibility: "SOCIETY" });
            }}
          >
            <input className="input" style={{ flex: 2, minWidth: 160 }} placeholder="Event title…" value={newEv.title} onChange={(e) => setNewEv({ ...newEv, title: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 120 }} placeholder="Venue" value={newEv.venue} onChange={(e) => setNewEv({ ...newEv, venue: e.target.value })} />
            <input className="input" style={{ width: 90 }} type="number" placeholder="₹/head" value={newEv.price} onChange={(e) => setNewEv({ ...newEv, price: e.target.value })} />
            <select className="select" style={{ width: 140 }} value={newEv.visibility} onChange={(e) => setNewEv({ ...newEv, visibility: e.target.value as "SOCIETY" | "NEARBY" | "CITY" })}>
              <option value="SOCIETY">Only my society</option>
              <option value="NEARBY">Nearby · 5 km</option>
              <option value="CITY">My city</option>
            </select>
            <button className="btn btn-primary btn-sm" type="submit">+ Add Event</button>
          </form>

          {editingEv ? (
            <div className="row" style={{ marginBottom: 12, padding: 10, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
              <input className="input" style={{ flex: 2 }} value={editingEv.title} onChange={(e) => setEditingEv({ ...editingEv, title: e.target.value })} placeholder="Title" />
              <input className="input" style={{ flex: 1 }} value={editingEv.venue} onChange={(e) => setEditingEv({ ...editingEv, venue: e.target.value })} placeholder="Venue" />
              <input className="input" style={{ width: 85 }} type="number" value={editingEv.pricePerHead} onChange={(e) => setEditingEv({ ...editingEv, pricePerHead: Number(e.target.value) || 0 })} />
              <select className="select" style={{ width: 135 }} value={editingEv.visibility ?? "SOCIETY"} onChange={(e) => setEditingEv({ ...editingEv, visibility: e.target.value as "SOCIETY" | "NEARBY" | "CITY" })}>
                <option value="SOCIETY">Only my society</option>
                <option value="NEARBY">Nearby · 5 km</option>
                <option value="CITY">My city</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={() => { onUpdateEvent(editingEv.id, editingEv); setEditingEv(null); }}>Save</button>
              <button className="btn btn-sm" onClick={() => setEditingEv(null)}>Cancel</button>
            </div>
          ) : null}

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Event</th><th>Host & Community</th><th>Schedule & Ticket</th><th>Visibility</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {state.events.map((ev) => (
                  <tr key={ev.id}>
                    <td><strong>{ev.title}</strong><div className="kpi-sub">{ev.venue}</div></td>
                    <td>{ev.host}<div className="kpi-sub">{ev.community}</div></td>
                    <td>{ev.startsAt}<div className="kpi-sub">₹{ev.pricePerHead}/head · {ev.rsvps} RSVPs</div></td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 128, fontSize: 12, padding: "4px 6px" }}
                        value={ev.visibility ?? "SOCIETY"}
                        onChange={(e) => onUpdateEvent(ev.id, { visibility: e.target.value as "SOCIETY" | "NEARBY" | "CITY" })}
                      >
                        <option value="SOCIETY">🏠 My society</option>
                        <option value="NEARBY">📍 Nearby 5 km</option>
                        <option value="CITY">🏙️ City</option>
                      </select>
                      <select
                        className="select"
                        style={{ width: 128, fontSize: 12, padding: "4px 6px", marginTop: 4 }}
                        value={ev.paymentMode ?? "BOTH"}
                        onChange={(e) => onUpdateEvent(ev.id, { paymentMode: e.target.value as "COD" | "PREPAID" | "BOTH" })}
                      >
                        <option value="COD">💵 COD</option>
                        <option value="PREPAID">💳 Pre-payment</option>
                        <option value="BOTH">🔄 Both</option>
                      </select>
                    </td>
                    <td><span className={`badge ${ev.status === "APPROVED" ? "badge-green" : ev.status === "PENDING" ? "badge-amber" : "badge-red"}`}>{ev.status}</span></td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" onClick={() => setEditingEv(ev)}>Edit</button>
                        {ev.status !== "APPROVED" ? <button className="btn btn-sm btn-green" onClick={() => onUpdateEvent(ev.id, { status: "APPROVED" })}>Approve</button> : null}
                        {ev.status !== "CANCELLED" ? <button className="btn btn-sm btn-amber" onClick={() => onUpdateEvent(ev.id, { status: "CANCELLED" })}>Cancel</button> : null}
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveEvent(ev.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "stalls" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Event</th><th>Seller & Stall</th><th>Fee</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {state.stalls.map((st) => (
                  <tr key={st.id}>
                    <td><strong>{st.eventTitle}</strong></td>
                    <td>{st.seller} · {st.stallType}</td>
                    <td>₹{st.fee}</td>
                    <td><span className={`badge ${st.status === "CONFIRMED" ? "badge-green" : "badge-amber"}`}>{st.status}</span></td>
                    <td>
                      {st.status === "PENDING" ? (
                        <button className="btn btn-sm btn-green" onClick={() => onUpdateStall(st.id, { status: "CONFIRMED" })}>Confirm Stall</button>
                      ) : <span className="kpi-sub">Confirmed</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Ticket ID</th><th>Event</th><th>Attendee</th><th>Qty & Amount</th><th>Status</th></tr></thead>
              <tbody>
                {state.eventTickets.map((tk) => (
                  <tr key={tk.id}>
                    <td><strong>{tk.id}</strong></td>
                    <td>{tk.eventTitle}</td>
                    <td>{tk.attendee}</td>
                    <td>{tk.qty} ticket(s) · ₹{tk.amount}</td>
                    <td><span className="badge badge-green">{tk.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "kitties" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newKitty.name.trim()) return;
              onAddKitty({
                id: `k_${Date.now()}`,
                name: newKitty.name.trim(),
                host: newKitty.host.trim() || "Priya Sharma",
                community: "My Home Bhooja",
                round: "Month 1 of 8",
                potAmount: Number(newKitty.pot) || 16000,
                paidCount: 0,
                totalMembers: Number(newKitty.members) || 8,
                reported: false,
                reportReason: null,
                status: "ACTIVE",
              });
              setNewKitty({ name: "", host: "Priya Sharma", pot: "16000", members: "8" });
            }}
          >
            <input className="input" style={{ flex: 2, minWidth: 160 }} placeholder="Kitty group name…" value={newKitty.name} onChange={(e) => setNewKitty({ ...newKitty, name: e.target.value })} />
            <input className="input" style={{ width: 110 }} type="number" placeholder="Pot (₹)" value={newKitty.pot} onChange={(e) => setNewKitty({ ...newKitty, pot: e.target.value })} />
            <input className="input" style={{ width: 95 }} type="number" placeholder="Members" value={newKitty.members} onChange={(e) => setNewKitty({ ...newKitty, members: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Kitty</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Kitty Name</th><th>Host & Community</th><th>Pot & Collection</th><th>Report / Audit</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {state.kitties.map((k) => (
                  <tr key={k.id}>
                    <td><strong>{k.name}</strong><div className="kpi-sub">{k.round}</div></td>
                    <td>{k.host}<div className="kpi-sub">{k.community}</div></td>
                    <td>₹{k.potAmount.toLocaleString("en-IN")}<div className="kpi-sub">{k.paidCount}/{k.totalMembers} paid</div></td>
                    <td>{k.reported ? <span className="badge badge-red">⚠ {k.reportReason}</span> : <span className="kpi-sub">Clean</span>}</td>
                    <td><span className={`badge ${k.status === "ACTIVE" ? "badge-green" : k.status === "FROZEN" ? "badge-red" : "badge-blue"}`}>{k.status}</span></td>
                    <td>
                      <div className="row">
                        {k.reported ? (
                          <button className="btn btn-sm btn-green" onClick={() => onUpdateKitty(k.id, { reported: false, reportReason: null, status: "RESOLVED" })}>
                            Resolve Report
                          </button>
                        ) : null}
                        <button className="btn btn-sm btn-amber" onClick={() => onUpdateKitty(k.id, { status: k.status === "FROZEN" ? "ACTIVE" : "FROZEN" })}>
                          {k.status === "FROZEN" ? "Unfreeze" : "Freeze Draw"}
                        </button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveKitty(k.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "outings" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newOuting.title.trim()) return;
              onAddOuting({
                id: `out_${Date.now()}`,
                title: newOuting.title.trim(),
                place: newOuting.place.trim() || "Hyderabad",
                community: "My Home Bhooja",
                startsAt: "2026-12-12 08:00",
                cost: newOuting.cost || "₹200",
                cabPool: true,
                going: 1,
                active: true,
              });
              setNewOuting({ title: "", place: "", cost: "₹200" });
            }}
          >
            <input className="input" style={{ flex: 2, minWidth: 160 }} placeholder="Outing title…" value={newOuting.title} onChange={(e) => setNewOuting({ ...newOuting, title: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 130 }} placeholder="Place" value={newOuting.place} onChange={(e) => setNewOuting({ ...newOuting, place: e.target.value })} />
            <input className="input" style={{ width: 95 }} placeholder="Cost" value={newOuting.cost} onChange={(e) => setNewOuting({ ...newOuting, cost: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Outing</button>
          </form>

          {editingOuting ? (
            <div className="row" style={{ marginBottom: 12, padding: 10, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
              <input className="input" style={{ flex: 2 }} value={editingOuting.title} onChange={(e) => setEditingOuting({ ...editingOuting, title: e.target.value })} placeholder="Title" />
              <input className="input" style={{ flex: 1 }} value={editingOuting.place} onChange={(e) => setEditingOuting({ ...editingOuting, place: e.target.value })} placeholder="Place" />
              <input className="input" style={{ width: 105 }} value={editingOuting.cost} onChange={(e) => setEditingOuting({ ...editingOuting, cost: e.target.value })} placeholder="Cost" />
              <button className="btn btn-primary btn-sm" onClick={() => { onUpdateOuting(editingOuting.id, editingOuting); setEditingOuting(null); }}>Save</button>
              <button className="btn btn-sm" onClick={() => setEditingOuting(null)}>Cancel</button>
            </div>
          ) : null}

          <div className="table-wrap">
            <table>
              <thead><tr><th>Outing</th><th>Community & Place</th><th>Schedule & Cost</th><th>Going</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {state.outings.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.title}</strong> {o.cabPool ? <span className="badge badge-blue">Cab Pool</span> : null}</td>
                    <td>{o.community}<div className="kpi-sub">{o.place}</div></td>
                    <td>{o.startsAt}<div className="kpi-sub">{o.cost}</div></td>
                    <td>{o.going} Sakhis</td>
                    <td><span className={`badge ${o.active ? "badge-green" : "badge-gray"}`}>{o.active ? "LIVE" : "PAUSED"}</span></td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" onClick={() => setEditingOuting(o)}>Edit</button>
                        <button className="btn btn-sm" onClick={() => onUpdateOuting(o.id, { active: !o.active })}>{o.active ? "Pause" : "Activate"}</button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveOuting(o.id)}>Remove</button>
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

export function SocietyHelpView({
  state,
  onAddService,
  onUpdateService,
  onRemoveService,
  onUpdateUrgent,
  onRemoveUrgent,
  onToggleAbuseSuspend,
  onSetUrgentLimit,
}: {
  state: AdminState;
  onAddService: (s: AdminService) => void;
  onUpdateService: (id: string, patch: Partial<AdminService>) => void;
  onRemoveService: (id: string) => void;
  onUpdateUrgent: (id: string, patch: Partial<AdminUrgent>) => void;
  onRemoveUrgent: (id: string) => void;
  onToggleAbuseSuspend: (id: string) => void;
  onSetUrgentLimit: (n: number) => void;
}) {
  const [tab, setTab] = useState<"urgent" | "services" | "spares" | "abuse">("urgent");
  const [newSvc, setNewSvc] = useState({ name: "", category: "COOK", phone: "" });

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "urgent" ? "active" : ""}`} onClick={() => setTab("urgent")}>Urgent Help Monitor ({state.urgentRequests.length})</button>
        <button className={`tab ${tab === "services" ? "active" : ""}`} onClick={() => setTab("services")}>Service Providers ({state.services.length})</button>
        <button className={`tab ${tab === "spares" ? "active" : ""}`} onClick={() => setTab("spares")}>Spare Register ({state.spareSummary.length})</button>
        <button className={`tab ${tab === "abuse" ? "active" : ""}`} onClick={() => setTab("abuse")}>Abuse Flags, Limits & Rules ({state.abuseFlags.length})</button>
      </div>

      {tab === "urgent" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Category & Note</th><th>Requester</th><th>10-Min Fallback</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {state.urgentRequests.map((u) => (
                <tr key={u.id}>
                  <td>
                    <span className="badge badge-pink">{u.category}</span> <strong>{u.createdAt}</strong>
                    <div className="kpi-sub">{u.note}</div>
                    <div className="kpi-sub">{u.responders} neighbours{u.resolutionMins ? ` · ${u.resolutionMins}m` : ""}</div>
                  </td>
                  <td>{u.requester}<div className="kpi-sub">{u.community}</div></td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 150, fontSize: 12, padding: "4px 6px" }}
                      value={u.fallbackOption ?? "ASK_FIRST"}
                      onChange={(e) => onUpdateUrgent(u.id, { fallbackOption: e.target.value as "ASK_FIRST" | "NEARBY" | "SOCIETY_ONLY" })}
                    >
                      <option value="ASK_FIRST">🙋‍♀️ Ask me first</option>
                      <option value="NEARBY">📍 Nearby societies</option>
                      <option value="SOCIETY_ONLY">🏠 Keep in society</option>
                    </select>
                  </td>
                  <td><span className={`badge ${u.status === "RESOLVED" ? "badge-green" : u.status === "FLAGGED" ? "badge-red" : "badge-amber"}`}>{u.status}</span></td>
                  <td>
                    <div className="row">
                      {u.status === "OPEN" ? (
                        <button className="btn btn-sm btn-green" onClick={() => onUpdateUrgent(u.id, { status: "RESOLVED", resolutionMins: 14 })}>Mark Resolved</button>
                      ) : null}
                      {u.status === "FLAGGED" ? (
                        <button className="btn btn-sm btn-green" onClick={() => onUpdateUrgent(u.id, { status: u.resolutionMins != null ? "RESOLVED" : "OPEN" })}>Unflag</button>
                      ) : (
                        <button className="btn btn-sm btn-amber" onClick={() => onUpdateUrgent(u.id, { status: "FLAGGED" })}>Flag Abuse</button>
                      )}
                      <button className="btn btn-sm btn-red" onClick={() => onRemoveUrgent(u.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "services" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSvc.name.trim()) return;
              onAddService({
                id: `s_${Date.now()}`,
                name: newSvc.name.trim(),
                category: newSvc.category,
                community: "My Home Bhooja",
                phone: newSvc.phone.trim() || "9849000000",
                verified: true,
                rating: 5,
                jobs: 0,
                availableNow: true,
              });
              setNewSvc({ name: "", category: "COOK", phone: "" });
            }}
          >
            <input className="input" style={{ flex: 2, minWidth: 160 }} placeholder="Provider name…" value={newSvc.name} onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })} />
            <select className="select" style={{ width: 140 }} value={newSvc.category} onChange={(e) => setNewSvc({ ...newSvc, category: e.target.value })}>
              <option value="MAID">MAID</option>
              <option value="AYA">AYA</option>
              <option value="BEAUTICIAN">BEAUTICIAN</option>
              <option value="TAILOR">TAILOR</option>
              <option value="COOK">COOK</option>
              <option value="IRONING">IRONING</option>
              <option value="TUITION">TUITION</option>
            </select>
            <input className="input" style={{ width: 130 }} placeholder="Phone" value={newSvc.phone} onChange={(e) => setNewSvc({ ...newSvc, phone: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Provider</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Provider & Charge</th><th>Category & Availability</th><th>Phone</th><th>Rating / Jobs</th><th>Approval</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {state.services.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      {s.serviceCharge ? <div className="kpi-sub">{s.serviceCharge}</div> : null}
                    </td>
                    <td>
                      {s.category} · {s.community}
                      {s.hours ? <div className="kpi-sub">🕒 {s.hours}</div> : null}
                      {s.unavailableDays ? <div className="kpi-sub">⛔ Off: {s.unavailableDays}</div> : null}
                    </td>
                    <td>{s.phone}</td>
                    <td>{s.rating} ★ ({s.jobs} jobs)</td>
                    <td><span className={`badge ${s.verified ? "badge-green" : "badge-amber"}`}>{s.verified ? "APPROVED" : "PENDING"}</span></td>
                    <td>
                      <div className="row">
                        <button className={`btn btn-sm ${s.verified ? "btn-amber" : "btn-green"}`} onClick={() => onUpdateService(s.id, { verified: !s.verified })}>
                          {s.verified ? "Revoke" : "Approve"}
                        </button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveService(s.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "spares" && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Community</th><th>🔥 Gas / Induction</th><th>💊 Medicine</th><th>🔌 Inverter / Power</th><th>👶 Child Care</th><th>🚗 Ride</th></tr></thead>
            <tbody>
              {state.spareSummary.map((sp) => (
                <tr key={sp.community}>
                  <td><strong>{sp.community}</strong></td>
                  <td>{sp.gas} Sakhis</td>
                  <td>{sp.medicine} Sakhis</td>
                  <td>{sp.power} Sakhis</td>
                  <td>{sp.child} Sakhis</td>
                  <td>{sp.ride} Sakhis</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "abuse" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ maxWidth: 420 }}>
            <div className="kpi-label" style={{ marginBottom: 6 }}>Max Urgent Help Requests per User / Week</div>
            <input
              type="number"
              className="input"
              value={state.urgentMaxPerWeek}
              onChange={(e) => onSetUrgentLimit(Math.max(1, Number(e.target.value) || 1))}
            />
            <div className="kpi-sub">Verified residents only · Medical requests show ambulance & guard-room numbers.</div>
          </div>

          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Abuse Reason</th><th>Strikes</th><th>Access</th><th>Action</th></tr></thead>
              <tbody>
                {state.abuseFlags.map((ab) => (
                  <tr key={ab.id}>
                    <td><strong>{ab.user}</strong></td>
                    <td>{ab.reason}</td>
                    <td>{ab.strikes}</td>
                    <td><span className={`badge ${ab.suspended ? "badge-red" : "badge-amber"}`}>{ab.suspended ? "SUSPENDED" : "WARNED"}</span></td>
                    <td><button className={`btn btn-sm ${ab.suspended ? "btn-green" : "btn-red"}`} onClick={() => onToggleAbuseSuspend(ab.id)}>{ab.suspended ? "Restore Access" : "Suspend Urgent Access"}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
