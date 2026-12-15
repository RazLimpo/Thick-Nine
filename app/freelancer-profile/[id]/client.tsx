// app/freelancer-profile/[id]/client.tsx
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/styles/pages/freelancer-profile.css";

type PublicUser = {
  _id: string;
  fullName?: string;
  displayName?: string;
  username?: string;
  avatar?: string;
  coverImage?: string;
  professionalTitle?: string;
  bio?: string;
  about?: string;
  level?: string;
  isVerified?: boolean;
  location?: { country?: string; city?: string };
  memberSince?: string;
  createdAt?: string;
  skills?: string[];
  skillMedia?: { url?: string; caption?: string; type?: string }[];
  portfolio?: {
    title?: string;
    image?: string;
    category?: string;
    url?: string;
  }[];
  experience?: {
    role?: string;
    company?: string;
    from?: string;
    to?: string;
    description?: string;
  }[];
  education?: { degree?: string; school?: string }[];
  metrics?: {
    responseRate?: number;
    onTimeDelivery?: number;
    orderCompletion?: number;
    avgRating?: number;
    reviewsCount?: number;
  };
  onlineStatus?: string;
  lastSeen?: string;
  lastActiveAt?: string;
};

type ServiceItem = {
  _id?: string;
  id?: string;
  title?: string;
  price?: number;
  images?: string[];
  rating?: number;
  reviewsCount?: number;
};

function getAuthHeaders(): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const t = localStorage.getItem("token");
    if (t) h.Authorization = `Bearer ${t}`;
  }
  return h;
}

function getMyUserId(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const u = JSON.parse(raw);
      return String(u._id || u.id || "");
    }
  } catch {
    /* ignore */
  }
  return localStorage.getItem("userId") || "";
}

function showToast(message: string, kind: "ok" | "err" = "ok") {
  const el = document.createElement("div");
  el.className = `toast ${kind === "err" ? "removed" : ""}`;
  el.innerHTML = `<i class="fas ${
    kind === "err" ? "fa-exclamation-circle" : "fa-check-circle"
  }"></i> ${message}`;
  let box = document.getElementById("toast-container");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast-container";
    document.body.appendChild(box);
  }
  box.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function fmtMemberSince(u: PublicUser): string {
  const d = u.memberSince || u.createdAt;
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString(undefined, {
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function isOnline(status?: string) {
  const s = (status || "").toLowerCase();
  return s === "online" || s === "active";
}

export default function FreelancerProfileClient({
  params,
}: {
  params: { id: string } | Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [myId, setMyId] = useState("");
  const [user, setUser] = useState<PublicUser | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fav, setFav] = useState(false);
  const [friendRelation, setFriendRelation] = useState<
    "self" | "friends" | "pending_outgoing" | "pending_incoming" | "none"
  >("none");
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [sending, setSending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    Promise.resolve(params).then((p) => setUserId(p.id));
    setMyId(getMyUserId());
  }, [params]);

  const isOwner = useMemo(() => {
    if (!userId || !myId) return false;
    return String(userId) === String(myId);
  }, [userId, myId]);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${userId}/public`, {
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Profile not found.");
        setUser(null);
        return;
      }
      const u = (data.user || data) as PublicUser;
      setUser({ ...u, _id: String(u._id || userId) });

      // Seller services (best-effort)
      try {
        const sr = await fetch(
          `/api/services?sellerId=${encodeURIComponent(userId)}&limit=6`,
          { headers: { Accept: "application/json" }, cache: "no-store" }
        );
        const sd = await sr.json().catch(() => ({}));
        const list = Array.isArray(sd)
          ? sd
          : Array.isArray(sd.services)
            ? sd.services
            : [];
        setServices(list.slice(0, 6));
      } catch {
        setServices([]);
      }

      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (token && String(userId) !== getMyUserId()) {
          const br = await fetch(
            `/api/bookmarks/check?itemType=User&itemId=${encodeURIComponent(userId)}`,
            {
              headers: getAuthHeaders(),
              credentials: "include",
              cache: "no-store",
            }
          );
          const bd = await br.json().catch(() => ({}));
          if (br.ok) {
            setFav(Boolean(bd.bookmarked || bd.exists || bd.isBookmarked));
          }
          const fr = await fetch(`/api/friends/status/${userId}`, {
            headers: getAuthHeaders(),
            credentials: "include",
            cache: "no-store",
          });
          const fd = await fr.json().catch(() => ({}));
          if (fr.ok && fd.relation) setFriendRelation(fd.relation);
        } else if (String(userId) === getMyUserId()) {
          setFriendRelation("self");
        }
      } catch {
        /* optional */
      }
    } catch {
      setError("Network error loading profile.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  // Presence batch (shared)
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ ids: [userId] }),
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        const map = data.statuses || data.presence || {};
        const st = map[userId] || map[String(userId)];
        if (!cancelled && st && user) {
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  onlineStatus:
                    typeof st === "string" ? st : st.status || prev.onlineStatus,
                }
              : prev
          );
        }
      } catch {
        /* ignore */
      }
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [userId, user?._id]);

  const displayName =
    user?.displayName || user?.fullName || user?.username || "Freelancer";
  const title =
    user?.professionalTitle || "Freelancer on Thick 9";
  const about = user?.about || user?.bio || "";
  const skills = user?.skills || [];
  const m = user?.metrics || {};
  const success =
    m.orderCompletion ?? m.responseRate ?? null;
  const rating = m.avgRating ?? null;
  const reviewsCount = m.reviewsCount ?? 0;
  const onTime = m.onTimeDelivery ?? null;
  const location =
    [user?.location?.city, user?.location?.country].filter(Boolean).join(", ") ||
    user?.location?.country ||
    "—";

  const toggleFav = async () => {
    if (isOwner) {
      showToast("You can’t favorite your own profile", "err");
      return;
    }
    if (!localStorage.getItem("token")) {
      showToast("Sign in to save favorites", "err");
      return;
    }
    try {
      if (fav) {
        await fetch(`/api/bookmarks?itemType=User&itemId=${userId}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
          credentials: "include",
        });
        setFav(false);
        showToast("Removed from favorites");
      } else {
        const res = await fetch("/api/bookmarks", {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ itemType: "User", itemId: userId }),
        });
        if (!res.ok) throw new Error("fail");
        setFav(true);
        showToast("Added to favorites");
      }
    } catch {
      showToast("Could not update favorite", "err");
    }
  };

  const sendMessage = async () => {
    if (isOwner) {
      showToast("You can’t message yourself", "err");
      return;
    }
    if (!msgText.trim()) {
      showToast("Write a message first", "err");
      return;
    }
    if (!localStorage.getItem("token")) {
      showToast("Sign in to message", "err");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          recipientId: userId,
          initialMessage: msgText.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed");
      setMsgOpen(false);
      setMsgText("");
      showToast("Conversation started");
      if (data.conversationId) {
        router.push(`/messages?c=${data.conversationId}`);
      } else {
        router.push("/messages");
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not send", "err");
    } finally {
      setSending(false);
    }
  };

  const submitReport = async () => {
    if (isOwner) {
      showToast("You can’t report yourself", "err");
      return;
    }
    if (!reportReason || !reportDetails.trim()) {
      showToast("Reason and details are required", "err");
      return;
    }
    setReporting(true);
    try {
      const res = await fetch("/api/profile-reports", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          targetUserId: userId,
          reason: reportReason,
          details: reportDetails.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed");
      setReportOpen(false);
      setReportReason("");
      setReportDetails("");
      showToast("Report submitted");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not report", "err");
    } finally {
      setReporting(false);
    }
  };

  const shareProfile = async () => {
    const url =
      typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("Link copied");
      }
    } catch {
      showToast("Could not share", "err");
    }
  };

  const friendAction = async () => {
    if (isOwner || friendRelation === "self") {
      showToast("That’s you", "err");
      return;
    }
    if (!localStorage.getItem("token")) {
      showToast("Sign in first", "err");
      return;
    }
    try {
      if (friendRelation === "none") {
        const res = await fetch("/api/friends/request", {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ toUserId: userId }),
        });
        if (!res.ok) throw new Error("fail");
        setFriendRelation("pending_outgoing");
        showToast("Friend request sent");
      } else {
        showToast("Request already pending or friends");
      }
    } catch {
      showToast("Could not update friend request", "err");
    }
  };

  if (loading) {
    return (
      <main className="fp-shell">
        <div className="fp-wrap">
          <div className="fp-loading">
            <i className="fas fa-spinner fa-spin" /> Loading profile…
          </div>
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="fp-shell">
        <div className="fp-wrap">
          <div className="fp-card fp-empty">
            <p>{error || "Profile not found."}</p>
            <Link href="/" className="fp-btn fp-btn-primary" style={{ marginTop: 12 }}>
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="fp-shell">
      <div className="fp-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">{displayName}</span>
        </nav>

        {isOwner && (
          <div className="fp-owner-banner">
            <span>
              This is your public freelancer profile — how clients see you.
            </span>
            <Link href="/freelancer-settings" className="fp-btn fp-btn-sm fp-btn-primary">
              Edit profile
            </Link>
          </div>
        )}

        {/* Hero */}
        <header className="fp-hero">
          <div className="fp-hero-cover">
            {user.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.coverImage} alt="" />
            ) : user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar} alt="" />
            ) : null}
          </div>
          <div className="fp-hero-body">
            <div className="fp-avatar-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="fp-avatar"
                src={user.avatar || "/default-avatar.png"}
                alt={displayName}
              />
              <span
                className={`fp-presence ${
                  isOnline(user.onlineStatus) ? "is-online" : ""
                }`}
                title={isOnline(user.onlineStatus) ? "Online" : "Offline"}
              />
            </div>
            <div className="fp-hero-text">
              <div className="fp-kicker">
                {user.isVerified && (
                  <>
                    <i className="fas fa-shield-alt" /> Verified ·{" "}
                  </>
                )}
                {user.level || "Freelancer"}
              </div>
              <h1>{displayName}</h1>
              <p className="fp-title">{title}</p>
              <div className="fp-meta-row">
                <span>
                  <i className="fas fa-user" /> Since {fmtMemberSince(user)}
                </span>
                <span>
                  <i className="fas fa-map-marker-alt" /> {location}
                </span>
              </div>
            </div>
            <div className="fp-hero-actions">
              {!isOwner && (
                <button
                  type="button"
                  className="fp-btn fp-btn-primary"
                  onClick={() => setMsgOpen(true)}
                >
                  Hire / Message <span aria-hidden>→</span>
                </button>
              )}
              {isOwner && (
                <Link href="/post-service" className="fp-btn fp-btn-light">
                  Post a service
                </Link>
              )}
            </div>
          </div>
        </header>

        <div className="fp-layout">
          <div className="fp-main">
            {/* Metrics */}
            <div className="fp-metrics">
              <div className="fp-metric fp-m-blue">
                <strong>
                  {success != null ? `${Math.round(success)}%` : "—"}
                </strong>
                <span>Order completion</span>
              </div>
              <div className="fp-metric fp-m-amber">
                <strong>
                  {rating != null ? Number(rating).toFixed(1) : "—"}
                </strong>
                <span>
                  Avg rating
                  {reviewsCount ? ` (${reviewsCount})` : ""}
                </span>
              </div>
              <div className="fp-metric fp-m-green">
                <strong>
                  {onTime != null ? `${Math.round(onTime)}%` : "—"}
                </strong>
                <span>On-time delivery</span>
              </div>
            </div>

            {/* About */}
            <section className="fp-card">
              <h2>About</h2>
              {about ? (
                <p className="fp-muted" style={{ whiteSpace: "pre-wrap" }}>
                  {about}
                </p>
              ) : (
                <p className="fp-muted">No bio yet.</p>
              )}
            </section>

            {/* Skills */}
            <section className="fp-card">
              <h2>Skills</h2>
              {skills.length ? (
                <div className="fp-tags">
                  {skills.map((s) => (
                    <span key={s} className="fp-tag">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="fp-muted">No skills listed.</p>
              )}
            </section>

            {/* Services */}
            <section className="fp-card">
              <div className="fp-card-head">
                <h2>Services</h2>
                {services.length > 0 && (
                  <Link
                    href={`/search-results?seller=${userId}`}
                    className="fp-muted"
                    style={{ fontWeight: 700, fontSize: "0.85rem" }}
                  >
                    View all
                  </Link>
                )}
              </div>
              {services.length === 0 ? (
                <p className="fp-muted">No active services listed.</p>
              ) : (
                <div className="fp-svc-grid">
                  {services.map((svc) => {
                    const id = svc._id || svc.id;
                    const img = svc.images?.[0];
                    return (
                      <Link
                        key={id}
                        href={`/services/details/${id}`}
                        className="fp-svc-card"
                      >
                        <div className="fp-svc-thumb">
                          {img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt="" />
                          ) : null}
                        </div>
                        <div className="fp-svc-body">
                          <h3>{svc.title || "Service"}</h3>
                          <div className="fp-svc-meta">
                            <span>
                              <i className="fas fa-star" style={{ color: "#eab308" }} />{" "}
                              {svc.rating != null
                                ? Number(svc.rating).toFixed(1)
                                : "—"}
                              {svc.reviewsCount
                                ? ` (${svc.reviewsCount})`
                                : ""}
                            </span>
                            <strong>
                              {svc.price != null ? `$${svc.price}` : "—"}
                            </strong>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Portfolio */}
            {(user.portfolio?.length || 0) > 0 && (
              <section className="fp-card">
                <h2>Portfolio</h2>
                <div className="fp-svc-grid">
                  {user.portfolio!.slice(0, 6).map((p, i) => (
                    <div key={i} className="fp-svc-card" style={{ cursor: "default" }}>
                      <div className="fp-svc-thumb">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image} alt={p.title || ""} />
                        ) : null}
                      </div>
                      <div className="fp-svc-body">
                        <h3>{p.title || "Project"}</h3>
                        {p.category && (
                          <div className="fp-svc-meta">
                            <span>{p.category}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Experience */}
            {(user.experience?.length || 0) > 0 && (
              <section className="fp-card">
                <h2>Experience</h2>
                <div className="fp-timeline">
                  {user.experience!.map((ex, i) => (
                    <div key={i} className="fp-tl-item">
                      <span className="fp-tl-dot" />
                      <div>
                        <strong>{ex.role || "Role"}</strong>
                        <em>
                          {ex.company || ""}
                          {ex.from || ex.to
                            ? ` · ${ex.from || ""} – ${ex.to || "Present"}`
                            : ""}
                        </em>
                        {ex.description && <p>{ex.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Education */}
            {(user.education?.length || 0) > 0 && (
              <section className="fp-card">
                <h2>Education</h2>
                <div className="fp-tags">
                  {user.education!.map((ed, i) => (
                    <span key={i} className="fp-tag">
                      {ed.degree}
                      {ed.school ? ` — ${ed.school}` : ""}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="fp-side">
            <div className="fp-card fp-side-card">
              <h3>
                <i className="fas fa-bolt" /> Actions
              </h3>
              <div className="fp-actions-row">
                {!isOwner && (
                  <button
                    type="button"
                    className="fp-icon-btn"
                    title="Message"
                    onClick={() => setMsgOpen(true)}
                  >
                    <i className="fas fa-envelope" />
                  </button>
                )}
                <button
                  type="button"
                  className={`fp-icon-btn ${fav ? "is-on" : ""}`}
                  title="Favorite"
                  onClick={toggleFav}
                >
                  <i className={`${fav ? "fas" : "far"} fa-heart`} />
                </button>
                <button
                  type="button"
                  className="fp-icon-btn"
                  title="Share"
                  onClick={shareProfile}
                >
                  <i className="fas fa-share-alt" />
                </button>
                {!isOwner && (
                  <button
                    type="button"
                    className="fp-icon-btn"
                    title="Add friend"
                    onClick={friendAction}
                  >
                    <i className="fas fa-user-plus" />
                  </button>
                )}
                <button
                  type="button"
                  className="fp-icon-btn"
                  title="Video call"
                  onClick={() =>
                    showToast("Video calls coming later (WebRTC)", "err")
                  }
                >
                  <i className="fas fa-video" />
                </button>
                {!isOwner && (
                  <button
                    type="button"
                    className="fp-icon-btn"
                    title="Report"
                    onClick={() => setReportOpen(true)}
                  >
                    <i className="fas fa-flag" />
                  </button>
                )}
              </div>
            </div>

            <div className="fp-card fp-side-card">
              <h3>
                <i className="fas fa-chart-line" /> Performance
              </h3>
              <div className="fp-stat-row">
                <span className="fp-muted">On-time delivery</span>
                <strong>
                  {onTime != null ? `${Math.round(onTime)}%` : "—"}
                </strong>
              </div>
              <div className="fp-bar">
                <span style={{ width: `${Math.min(100, onTime || 0)}%` }} />
              </div>
              <div className="fp-stat-row">
                <span className="fp-muted">Response rate</span>
                <strong>
                  {m.responseRate != null
                    ? `${Math.round(m.responseRate)}%`
                    : "—"}
                </strong>
              </div>
              <div className="fp-bar">
                <span
                  style={{
                    width: `${Math.min(100, m.responseRate || 0)}%`,
                  }}
                />
              </div>
            </div>

            {isOwner && (
              <div className="fp-card fp-side-card">
                <h3>
                  <i className="fas fa-th-large" /> Your tools
                </h3>
                <div className="fp-link-list">
                  <Link href="/freelancer-orders">
                    <i className="fas fa-shopping-basket" /> Orders
                    <i className="fas fa-chevron-right" />
                  </Link>
                  <Link href="/freelancer-analytics">
                    <i className="fas fa-chart-pie" /> Analytics
                    <i className="fas fa-chevron-right" />
                  </Link>
                  <Link href="/freelancer-settings">
                    <i className="fas fa-cog" /> Settings
                    <i className="fas fa-chevron-right" />
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Message modal */}
      {msgOpen && (
        <div
          className="fp-modal-bg"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMsgOpen(false);
          }}
        >
          <div className="fp-modal" role="dialog" aria-modal>
            <button
              type="button"
              className="close"
              onClick={() => setMsgOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
            <h3>Message {displayName}</h3>
            <p className="sub">Starts a conversation in Messages.</p>
            <textarea
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              maxLength={500}
              placeholder="Hi — I’m interested in your services…"
            />
            <button
              type="button"
              className="fp-btn fp-btn-primary"
              disabled={sending}
              onClick={sendMessage}
              style={{ width: "100%" }}
            >
              {sending ? "Sending…" : "Send message"}
            </button>
          </div>
        </div>
      )}

      {/* Report modal */}
      {reportOpen && (
        <div
          className="fp-modal-bg"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReportOpen(false);
          }}
        >
          <div className="fp-modal" role="dialog" aria-modal>
            <button
              type="button"
              className="close"
              onClick={() => setReportOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
            <h3>Report profile</h3>
            <p className="sub">Help us keep Thick 9 safe.</p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            >
              <option value="">Select a reason…</option>
              <option value="spam">Spam or misleading</option>
              <option value="harassment">Harassment</option>
              <option value="scam">Scam / fraud</option>
              <option value="other">Other</option>
            </select>
            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Additional details…"
            />
            <button
              type="button"
              className="fp-btn fp-btn-primary"
              disabled={reporting}
              onClick={submitReport}
              style={{ width: "100%" }}
            >
              {reporting ? "Submitting…" : "Submit report"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
