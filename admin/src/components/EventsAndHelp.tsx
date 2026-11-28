import { useState } from "react";
import type { AdminEvent, AdminKitty, AdminService, AdminState, AdminUrgent } from "../data/store";

export function EventsKittyView({
  events,
  kitties,
  onUpdateEvent,
  onUpdateKitty,
}: {
  events: AdminEvent[];
  kitties: AdminKitty[];
  onUpdateEvent: (id: string, patch: Partial<AdminEvent>) => void;
  onUpdateKitty: (id: string, patch: Partial<AdminKitty>) => void;
}) {
  const [tab, setTab] = useState<"events" | "kitties">("events");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "events" ? "active" : ""}`} onClick={() => setTab("events")}>Events & Stalls ({events.length})</button>
        <button className={`tab ${tab === "kitties" ? "active" : ""}`} onClick={() => setTab("kitties")}>Kitty Pots & Reports ({kitties.length})</button>
      </div>

      {tab === "events" ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Event</th><th>Host & Community</th><th>Schedule & Ticket</th><th>RSVPs / Stalls</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {events.map((ev) => (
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
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Kitty Name</th><th>Host & Community</th><th>Pot & Collection</th><th>Report / Audit</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {kitties.map((k) => (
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
    </div>
  );
}

export function SocietyHelpView({
  state,
  onUpdateService,
  onUpdateUrgent,
  onSetUrgentLimit,
}: {
  state: AdminState;
  onUpdateService: (id: string, patch: Partial<AdminService>) => void;
  onUpdateUrgent: (id: string, patch: Partial<AdminUrgent>) => void;
  onSetUrgentLimit: (n: number) => void;
}) {
  const [tab, setTab] = useState<"urgent" | "services" | "rules">("urgent");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "urgent" ? "active" : ""}`} onClick={() => setTab("urgent")}>Urgent Help Monitor ({state.urgentRequests.length})</button>
        <button className={`tab ${tab === "services" ? "active" : ""}`} onClick={() => setTab("services")}>Service Providers ({state.services.length})</button>
        <button className={`tab ${tab === "rules" ? "active" : ""}`} onClick={() => setTab("rules")}>Anti-Abuse Limits & Rules</button>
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
                      <button className="btn btn-sm btn-red" onClick={() => onUpdateUrgent(u.id, { status: "FLAGGED" })}>Flag Abuse</button>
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

      {tab === "rules" && (
        <div style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div className="kpi-label" style={{ marginBottom: 6 }}>Max Urgent Help Requests per User / Week</div>
            <input
              type="number"
              className="input"
              value={state.urgentMaxPerWeek}
              onChange={(e) => onSetUrgentLimit(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>
          <div className="kpi-sub">
            Verified residents only · Medical requests automatically display society ambulance & guard-room numbers.
          </div>
        </div>
      )}
    </div>
  );
}
