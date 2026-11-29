import { useState } from "react";
import type { AdminEvent, AdminKitty, AdminOuting, AdminService, AdminStall, AdminState, AdminUrgent } from "../data/store";

export function EventsKittyView({
  state,
  onUpdateEvent,
  onUpdateStall,
  onUpdateKitty,
  onUpdateOuting,
}: {
  state: AdminState;
  onUpdateEvent: (id: string, patch: Partial<AdminEvent>) => void;
  onUpdateStall: (id: string, patch: Partial<AdminStall>) => void;
  onUpdateKitty: (id: string, patch: Partial<AdminKitty>) => void;
  onUpdateOuting: (id: string, patch: Partial<AdminOuting>) => void;
}) {
  const [tab, setTab] = useState<"events" | "stalls" | "kitties" | "outings">("events");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "events" ? "active" : ""}`} onClick={() => setTab("events")}>Events ({state.events.length})</button>
        <button className={`tab ${tab === "stalls" ? "active" : ""}`} onClick={() => setTab("stalls")}>Stall Bookings & Tickets ({state.stalls.length + state.eventTickets.length})</button>
        <button className={`tab ${tab === "kitties" ? "active" : ""}`} onClick={() => setTab("kitties")}>Kitty Pots & Reports ({state.kitties.length})</button>
        <button className={`tab ${tab === "outings" ? "active" : ""}`} onClick={() => setTab("outings")}>Weekend Outings ({state.outings.length})</button>
      </div>

      {tab === "events" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Event</th><th>Host & Community</th><th>Schedule & Ticket</th><th>RSVPs / Stalls</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {state.events.map((ev) => (
                <tr key={ev.id}>
                  <td><strong>{ev.title}</strong><div className="kpi-sub">{ev.venue}</div></td>
                  <td>{ev.host}<div className="kpi-sub">{ev.community}</div></td>
                  <td>{ev.startsAt}<div className="kpi-sub">₹{ev.pricePerHead}/head</div></td>
                  <td>{ev.rsvps} RSVPs · {ev.stallsBooked} stalls</td>
                  <td><span className={`badge ${ev.status === "APPROVED" ? "badge-green" : ev.status === "PENDING" ? "badge-amber" : "badge-red"}`}>{ev.status}</span></td>
                  <td>
                    <div className="row">
                      {ev.status !== "APPROVED" ? <button className="btn btn-sm btn-green" onClick={() => onUpdateEvent(ev.id, { status: "APPROVED" })}>Approve</button> : null}
                      {ev.status !== "CANCELLED" ? <button className="btn btn-sm btn-red" onClick={() => onUpdateEvent(ev.id, { status: "CANCELLED" })}>Cancel</button> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "outings" && (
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
                  <td><button className="btn btn-sm" onClick={() => onUpdateOuting(o.id, { active: !o.active })}>{o.active ? "Pause" : "Activate"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function SocietyHelpView({
  state,
  onUpdateService,
  onUpdateUrgent,
  onToggleAbuseSuspend,
  onSetUrgentLimit,
}: {
  state: AdminState;
  onUpdateService: (id: string, patch: Partial<AdminService>) => void;
  onUpdateUrgent: (id: string, patch: Partial<AdminUrgent>) => void;
  onToggleAbuseSuspend: (id: string) => void;
  onSetUrgentLimit: (n: number) => void;
}) {
  const [tab, setTab] = useState<"urgent" | "services" | "spares" | "abuse">("urgent");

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
              <tr><th>Category & Note</th><th>Requester</th><th>Responders</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {state.urgentRequests.map((u) => (
                <tr key={u.id}>
                  <td>
                    <span className="badge badge-pink">{u.category}</span> <strong>{u.createdAt}</strong>
                    <div className="kpi-sub">{u.note}</div>
                  </td>
                  <td>{u.requester}<div className="kpi-sub">{u.community}</div></td>
                  <td>{u.responders} neighbours{u.resolutionMins ? ` · ${u.resolutionMins}m` : ""}</td>
                  <td><span className={`badge ${u.status === "RESOLVED" ? "badge-green" : u.status === "FLAGGED" ? "badge-red" : "badge-amber"}`}>{u.status}</span></td>
                  <td>
                    <div className="row">
                      {u.status === "OPEN" ? (
                        <button className="btn btn-sm btn-green" onClick={() => onUpdateUrgent(u.id, { status: "RESOLVED", resolutionMins: 14 })}>Mark Resolved</button>
                      ) : null}
                      {u.status === "FLAGGED" ? (
                        <button
                          className="btn btn-sm btn-green"
                          onClick={() => onUpdateUrgent(u.id, { status: u.resolutionMins != null ? "RESOLVED" : "OPEN" })}
                        >
                          Unflag
                        </button>
                      ) : (
                        <button className="btn btn-sm btn-red" onClick={() => onUpdateUrgent(u.id, { status: "FLAGGED" })}>
                          Flag Abuse
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "services" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Provider</th><th>Category & Community</th><th>Phone</th><th>Rating / Jobs</th><th>Verified</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {state.services.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.category}<div className="kpi-sub">{s.community}</div></td>
                  <td>{s.phone}</td>
                  <td>{s.rating} ★ ({s.jobs} jobs)</td>
                  <td><span className={`badge ${s.verified ? "badge-green" : "badge-amber"}`}>{s.verified ? "VERIFIED" : "PENDING"}</span></td>
                  <td>
                    <button className="btn btn-sm btn-primary" onClick={() => onUpdateService(s.id, { verified: !s.verified })}>
                      {s.verified ? "Revoke" : "Verify Provider"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
