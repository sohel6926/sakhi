import { useState } from "react";
import type { AdminCommunity, AdminListing, AdminOrder, AdminPayout, AdminReview, AdminShop, AdminState, AdminWalletRequest } from "../data/store";

export function CommunitiesView({
  communities,
  onAddCommunity,
  onUpdateCommunity,
  onRemoveCommunity,
}: {
  communities: AdminCommunity[];
  onAddCommunity: (c: AdminCommunity) => void;
  onUpdateCommunity: (id: string, patch: Partial<AdminCommunity>) => void;
  onRemoveCommunity: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [pinCode, setPinCode] = useState("");
  const [towers, setTowers] = useState("Tower A, Tower B");
  const [editing, setEditing] = useState<AdminCommunity | null>(null);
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
        {editing ? (
          <div style={{ padding: 12, marginBottom: 14, background: "var(--bg)", borderRadius: 10, border: "1px solid var(--line)" }}>
            <div className="grid-4" style={{ gap: 8 }}>
              <input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Name" />
              <input className="input" value={editing.area} onChange={(e) => setEditing({ ...editing, area: e.target.value })} placeholder="Area" />
              <input className="input" value={editing.towers.join(", ")} onChange={(e) => setEditing({ ...editing, towers: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} placeholder="Towers" />
              <div className="row">
                <button className="btn btn-primary btn-sm" onClick={() => { onUpdateCommunity(editing.id, editing); setEditing(null); }}>Save</button>
                <button className="btn btn-sm" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </div>
          </div>
        ) : null}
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
                      <button className="btn btn-sm" onClick={() => setEditing(c)}>Edit</button>
                      <button className="btn btn-sm btn-red" onClick={() => onRemoveCommunity(c.id)}>Remove</button>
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
  onAddShop,
  onUpdateShop,
  onRemoveShop,
  onToggleCategory,
  onAddCategory,
  onRemoveCategory,
  onAddListing,
  onUpdateListing,
  onRemoveListing,
  onUpdateReview,
  onUpdateOrder,
  onUpdatePayout,
  onAddWalletRequest,
  onUpdateWalletRequest,
  onRemoveWalletRequest,
  onUpdateCommission,
}: {
  state: AdminState;
  onAddShop: (sh: AdminShop) => void;
  onUpdateShop: (id: string, patch: Partial<AdminShop>) => void;
  onRemoveShop: (id: string) => void;
  onToggleCategory: (name: string) => void;
  onAddCategory: (name: string) => void;
  onRemoveCategory: (name: string) => void;
  onAddListing: (l: AdminListing) => void;
  onUpdateListing: (id: string, patch: Partial<AdminListing>) => void;
  onRemoveListing: (id: string) => void;
  onUpdateReview: (id: string, patch: Partial<AdminReview>) => void;
  onUpdateOrder: (id: string, patch: Partial<AdminOrder>) => void;
  onUpdatePayout: (id: string, patch: Partial<AdminPayout>) => void;
  onAddWalletRequest: (w: AdminWalletRequest) => void;
  onUpdateWalletRequest: (id: string, patch: Partial<AdminWalletRequest>) => void;
  onRemoveWalletRequest: (id: string) => void;
  onUpdateCommission: (pct: number, zeroPromo: boolean) => void;
}) {
  const [tab, setTab] = useState<"listings" | "shops" | "orders" | "reviews" | "payouts" | "settings">("listings");
  const [newCat, setNewCat] = useState("");
  const [newListing, setNewListing] = useState({ title: "", seller: "Priya Sharma", category: "FOOD", price: "250", scope: "SOCIETY" as "SOCIETY" | "NEARBY" | "CITY", fulfillment: "DELIVERY" as "DELIVERY" | "PICKUP" });
  const [editingListing, setEditingListing] = useState<AdminListing | null>(null);
  const [newShop, setNewShop] = useState({ shopName: "", owner: "", category: "FOOD" });

  return (
    <div className="card">
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "listings" ? "active" : ""}`} onClick={() => setTab("listings")}>Catalogues ({state.listings.length})</button>
        <button className={`tab ${tab === "shops" ? "active" : ""}`} onClick={() => setTab("shops")}>Sellers & Shops ({state.shops.length})</button>
        <button className={`tab ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>Orders ({state.orders.length})</button>
        <button className={`tab ${tab === "reviews" ? "active" : ""}`} onClick={() => setTab("reviews")}>Reviews ({state.reviews.length})</button>
        <button className={`tab ${tab === "payouts" ? "active" : ""}`} onClick={() => setTab("payouts")}>
          Wallet & Payouts ({state.walletRequests.filter((w) => w.status === "PENDING").length} due 24h)
        </button>
        <button className={`tab ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>Commission & Categories</button>
      </div>

      {tab === "listings" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newListing.title.trim()) return;
              onAddListing({
                id: `l_${Date.now()}`,
                title: newListing.title.trim(),
                seller: newListing.seller.trim() || "Priya Sharma",
                community: "My Home Bhooja",
                category: newListing.category,
                price: Number(newListing.price) || 100,
                status: "ACTIVE",
                boosted: false,
                rating: 5,
                orders: 0,
                scope: newListing.scope,
                fulfillment: newListing.fulfillment,
              });
              setNewListing({ title: "", seller: "Priya Sharma", category: "FOOD", price: "250", scope: "SOCIETY", fulfillment: "DELIVERY" });
            }}
          >
            <input className="input" style={{ flex: 2, minWidth: 150 }} placeholder="New listing title…" value={newListing.title} onChange={(e) => setNewListing({ ...newListing, title: e.target.value })} />
            <input className="input" style={{ flex: 1, minWidth: 110 }} placeholder="Seller" value={newListing.seller} onChange={(e) => setNewListing({ ...newListing, seller: e.target.value })} />
            <input className="input" style={{ width: 80 }} type="number" placeholder="Price" value={newListing.price} onChange={(e) => setNewListing({ ...newListing, price: e.target.value })} />
            <select className="select" style={{ width: 120 }} value={newListing.scope} onChange={(e) => setNewListing({ ...newListing, scope: e.target.value as "SOCIETY" | "NEARBY" | "CITY" })}>
              <option value="SOCIETY">My society</option>
              <option value="NEARBY">Nearby 5 km</option>
              <option value="CITY">City</option>
            </select>
            <select className="select" style={{ width: 105 }} value={newListing.fulfillment} onChange={(e) => setNewListing({ ...newListing, fulfillment: e.target.value as "DELIVERY" | "PICKUP" })}>
              <option value="DELIVERY">Delivery</option>
              <option value="PICKUP">Pickup</option>
            </select>
            <button className="btn btn-primary btn-sm" type="submit">+ Add Listing</button>
          </form>

          {editingListing ? (
            <div className="row" style={{ marginBottom: 12, padding: 10, background: "var(--bg)", borderRadius: 8, border: "1px solid var(--line)" }}>
              <input className="input" style={{ flex: 1 }} value={editingListing.title} onChange={(e) => setEditingListing({ ...editingListing, title: e.target.value })} />
              <input className="input" style={{ width: 95 }} type="number" value={editingListing.price} onChange={(e) => setEditingListing({ ...editingListing, price: Number(e.target.value) || 0 })} />
              <select className="select" style={{ width: 120 }} value={editingListing.scope ?? "SOCIETY"} onChange={(e) => setEditingListing({ ...editingListing, scope: e.target.value as "SOCIETY" | "NEARBY" | "CITY" })}>
                <option value="SOCIETY">My society</option>
                <option value="NEARBY">Nearby 5 km</option>
                <option value="CITY">City</option>
              </select>
              <select className="select" style={{ width: 105 }} value={editingListing.fulfillment ?? "DELIVERY"} onChange={(e) => setEditingListing({ ...editingListing, fulfillment: e.target.value as "DELIVERY" | "PICKUP" })}>
                <option value="DELIVERY">Delivery</option>
                <option value="PICKUP">Pickup</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={() => { onUpdateListing(editingListing.id, { title: editingListing.title, price: editingListing.price, scope: editingListing.scope, fulfillment: editingListing.fulfillment }); setEditingListing(null); }}>Save</button>
              <button className="btn btn-sm" onClick={() => setEditingListing(null)}>Cancel</button>
            </div>
          ) : null}

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Listing</th><th>Seller & Community</th><th>Category / Price</th><th>Scope & Delivery</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {state.listings.map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.title}</strong> {l.boosted ? <span className="badge badge-pink">BOOSTED</span> : null}</td>
                    <td>{l.seller}<div className="kpi-sub">{l.community}</div></td>
                    <td>{l.category} · <strong>₹{l.price}</strong><div className="kpi-sub">{l.rating ? `${l.rating} ★` : "New"} · {l.orders} orders</div></td>
                    <td>
                      <span className="badge badge-blue">{l.scope ?? "SOCIETY"}</span>{" "}
                      <span className="badge badge-green">{l.fulfillment ?? "DELIVERY"}</span>{" "}
                      <span className="badge badge-amber">{l.paymentMode ?? "BOTH"}</span>
                    </td>
                    <td><span className={`badge ${l.status === "ACTIVE" ? "badge-green" : l.status === "PENDING" ? "badge-amber" : "badge-gray"}`}>{l.status}</span></td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 150, fontSize: 12.5, fontWeight: 600, padding: "6px 10px", cursor: "pointer" }}
                        value=""
                        onChange={(e) => {
                          const act = e.target.value;
                          if (act === "APPROVE") onUpdateListing(l.id, { status: "ACTIVE" });
                          else if (act === "EDIT") setEditingListing(l);
                          else if (act === "BOOST") onUpdateListing(l.id, { boosted: !l.boosted });
                          else if (act === "HIDE") onUpdateListing(l.id, { status: l.status === "HIDDEN" ? "ACTIVE" : "HIDDEN" });
                          else if (act === "REMOVE") onRemoveListing(l.id);
                        }}
                      >
                        <option value="" disabled>Actions ▾</option>
                        {l.status !== "ACTIVE" ? <option value="APPROVE">✓ Approve</option> : null}
                        <option value="EDIT">✏️ Edit</option>
                        <option value="BOOST">{l.boosted ? "⬇ Unboost" : "🚀 Boost"}</option>
                        <option value="HIDE">{l.status === "HIDDEN" ? "👁 Restore" : "🙈 Hide"}</option>
                        <option value="REMOVE">🗑 Remove</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "shops" && (
        <>
          <form
            className="row"
            style={{ marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newShop.shopName.trim() || !newShop.owner.trim()) return;
              onAddShop({ id: `sh_${Date.now()}`, shopName: newShop.shopName.trim(), owner: newShop.owner.trim(), community: "My Home Bhooja", category: newShop.category, itemsCount: 0, rating: 5, active: true });
              setNewShop({ shopName: "", owner: "", category: "FOOD" });
            }}
          >
            <input className="input" style={{ flex: 1 }} placeholder="Shop name…" value={newShop.shopName} onChange={(e) => setNewShop({ ...newShop, shopName: e.target.value })} />
            <input className="input" style={{ flex: 1 }} placeholder="Owner name…" value={newShop.owner} onChange={(e) => setNewShop({ ...newShop, owner: e.target.value })} />
            <button className="btn btn-primary btn-sm" type="submit">+ Add Shop</button>
          </form>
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
                    <td>
                      <div className="row">
                        <button className={`btn btn-sm ${sh.active ? "btn-amber" : "btn-green"}`} onClick={() => onUpdateShop(sh.id, { active: !sh.active })}>{sh.active ? "Suspend" : "Activate"}</button>
                        <button className="btn btn-sm btn-red" onClick={() => onRemoveShop(sh.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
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
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <div className="toolbar" style={{ marginBottom: 8 }}>
              <strong>Virtual Wallet Withdrawal Requests (Admin Payout within 24h)</strong>
              <button
                className="btn btn-primary btn-sm"
                onClick={() =>
                  onAddWalletRequest({
                    id: `WDR-${Math.floor(300 + Math.random() * 600)}`,
                    user: "Ananya Reddy",
                    sourceType: "Store / Seller",
                    upiOrBank: "ananya.bakes@okaxis",
                    walletBalance: 2400,
                    amount: 1000,
                    status: "PENDING",
                    requestedAt: "Just now (due within 24h)",
                  })
                }
              >
                + Log Withdrawal Request
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Request ID</th><th>User & Source</th><th>Private UPI / Bank</th><th>Wallet / Withdraw</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {state.walletRequests.map((w) => (
                    <tr key={w.id}>
                      <td><strong>{w.id}</strong><div className="kpi-sub">{w.requestedAt}</div></td>
                      <td><strong>{w.user}</strong><div className="kpi-sub">{w.sourceType}</div></td>
                      <td><code>{w.upiOrBank}</code></td>
                      <td><strong>₹{w.amount.toLocaleString("en-IN")}</strong><div className="kpi-sub">Bal: ₹{w.walletBalance.toLocaleString("en-IN")}</div></td>
                      <td><span className={`badge ${w.status === "PAID" ? "badge-green" : w.status === "PENDING" ? "badge-amber" : "badge-red"}`}>{w.status}</span></td>
                      <td>
                        <div className="row">
                          {w.status === "PENDING" ? (
                            <>
                              <button className="btn btn-sm btn-green" onClick={() => onUpdateWalletRequest(w.id, { status: "PAID", walletBalance: Math.max(0, w.walletBalance - w.amount) })}>Mark Paid (24h)</button>
                              <button className="btn btn-sm btn-amber" onClick={() => onUpdateWalletRequest(w.id, { status: "REJECTED" })}>Reject</button>
                            </>
                          ) : null}
                          <button className="btn btn-sm btn-red" onClick={() => onRemoveWalletRequest(w.id)}>Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <strong style={{ display: "block", marginBottom: 8 }}>Seller Direct Payouts</strong>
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
          </div>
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
                <div key={cat.name} className="row" style={{ gap: 2 }}>
                  <button className={`btn btn-sm ${cat.active ? "btn-green" : ""}`} onClick={() => onToggleCategory(cat.name)}>
                    {cat.name} {cat.active ? "✓" : "✕"}
                  </button>
                  <button className="btn btn-sm btn-red" onClick={() => onRemoveCategory(cat.name)} title="Remove category">×</button>
                </div>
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
