// app/client-dashboard/client.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/styles/pages/client-dashboard.css";

type PanelId =
  | "overview"
  | "orders"
  | "jobs"
  | "favorites"
  | "financials"
  | "reviews"
  | "support";

type OrderStatus =
  | "pending"
  | "in_escrow"
  | "revision_requested"
  | "completed"
  | "cancelled"
  | "disputed"
  | string;

type OrderRow = {
  _id: string;
  orderNumber?: string;
  status?: OrderStatus;
  grandTotal?: number;
  subtotal?: number;
  dueAt?: string | null;
  serviceTitle?: string;
  title?: string;
  createdAt?: string;
  deliveredAt?: string | null;
  sellerId?: {
    _id?: string;
    id?: string;
    fullName?: string;
    displayName?: string;
    avatar?: string;
    level?: string;
  };
  serviceId?: { _id?: string; title?: string; images?: string[] } | string;
};

type JobRow = {
  _id: string;
  title?: string;
  category?: string;
  status?: string;
  budget?: number;
  budgetMin?: number;
  budgetMax?: number;
  proposalsCount?: number;
  createdAt?: string;
  publishedAt?: string;
};

type FavService = {
  _id: string;
  title?: string;
  price?: number;
  images?: string[];
  rating?: number;
  reviewsCount?: number;
  sellerName?: string;
  sellerAvatar?: string;
  level?: string;
};

type ActivityItem = {
  id: string;
  kind: "order" | "message" | "payment" | "review" | "job" | "info";
  title: string;
  text: string;
  time: string;
  href?: string;
};

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function showToast(message: string, type: "info" | "success" | "error" = "info") {
  if (typeof document === "undefined") return;
  let root = document.getElementById("toast-container");
  if (!root) {
    root = document.createElement("div");
    root.id = "toast-container";
    document.body.appendChild(root);
  }
  const el = document.createElement("div");
  el.className = `toast${type === "error" ? " removed" : ""}`;
  const icon =
    type === "success"
      ? "fa-check-circle"
      : type === "error"
        ? "fa-exclamation-triangle"
        : "fa-info-circle";
  el.innerHTML = `<i class="fas ${icon}"></i><span></span>`;
  const span = el.querySelector("span");
  if (span) span.textContent = message;
  root.appendChild(el);
  window.setTimeout(() => el.remove(), 3200);
}

function formatMoney(n?: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "$0";
  return `$${v.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function formatDate(iso?: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function relativeTime(iso?: string | null) {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const diff = Date.now() - t;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 14) return `${d}d ago`;
  return formatDate(iso);
}

function statusLabel(s?: string) {
  const k = String(s || "").toLowerCase();
  if (k === "in_escrow") return "In progress";
  if (k === "revision_requested") return "Revision";
  if (k === "pending") return "Pending";
  if (k === "completed") return "Completed";
  if (k === "cancelled") return "Cancelled";
  if (k === "disputed") return "Disputed";
  return k ? k.replace(/_/g, " ") : "Unknown";
}

function statusClass(s?: string) {
  const k = String(s || "").toLowerCase();
  if (k === "in_escrow" || k === "pending") return "st-progress";
  if (k === "revision_requested") return "st-revision";
  if (k === "completed") return "st-done";
  if (k === "cancelled") return "st-cancel";
  if (k === "disputed") return "st-dispute";
  return "st-progress";
}

function orderTitle(o: OrderRow) {
  if (o.serviceTitle) return o.serviceTitle;
  if (o.title) return o.title;
  if (typeof o.serviceId === "object" && o.serviceId?.title) return o.serviceId.title;
  return `Order ${o.orderNumber || o._id.slice(-6)}`;
}

function sellerName(o: OrderRow) {
  return (
    o.sellerId?.displayName ||
    o.sellerId?.fullName ||
    "Freelancer"
  );
}

function sellerAvatar(o: OrderRow) {
  return o.sellerId?.avatar || "/default-avatar.png";
}

function dueLabel(dueAt?: string | null) {
  if (!dueAt) return null;
  const due = new Date(dueAt).getTime();
  if (!Number.isFinite(due)) return null;
  const days = Math.ceil((due - Date.now()) / 86400000);
  if (days < 0) return { text: `${Math.abs(days)}d overdue`, urgent: true };
  if (days === 0) return { text: "Due today", urgent: true };
  if (days === 1) return { text: "Due tomorrow", urgent: false };
  return { text: `${days} days left`, urgent: days <= 3 };
}

const NAV: { id: PanelId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "fa-border-all" },
  { id: "orders", label: "Orders", icon: "fa-bag-shopping" },
  { id: "jobs", label: "My Jobs", icon: "fa-briefcase" },
  { id: "favorites", label: "Saved", icon: "fa-heart" },
  { id: "financials", label: "Spending", icon: "fa-wallet" },
  { id: "reviews", label: "Reviews", icon: "fa-star" },
  { id: "support", label: "Support", icon: "fa-life-ring" },
];

export default function ClientDashboardClient() {
  const router = useRouter();
  const [panel, setPanel] = useState<PanelId>("overview");
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [favorites, setFavorites] = useState<FavService[]>([]);
  const [unread, setUnread] = useState(0);
  const [orderFilter, setOrderFilter] = useState<"active" | "completed" | "cancelled" | "all">(
    "active"
  );
  const [clientName, setClientName] = useState("Client");
  const [clientAvatar, setClientAvatar] = useState("/default-avatar.png");
  const [clientId, setClientId] = useState("");

useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("user");
      if (raw) {
        const u = JSON.parse(raw);
        setClientName(u.displayName || u.fullName || u.username || "Client");
        setClientAvatar(u.avatar || "/default-avatar.png");
        setClientId(
          String(
            u._id ||
              u.id ||
              localStorage.getItem("userId") ||
              localStorage.getItem("id") ||
              ""
          )
        );
      } else {
        setClientId(
          localStorage.getItem("userId") || localStorage.getItem("id") || ""
        );
      }
    } catch {
      /* ignore */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
      showToast("Please log in to view your dashboard.", "info");
      router.push("/?auth=login");
      setLoading(false);
      return;
    }
    try {
      const [ordRes, jobRes, msgRes, favRes] = await Promise.all([
        fetch("/api/orders/mine?limit=50", { headers, credentials: "include", cache: "no-store" }),
        fetch("/api/jobs/mine", { headers, credentials: "include", cache: "no-store" }).catch(
          () => null
        ),
        fetch("/api/messages/unread-count", {
          headers,
          credentials: "include",
          cache: "no-store",
        }).catch(() => null),
        fetch("/api/bookmarks?itemType=Service", {
          headers,
          credentials: "include",
          cache: "no-store",
        }).catch(() => null),
      ]);

      const ordData = await ordRes.json().catch(() => ({}));
      if (ordRes.ok) {
        const list = Array.isArray(ordData)
          ? ordData
          : Array.isArray(ordData.orders)
            ? ordData.orders
            : [];
        setOrders(list);
      }

      if (jobRes) {
        const jobData = await jobRes.json().catch(() => ({}));
        if (jobRes.ok) {
          const list = Array.isArray(jobData)
            ? jobData
            : Array.isArray(jobData.jobs)
              ? jobData.jobs
              : [];
          setJobs(list);
        }
      }

      if (msgRes) {
        const msgData = await msgRes.json().catch(() => ({}));
        if (msgRes.ok) setUnread(Number(msgData.unread || msgData.count || 0));
      }

      if (favRes) {
        const favData = await favRes.json().catch(() => ({}));
        if (favRes.ok) {
          const items = Array.isArray(favData)
            ? favData
            : Array.isArray(favData.bookmarks)
              ? favData.bookmarks
              : Array.isArray(favData.items)
                ? favData.items
                : [];
          // Normalize: bookmark may embed service
          const mapped: FavService[] = items
            .map((b: any) => {
              const s = b.item || b.service || b;
              const id = String(s._id || s.id || b.itemId || "").trim();
              if (!id) return null;
              return {
                _id: id,
                title: s.title,
                price: s.price,
                images: s.images,
                rating: s.rating,
                reviewsCount: s.reviewsCount,
                sellerName:
                  s.sellerName ||
                  s.sellerId?.displayName ||
                  s.sellerId?.fullName,
                sellerAvatar: s.sellerAvatar || s.sellerId?.avatar,
                level: s.level || s.sellerId?.level,
              } as FavService;
            })
            .filter(Boolean);
          setFavorites(mapped);
        }
      }
    } catch {
      showToast("Could not load dashboard data.", "error");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const activeOrders = useMemo(
    () =>
      orders.filter((o) =>
        ["pending", "in_escrow", "revision_requested", "disputed"].includes(
          String(o.status || "").toLowerCase()
        )
      ),
    [orders]
  );
  const completedOrders = useMemo(
    () =>
      orders.filter((o) => String(o.status || "").toLowerCase() === "completed"),
    [orders]
  );
  const cancelledOrders = useMemo(
    () =>
      orders.filter((o) => String(o.status || "").toLowerCase() === "cancelled"),
    [orders]
  );
  const pendingReviews = useMemo(
    () =>
      completedOrders.filter((o) => {
        // if rating field exists later, exclude rated
        return !(o as OrderRow & { rating?: number }).rating;
      }),
    [completedOrders]
  );

  const spentTotal = useMemo(
    () =>
      orders
        .filter((o) => String(o.status).toLowerCase() !== "cancelled")
        .reduce((s, o) => s + (Number(o.grandTotal) || Number(o.subtotal) || 0), 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (orderFilter === "active") return activeOrders;
    if (orderFilter === "completed") return completedOrders;
    if (orderFilter === "cancelled") return cancelledOrders;
    return orders;
  }, [orderFilter, activeOrders, completedOrders, cancelledOrders, orders]);

  const activity: ActivityItem[] = useMemo(() => {
    const items: ActivityItem[] = [];
    const sorted = [...orders].sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    sorted.slice(0, 8).forEach((o) => {
      const st = String(o.status || "").toLowerCase();
      let kind: ActivityItem["kind"] = "order";
      let title = "Order update";
      let text = orderTitle(o);
      if (st === "completed") {
        kind = "order";
        title = "Order completed";
        text = `${orderTitle(o)} is complete`;
      } else if (st === "in_escrow") {
        title = "Work in progress";
        text = `${sellerName(o)} is working on ${orderTitle(o)}`;
      } else if (st === "pending") {
        title = "Order placed";
        text = `Waiting on ${sellerName(o)} for ${orderTitle(o)}`;
      } else if (st === "revision_requested") {
        title = "Revision requested";
        text = orderTitle(o);
      } else if (st === "cancelled") {
        title = "Order cancelled";
        text = orderTitle(o);
      }
      items.push({
        id: o._id,
        kind,
        title,
        text,
        time: relativeTime(o.createdAt),
        href: `/orders/${o._id}`,
      });
    });
    if (unread > 0) {
      items.unshift({
        id: "msg-unread",
        kind: "message",
        title: "Unread messages",
        text: `You have ${unread} unread message${unread === 1 ? "" : "s"}`,
        time: "Now",
        href: "/messages",
      });
    }
    return items.slice(0, 10);
  }, [orders, unread]);

  const monthlyBars = useMemo(() => {
    // simple last-6-months spend buckets from orders
    const now = new Date();
    const months: { label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString(undefined, { month: "short" }),
        total: 0,
      });
    }
    orders.forEach((o) => {
      if (String(o.status).toLowerCase() === "cancelled") return;
      const t = o.createdAt ? new Date(o.createdAt) : null;
      if (!t || !Number.isFinite(t.getTime())) return;
      const idx = months.findIndex(
        (m, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
          return t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth();
        }
      );
      if (idx >= 0) months[idx].total += Number(o.grandTotal) || Number(o.subtotal) || 0;
    });
    const max = Math.max(...months.map((m) => m.total), 1);
    return months.map((m) => ({ ...m, pct: Math.round((m.total / max) * 100) }));
  }, [orders]);

  return (
    <div className="cd-shell">
      <div className="cd-layout">
        {/* Soft side rail */}
        <aside className="cd-rail" aria-label="Client dashboard navigation">
          <div className="cd-rail-brand">
            <span className="cd-rail-mark">
              <i className="fas fa-sparkles" />
            </span>
            <div>
              <strong>Client Hub</strong>
              <small>Buy · Brief · Track</small>
            </div>
          </div>

          <nav className="cd-rail-nav">
            {NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`cd-nav-btn${panel === n.id ? " is-active" : ""}`}
                onClick={() => setPanel(n.id)}
              >
                <i className={`fas ${n.icon}`} />
                <span>{n.label}</span>
                {n.id === "orders" && activeOrders.length > 0 && (
                  <em className="cd-nav-badge">{activeOrders.length}</em>
                )}
              </button>
            ))}
          </nav>

          <div className="cd-rail-foot">
            <Link href="/messages" className="cd-rail-link">
              <i className="fas fa-comments" />
              Messages
              {unread > 0 && <em className="cd-nav-badge">{unread > 99 ? "99+" : unread}</em>}
            </Link>
            <Link href="/client-settings" className="cd-rail-link">
              <i className="fas fa-sliders" />
              Settings
            </Link>
            <Link href="/client-orders-history" className="cd-rail-link">
              <i className="fas fa-clock-rotate-left" />
              Order history
            </Link>
          </div>
        </aside>

        <div className="cd-main">
          <header className="cd-topbar">
            <div>
              <p className="cd-eyebrow">Welcome back</p>
              <h1 className="cd-hello">{clientName}</h1>
            </div>
            <div className="cd-topbar-actions">
              <Link href="/search-results" className="cd-btn cd-btn-ghost">
                <i className="fas fa-magnifying-glass" /> Browse services
              </Link>
              <Link href="/jobs/create" className="cd-btn cd-btn-primary">
                <i className="fas fa-plus" /> Post a job
              </Link>
             
              <Link
  href={clientId ? `/client-profile/${clientId}` : "/client-settings"}
  className="cd-avatar-link"
  title="Your profile"
>
  <Image
    src={clientAvatar}
    alt=""
    width={40}
    height={40}
    className="cd-avatar"
  />
</Link>
              
            </div>
          </header>

          {loading ? (
            <div className="cd-loading">
              <i className="fas fa-circle-notch fa-spin" />
              <span>Loading your workspace…</span>
            </div>
          ) : (
            <>
              {/* ========== OVERVIEW ========== */}
              {panel === "overview" && (
                <section className="cd-panel">
                  <div className="cd-metrics">
                    <article className="cd-metric cd-metric-rose">
                      <div className="cd-metric-top">
                        <span>Active orders</span>
                        <i className="fas fa-bag-shopping" />
                      </div>
                      <strong>{activeOrders.length}</strong>
                      <button
                        type="button"
                        className="cd-metric-link"
                        onClick={() => {
                          setPanel("orders");
                          setOrderFilter("active");
                        }}
                      >
                        Manage orders <i className="fas fa-arrow-right" />
                      </button>
                    </article>
                    <article className="cd-metric cd-metric-mint">
                      <div className="cd-metric-top">
                        <span>Messages</span>
                        <i className="fas fa-comments" />
                      </div>
                      <strong>{unread}</strong>
                      <Link href="/messages" className="cd-metric-link">
                        Open inbox <i className="fas fa-arrow-right" />
                      </Link>
                    </article>
                    <article className="cd-metric cd-metric-sky">
                      <div className="cd-metric-top">
                        <span>Total spent</span>
                        <i className="fas fa-chart-line" />
                      </div>
                      <strong>{formatMoney(spentTotal)}</strong>
                      <button
                        type="button"
                        className="cd-metric-link"
                        onClick={() => setPanel("financials")}
                      >
                        View spending <i className="fas fa-arrow-right" />
                      </button>
                    </article>
                    <article className="cd-metric cd-metric-amber">
                      <div className="cd-metric-top">
                        <span>Pending reviews</span>
                        <i className="fas fa-star" />
                      </div>
                      <strong>{pendingReviews.length}</strong>
                      <button
                        type="button"
                        className="cd-metric-link"
                        onClick={() => setPanel("reviews")}
                      >
                        Leave feedback <i className="fas fa-arrow-right" />
                      </button>
                    </article>
                  </div>

                  <div className="cd-split">
                    <div className="cd-card">
                      <div className="cd-card-head">
                        <h2>Spending trend</h2>
                        <span className="cd-muted">Last 6 months</span>
                      </div>
                      <div className="cd-bars" aria-hidden>
                        {monthlyBars.map((m) => (
                          <div key={m.label} className="cd-bar-col">
                            <div className="cd-bar-track">
                              <div
                                className="cd-bar-fill"
                                style={{ height: `${Math.max(m.pct, 6)}%` }}
                                title={formatMoney(m.total)}
                              />
                            </div>
                            <span>{m.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="cd-card cd-activity-card">
                      <div className="cd-card-head">
                        <h2>Recent activity</h2>
                        <button
                          type="button"
                          className="cd-text-btn"
                          onClick={() => setPanel("orders")}
                        >
                          All orders
                        </button>
                      </div>
                      {activity.length === 0 ? (
                        <p className="cd-empty">No recent activity yet. Place an order to get started.</p>
                      ) : (
                        <ul className="cd-activity">
                          {activity.map((a) => (
                            <li key={a.id} className={`cd-activity-item kind-${a.kind}`}>
                              <span className="cd-activity-dot" aria-hidden />
                              <div className="cd-activity-body">
                                <div className="cd-activity-row">
                                  <strong>{a.title}</strong>
                                  <time>{a.time}</time>
                                </div>
                                <p>{a.text}</p>
                                {a.href && (
                                  <Link href={a.href} className="cd-activity-link">
                                    Open <i className="fas fa-chevron-right" />
                                  </Link>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="cd-card cd-quick">
                    <h2>Quick actions</h2>
                    <div className="cd-quick-grid">
                      <Link href="/search-results" className="cd-quick-tile">
                        <i className="fas fa-compass" />
                        <span>Find a service</span>
                      </Link>
                      <Link href="/jobs/create" className="cd-quick-tile">
                        <i className="fas fa-file-circle-plus" />
                        <span>Post a job</span>
                      </Link>
                      <Link href="/messages" className="cd-quick-tile">
                        <i className="fas fa-paper-plane" />
                        <span>Message sellers</span>
                      </Link>
                      <Link href="/client-settings" className="cd-quick-tile">
                        <i className="fas fa-user-gear" />
                        <span>Account settings</span>
                      </Link>
                    </div>
                  </div>
                </section>
              )}

              {/* ========== ORDERS ========== */}
              {panel === "orders" && (
                <section className="cd-panel">
                  <div className="cd-panel-head">
                    <div>
                      <h2>Order management</h2>
                      <p className="cd-muted">
                        Track deliveries, open details, and keep work moving.
                      </p>
                    </div>
                    <Link href="/client-orders-history" className="cd-btn cd-btn-ghost">
                      Full history
                    </Link>
                  </div>

                  <div className="cd-seg" role="tablist">
                    {(
                      [
                        ["active", "Active", activeOrders.length],
                        ["completed", "Completed", completedOrders.length],
                        ["cancelled", "Cancelled", cancelledOrders.length],
                        ["all", "All", orders.length],
                      ] as const
                    ).map(([key, label, count]) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={orderFilter === key}
                        className={`cd-seg-btn${orderFilter === key ? " is-active" : ""}`}
                        onClick={() => setOrderFilter(key)}
                      >
                        {label}
                        <em>{count}</em>
                      </button>
                    ))}
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="cd-empty-card">
                      <i className="fas fa-inbox" />
                      <h3>No orders here</h3>
                      <p>When you buy a service, it will show up in this list.</p>
                      <Link href="/search-results" className="cd-btn cd-btn-primary">
                        Browse services
                      </Link>
                    </div>
                  ) : (
                    <div className="cd-order-list">
                      {filteredOrders.map((o) => {
                        const due = dueLabel(o.dueAt);
                        return (
                          <article key={o._id} className="cd-order-card">
                            <div className="cd-order-left">
                              <Image
                                src={sellerAvatar(o)}
                                alt=""
                                width={48}
                                height={48}
                                className="cd-order-avatar"
                              />
                              <div>
                                <div className="cd-order-title-row">
                                  <h3>{orderTitle(o)}</h3>
                                  <span className={`cd-status ${statusClass(o.status)}`}>
                                    {statusLabel(o.status)}
                                  </span>
                                </div>
                                <p className="cd-order-meta">
                                  <span>{sellerName(o)}</span>
                                  <span className="cd-dot" />
                                  <span>{formatDate(o.createdAt)}</span>
                                  {o.orderNumber && (
                                    <>
                                      <span className="cd-dot" />
                                      <span>#{o.orderNumber}</span>
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="cd-order-right">
                              <div className="cd-order-price">{formatMoney(o.grandTotal ?? o.subtotal)}</div>
                              {due && (
                                <span className={`cd-due${due.urgent ? " is-urgent" : ""}`}>
                                  <i className="far fa-clock" /> {due.text}
                                </span>
                              )}
                              <div className="cd-order-actions">
                                <Link
                                  href={`/orders/${o._id}`}
                                  className="cd-btn cd-btn-primary cd-btn-sm"
                                >
                                  Manage
                                </Link>
                                <Link
                                  href="/messages"
                                  className="cd-btn cd-btn-ghost cd-btn-sm"
                                  title="Message seller"
                                >
                                  <i className="fas fa-comment" />
                                </Link>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* ========== JOBS ========== */}
              {panel === "jobs" && (
                <section className="cd-panel">
                  <div className="cd-panel-head">
                    <div>
                      <h2>My jobs</h2>
                      <p className="cd-muted">
                        Jobs you posted for freelancers to apply to.
                      </p>
                    </div>
                    <Link href="/jobs/create" className="cd-btn cd-btn-primary">
                      <i className="fas fa-plus" /> Post a job
                    </Link>
                  </div>

                  {jobs.length === 0 ? (
                    <div className="cd-empty-card">
                      <i className="fas fa-briefcase" />
                      <h3>No jobs posted yet</h3>
                      <p>
                        Describe what you need and freelancers will send proposals.
                      </p>
                      <Link href="/jobs/create" className="cd-btn cd-btn-primary">
                        Create your first job
                      </Link>
                    </div>
                  ) : (
                    <div className="cd-jobs-grid">
                      {jobs.map((j) => (
                        <article key={j._id} className="cd-job-card">
                          <div className="cd-job-top">
                            <span className="cd-job-cat">{j.category || "General"}</span>
                            <span className="cd-status st-progress">
                              {j.status || "open"}
                            </span>
                          </div>
                          <h3>
                            <Link href={`/jobs/${j._id}`}>
                              Looking for: {j.title || "Untitled job"}
                            </Link>
                          </h3>
                          <p className="cd-job-budget">
                            {formatMoney(j.budget ?? j.budgetMin ?? j.budgetMax)}
                            {typeof j.proposalsCount === "number" && (
                              <span> · {j.proposalsCount} proposals</span>
                            )}
                          </p>
                          <div className="cd-job-foot">
                            <span className="cd-muted">{formatDate(j.publishedAt || j.createdAt)}</span>
                            <Link href={`/jobs/${j._id}`} className="cd-text-btn">
                              View <i className="fas fa-arrow-right" />
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ========== FAVORITES ========== */}
              {panel === "favorites" && (
                <section className="cd-panel">
                  <div className="cd-panel-head">
                    <div>
                      <h2>Saved services</h2>
                      <p className="cd-muted">Services you bookmarked for later.</p>
                    </div>
                    <Link href="/search-results" className="cd-btn cd-btn-ghost">
                      Discover more
                    </Link>
                  </div>

                  {favorites.length === 0 ? (
                    <div className="cd-empty-card">
                      <i className="fas fa-heart" />
                      <h3>No saved services</h3>
                      <p>Tap the heart on a service page to save it here.</p>
                      <Link href="/search-results" className="cd-btn cd-btn-primary">
                        Browse marketplace
                      </Link>
                    </div>
                  ) : (
                    <div className="cd-fav-grid">
                      {favorites.map((s) => (
                        <Link
                          key={s._id}
                          href={`/services/details/${s._id}`}
                          className="cd-fav-card"
                        >
                          <div className="cd-fav-thumb">
                            <Image
                              src={s.images?.[0] || "/default-service.png"}
                              alt=""
                              width={320}
                              height={180}
                            />
                          </div>
                          <div className="cd-fav-body">
                            <p className="cd-fav-seller">
                              {s.sellerName || "Seller"}
                              {s.level ? <small> · {s.level}</small> : null}
                            </p>
                            <h3>{s.title || "Service"}</h3>
                            <div className="cd-fav-meta">
                              <span>
                                <i className="fas fa-star" />{" "}
                                {(s.rating ?? 0).toFixed(1)}
                              </span>
                              <strong>{formatMoney(s.price)}</strong>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ========== FINANCIALS ========== */}
              {panel === "financials" && (
                <section className="cd-panel">
                  <div className="cd-panel-head">
                    <div>
                      <h2>Spending & credits</h2>
                      <p className="cd-muted">
                        Overview of what you have paid on the platform.
                      </p>
                    </div>
                  </div>

                  <div className="cd-metrics cd-metrics-2">
                    <article className="cd-metric cd-metric-sky">
                      <div className="cd-metric-top">
                        <span>Lifetime spend</span>
                        <i className="fas fa-receipt" />
                      </div>
                      <strong>{formatMoney(spentTotal)}</strong>
                    </article>
                    <article className="cd-metric cd-metric-mint">
                      <div className="cd-metric-top">
                        <span>Completed orders</span>
                        <i className="fas fa-circle-check" />
                      </div>
                      <strong>{completedOrders.length}</strong>
                    </article>
                  </div>

                  <div className="cd-card">
                    <div className="cd-card-head">
                      <h2>Recent payments</h2>
                    </div>
                    {orders.length === 0 ? (
                      <p className="cd-empty">No transactions yet.</p>
                    ) : (
                      <div className="cd-table-wrap">
                        <table className="cd-table">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Description</th>
                              <th>Status</th>
                              <th>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...orders]
                              .sort(
                                (a, b) =>
                                  new Date(b.createdAt || 0).getTime() -
                                  new Date(a.createdAt || 0).getTime()
                              )
                              .slice(0, 12)
                              .map((o) => (
                                <tr key={o._id}>
                                  <td>{formatDate(o.createdAt)}</td>
                                  <td>
                                    <Link href={`/orders/${o._id}`}>{orderTitle(o)}</Link>
                                  </td>
                                  <td>
                                    <span className={`cd-status ${statusClass(o.status)}`}>
                                      {statusLabel(o.status)}
                                    </span>
                                  </td>
                                  <td className="cd-amt">
                                    {formatMoney(o.grandTotal ?? o.subtotal)}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <p className="cd-note">
                      Refunds from resolved disputes appear as credits once the admin
                      resolves the case. Withdrawal of credits depends on your payout
                      method in settings.
                    </p>
                  </div>
                </section>
              )}

              {/* ========== REVIEWS ========== */}
              {panel === "reviews" && (
                <section className="cd-panel">
                  <div className="cd-panel-head">
                    <div>
                      <h2>Ratings & reviews</h2>
                      <p className="cd-muted">
                        Share feedback on completed work — it helps other buyers.
                      </p>
                    </div>
                  </div>

                  <h3 className="cd-subhead">
                    Awaiting your review{" "}
                    <span className="cd-pill">{pendingReviews.length}</span>
                  </h3>

                  {pendingReviews.length === 0 ? (
                    <div className="cd-empty-card">
                      <i className="fas fa-star" />
                      <h3>You&apos;re all caught up</h3>
                      <p>Completed orders that still need a rating will show here.</p>
                    </div>
                  ) : (
                    <div className="cd-review-grid">
                      {pendingReviews.map((o) => (
                        <article key={o._id} className="cd-review-card">
                          <div className="cd-review-body">
                            <div className="cd-review-icon">
                              <i className="fas fa-box-open" />
                            </div>
                            <div>
                              <h4>{orderTitle(o)}</h4>
                              <p className="cd-muted">
                                Seller: <strong>{sellerName(o)}</strong>
                              </p>
                              <span className="cd-muted">{formatDate(o.deliveredAt || o.createdAt)}</span>
                            </div>
                          </div>
                          <Link
                            href={`/orders/${o._id}`}
                            className="cd-btn cd-btn-primary cd-btn-sm"
                          >
                            Rate this order
                          </Link>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ========== SUPPORT ========== */}
              {panel === "support" && (
                <section className="cd-panel">
                  <div className="cd-panel-head">
                    <div>
                      <h2>Support & help</h2>
                      <p className="cd-muted">Get help with orders, billing, or account issues.</p>
                    </div>
                  </div>

                  <div className="cd-support-grid">
                    <article className="cd-support-card">
                      <i className="fas fa-book-open" />
                      <h3>Guides</h3>
                      <p>How ordering, escrow, and delivery work on Thick 9.</p>
                      <Link href="/help/buying" className="cd-text-btn">
                        Learn more <i className="fas fa-arrow-right" />
                      </Link>
                    </article>
                    <article className="cd-support-card">
                      <i className="fas fa-envelope-open-text" />
                      <h3>Contact Support</h3>
                      <p>Reach the team for billing or account questions.</p>
                      <Link href="/contact-us" className="cd-text-btn">
                        Contact us <i className="fas fa-arrow-right" />
                      </Link>
                    </article>
                    <article className="cd-support-card">
                      <i className="fas fa-gavel" />
                      <h3>Disputes</h3>
                      <p>Open or track a dispute from the order detail page.</p>
                      <Link href="/client-orders-history" className="cd-text-btn">
                        Order history <i className="fas fa-arrow-right" />
                      </Link>
                    </article>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
      <div id="toast-container" />
    </div>
  );
}
