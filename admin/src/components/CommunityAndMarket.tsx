import { useState } from "react";
import type { AdminCommunity, AdminListing, AdminOrder, AdminPayout, AdminReview, AdminShop, AdminState } from "../data/store";

export function CommunitiesView({
  communities,
  onAddCommunity,
  onUpdateCommunity,
}: {
  communities: AdminCommunity[];
  onAddCommunity: (c: AdminCommunity) => void;
  onUpdateCommunity: (id: string, patch: Partial<AdminCommunity>) => void;
}) {
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [pinCode, setPinCode] = useState("");
  const [towers, setTowers] = useState("Tower A, Tower B");
  const [nearbyName, setNearbyName] = useState<Record<string, string>>({});
  const [nearbyDist, setNearbyDist] = useState<Record<string, string>>({});

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !area.trim()) return;
    onAddCommunity({
      id: `c_${Date.now()}`,
      name: name.trim(),
      area: area.trim(),
      city: city.trim() || "Hyderabad",
      pinCode: pinCode.trim() || "500032",
      status: "APPROVED",
      rwaPartner: false,
      clusterActive: true,
      towers: towers.split(",").map((t) => t.trim()).filter(Boolean),
      sakhis: 0,
      nearby: [],
    });
    setName("");
    setArea("");
    setPinCode("");
  }

  function mapNearby(c: AdminCommunity) {
    const nm = nearbyName[c.id]?.trim();
    const km = Number(nearbyDist[c.id]);
    if (!nm || !km) return;
    onUpdateCommunity(c.id, { nearby: [...c.nearby, { name: nm, distanceKm: km }] });
    setNearbyName((p) => ({ ...p, [c.id]: "" }));
    setNearbyDist((p) => ({ ...p, [c.id]: "" }));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <form className="card" onSubmit={handleAdd}>
        <div className="card-title">Add New Gated Community</div>
        <div className="grid-4">
          <input className="input" placeholder="Community Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" placeholder="Area (e.g. Gachibowli)" value={area} onChange={(e) => setArea(e.target.value)} />
          <input className="input" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <input className="input" placeholder="PIN Code" value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <input className="input" style={{ flex: 1 }} placeholder="Towers (comma-separated)" value={towers} onChange={(e) => setTowers(e.target.value)} />
          <button className="btn btn-primary" type="submit">+ Add Community</button>
        </div>
      </form>

      <div className="card">
        <div className="card-title">Communities, RWA Partners, Towers & Nearby Mapping ({communities.length})</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Community</th>
                <th>Towers & Sakhis</th>
                <th>Nearby Mapping (Road Distance)</th>
                <th>RWA Partner</th>
                <th>Cluster</th>
                <th>Status / Actions</th>
              </tr>
            </thead>
            <tbody>
              {communities.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    <div className="kpi-sub">{c.area}, {c.city} · {c.pinCode}</div>
                  </td>
                  <td>
                    <div>{c.towers.join(", ")}</div>
                    <div className="kpi-sub">{c.sakhis} verified Sakhis</div>
                  </td>
                  <td>
                    <div>{c.nearby.length ? c.nearby.map((n) => `${n.name} (${n.distanceKm} km)`).join(", ") : <span className="kpi-sub">None mapped</span>}</div>
                    <div className="row" style={{ marginTop: 6 }}>
                      <input className="input" style={{ width: 130, padding: "4px 7px", fontSize: 12 }} placeholder="Nearby community" value={nearbyName[c.id] ?? ""} onChange={(e) => setNearbyName((p) => ({ ...p, [c.id]: e.target.value }))} />
                      <input className="input" style={{ width: 65, padding: "4px 7px", fontSize: 12 }} placeholder="km" value={nearbyDist[c.id] ?? ""} onChange={(e) => setNearbyDist((p) => ({ ...p, [c.id]: e.target.value }))} />
                      <button className="btn btn-sm" type="button" onClick={() => mapNearby(c)}>+ Map</button>
                    </div>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${c.rwaPartner ? "btn-green" : ""}`}
                      onClick={() => onUpdateCommunity(c.id, { rwaPartner: !c.rwaPartner })}
                    >
                      {c.rwaPartner ? "RWA Verified ✓" : "Mark RWA"}
                    </button>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${c.clusterActive ? "btn-green" : "btn-amber"}`}
                      onClick={() => onUpdateCommunity(c.id, { clusterActive: !c.clusterActive })}
                    >
                      {c.clusterActive ? "Cluster ON" : "Cluster OFF"}
                    </button>
                  </td>
                  <td>
                    <div className="row">
                      <span className={`badge ${c.status === "APPROVED" ? "badge-green" : "badge-amber"}`}>{c.status}</span>
                      {c.status === "PENDING" ? (
                        <button className="btn btn-sm btn-primary" onClick={() => onUpdateCommunity(c.id, { status: "APPROVED", clusterActive: true })}>
                          Approve
                        </button>
                      ) : null}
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

export function MarketplaceView({
  state,
  onUpdateShop,
  onToggleCategory,
  onAddCategory,
  onUpdateListing,
  onUpdateReview,
  onUpdateOrder,
  onUpdatePayout,
  onUpdateCommission,
}: {
  state: AdminState;
  onUpdateShop: (id: string, patch: Partial<AdminShop>) => void;
  onToggleCategory: (name: string) => void;
  onAddCategory: (name: string) => void;
  onUpdateListing: (id: string, patch: Partial<AdminListing>) => void;
  onUpdateReview: (id: string, patch: Partial<AdminReview>) => void;
  onUpdateOrder: (id: string, patch: Partial<AdminOrder>) => void;
  onUpdatePayout: (id: string, patch: Partial<AdminPayout>) => void;
  onUpdateCommission: (pct: number, zeroPromo: boolean) => void;
}) {
  const [tab, setTab] = useState<"listings" | "shops" | "orders" | "reviews" | "payouts" | "settings">("listings");
  const [newCat, setNewCat] = useState("");

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "listings" ? "active" : ""}`} onClick={() => setTab("listings")}>Catalogues ({state.listings.length})</button>
        <button className={`tab ${tab === "shops" ? "active" : ""}`} onClick={() => setTab("shops")}>Sellers & Shops ({state.shops.length})</button>
        <button className={`tab ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>Orders ({state.orders.length})</button>
        <button className={`tab ${tab === "reviews" ? "active" : ""}`} onClick={() => setTab("reviews")}>Reviews ({state.reviews.length})</button>
        <button className={`tab ${tab === "payouts" ? "active" : ""}`} onClick={() => setTab("payouts")}>Payouts ({state.payouts.length})</button>
        <button className={`tab ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>Commission & Categories</button>
      </div>

      {tab === "listings" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Listing</th><th>Seller & Community</th><th>Category / Price</th><th>Rating / Orders</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {state.listings.map((l) => (
                <tr key={l.id}>
                  <td><strong>{l.title}</strong> {l.boosted ? <span className="badge badge-pink">BOOSTED</span> : null}</td>
                  <td>{l.seller}<div className="kpi-sub">{l.community}</div></td>
                  <td>{l.category} · <strong>₹{l.price}</strong></td>
                  <td>{l.rating ? `${l.rating} ★` : "New"} · {l.orders} orders</td>
                  <td><span className={`badge ${l.status === "ACTIVE" ? "badge-green" : l.status === "PENDING" ? "badge-amber" : "badge-gray"}`}>{l.status}</span></td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 150, fontSize: 12.5, fontWeight: 600, padding: "6px 10px", cursor: "pointer" }}
                      value=""
                      onChange={(e) => {
                        const act = e.target.value;
                        if (act === "APPROVE") onUpdateListing(l.id, { status: "ACTIVE" });
                        else if (act === "BOOST") onUpdateListing(l.id, { boosted: !l.boosted });
                        else if (act === "HIDE") onUpdateListing(l.id, { status: l.status === "HIDDEN" ? "ACTIVE" : "HIDDEN" });
                      }}
                    >
                      <option value="" disabled>Actions ▾</option>
                      {l.status !== "ACTIVE" ? <option value="APPROVE">✓ Approve</option> : null}
                      <option value="BOOST">{l.boosted ? "⬇ Unboost" : "🚀 Boost"}</option>
                      <option value="HIDE">{l.status === "HIDDEN" ? "👁 Restore" : "🙈 Hide"}</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "shops" && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Shop Name</th><th>Seller & Community</th><th>Category</th><th>Items / Rating</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {state.shops.map((sh) => (
                <tr key={sh.id}>
                  <td><strong>{sh.shopName}</strong></td>
                  <td>{sh.owner}<div className="kpi-sub">{sh.community}</div></td>
                  <td>{sh.category}</td>
                  <td>{sh.itemsCount} items · {sh.rating} ★</td>
                  <td><span className={`badge ${sh.active ? "badge-green" : "badge-red"}`}>{sh.active ? "ACTIVE" : "SUSPENDED"}</span></td>
                  <td><button className={`btn btn-sm ${sh.active ? "btn-red" : "btn-green"}`} onClick={() => onUpdateShop(sh.id, { active: !sh.active })}>{sh.active ? "Suspend" : "Activate"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order ID</th><th>Item</th><th>Buyer → Seller</th><th>Amount</th><th>Status</th><th>Update</th></tr>
            </thead>
            <tbody>
              {state.orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.id}</strong><div className="kpi-sub">{o.createdAt}</div></td>
                  <td>{o.item}</td>
                  <td>{o.buyer} → {o.seller}</td>
                  <td>₹{o.amount} <span className="kpi-sub">(Fee: ₹{o.commission})</span></td>
                  <td><span className={`badge ${o.status === "DELIVERED" ? "badge-green" : o.status === "REFUNDED" ? "badge-red" : "badge-amber"}`}>{o.status}</span></td>
                  <td>
                    <select className="select" style={{ width: 130 }} value={o.status} onChange={(e) => onUpdateOrder(o.id, { status: e.target.value as AdminOrder["status"] })}>
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="REFUNDED">REFUNDED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "reviews" && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Listing</th><th>Reviewer</th><th>Rating & Comment</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {state.reviews.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.listing}</strong></td>
                  <td>{r.reviewer}</td>
                  <td>{r.rating} ★ — {r.comment} {r.flagged ? <span className="badge badge-red">FLAGGED</span> : null}</td>
                  <td><span className={`badge ${r.status === "LIVE" ? "badge-green" : "badge-gray"}`}>{r.status}</span></td>
                  <td><button className={`btn btn-sm ${r.status === "LIVE" ? "btn-red" : "btn-green"}`} onClick={() => onUpdateReview(r.id, { status: r.status === "LIVE" ? "HIDDEN" : "LIVE" })}>{r.status === "LIVE" ? "Hide" : "Restore"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "payouts" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Payout ID</th><th>Seller</th><th>UPI ID</th><th>Amount</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {state.payouts.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.id}</strong></td>
                  <td>{p.seller} ({p.ordersCount} orders)</td>
                  <td><code>{p.upi}</code></td>
                  <td><strong>₹{p.amount.toLocaleString("en-IN")}</strong></td>
                  <td><span className={`badge ${p.status === "PAID" ? "badge-green" : "badge-amber"}`}>{p.status}</span></td>
                  <td>
                    {p.status === "PENDING" ? (
                      <button className="btn btn-sm btn-primary" onClick={() => onUpdatePayout(p.id, { status: "PAID" })}>Release Payout</button>
                    ) : (
                      <span className="kpi-sub">Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "settings" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 520 }}>
          <div>
            <div className="kpi-label" style={{ marginBottom: 6 }}>Standard Marketplace Commission (%)</div>
            <input
              type="number"
              className="input"
              value={state.commissionPct}
              onChange={(e) => onUpdateCommission(Number(e.target.value) || 0, state.zeroCommissionActive)}
            />
          </div>
          <div className="toolbar">
            <div>
              <strong>Zero-Commission Launch Period</strong>
              <div className="kpi-sub">Waives platform fee for all verified home sellers</div>
            </div>
            <button
              className={`btn ${state.zeroCommissionActive ? "btn-green" : ""}`}
              onClick={() => onUpdateCommission(state.commissionPct, !state.zeroCommissionActive)}
            >
              {state.zeroCommissionActive ? "Active (0%)" : "Inactive"}
            </button>
          </div>
          <div>
            <div className="kpi-label" style={{ marginBottom: 8 }}>Bazaar Categories</div>
            <div className="row" style={{ marginBottom: 8 }}>
              {state.categories.map((cat) => (
                <button key={cat.name} className={`btn btn-sm ${cat.active ? "btn-green" : ""}`} onClick={() => onToggleCategory(cat.name)}>
                  {cat.name} {cat.active ? "✓" : "✕"}
                </button>
              ))}
            </div>
            <div className="row">
              <input className="input" style={{ maxWidth: 220 }} placeholder="New category (e.g. WELLNESS)" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
              <button className="btn btn-primary btn-sm" onClick={() => { if (newCat.trim()) { onAddCategory(newCat.trim().toUpperCase()); setNewCat(""); } }}>+ Add Category</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
