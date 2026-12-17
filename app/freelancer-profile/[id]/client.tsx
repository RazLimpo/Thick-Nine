// app/freelancer-profile/[id]/client.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  tagline?: string;
  bio?: string;
  about?: string;
  level?: string;
  isVerified?: boolean;
  location?: { country?: string; city?: string };
  memberSince?: string;
  createdAt?: string;
  skills?: string[];
  skillMedia?: {
    url?: string;
    caption?: string;
    type?: string;
    thumbnail?: string;
  }[];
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
    repeatHireRate?: number;
    avgResponseHours?: number;
    totalJobs?: number;
    totalHours?: number;
  };
  availability?: {
    status?: string;
    note?: string;
    workloadPercent?: number;
  };
  onlineStatus?: string;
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

type ReviewItem = {
  _id?: string;
  rating?: number;
  comment?: string;
  text?: string;
  createdAt?: string;
  clientName?: string;
  clientAvatar?: string;
  buyerName?: string;
  buyerAvatar?: string;
};

type FriendMini = {
  _id?: string;
  id?: string;
  name?: string;
  fullName?: string;
  displayName?: string;
  avatar?: string;
  title?: string;
  onlineStatus?: string;
  addedAt?: string;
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
  return localStorage.getItem("userId") || localStorage.getItem("id") || "";
}

function showToast(message: string, kind: "ok" | "err" = "ok") {
  let box = document.getElementById("toast-container");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast-container";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = `toast ${kind === "err" ? "removed" : ""}`;
  el.innerHTML = `<i class="fas ${
    kind === "err" ? "fa-exclamation-circle" : "fa-check-circle"
  }"></i> ${message}`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function isOnline(s?: string) {
  const v = (s || "").toLowerCase();
  return v === "online" || v === "active";
}

function fmtMemberSince(u: PublicUser) {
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

function fmtDate(d?: string) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString(undefined, {
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function nameOf(u: PublicUser) {
  return u.displayName || u.fullName || u.username || "Freelancer";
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
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [mutual, setMutual] = useState<FriendMini[]>([]);
  const [recentFriends, setRecentFriends] = useState<FriendMini[]>([]);
  const [savedClients, setSavedClients] = useState<FriendMini[]>([]);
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
  const [mutualOpen, setMutualOpen] = useState(false);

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
      setReviews(
        Array.isArray(data.reviews)
          ? data.reviews
          : Array.isArray(data.reviewsReceived)
            ? data.reviewsReceived
            : []
      );
      setMutual(Array.isArray(data.mutual) ? data.mutual : []);
      setRecentFriends(
        Array.isArray(data.recentFriends) ? data.recentFriends : []
      );
      setSavedClients(
        Array.isArray(data.savedClients) ? data.savedClients : []
      );

      try {
        const sr = await fetch(
          `/api/services?sellerId=${encodeURIComponent(userId)}&limit=8`,
          { headers: { Accept: "application/json" }, cache: "no-store" }
        );
        const sd = await sr.json().catch(() => ({}));
        const list = Array.isArray(sd)
          ? sd
          : Array.isArray(sd.services)
            ? sd.services
            : [];
        setServices(list.slice(0, 8));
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
          if (br.ok)
            setFav(Boolean(bd.bookmarked || bd.exists || bd.isBookmarked));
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
        if (!cancelled && st) {
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  onlineStatus:
                    typeof st === "string"
                      ? st
                      : st.status || prev.onlineStatus,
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
  }, [userId]);

  const toggleFav = async () => {
    if (isOwner) return showToast("You can’t favorite yourself", "err");
    if (!localStorage.getItem("token"))
      return showToast("Sign in to save favorites", "err");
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

  const friendAction = async () => {
    if (isOwner) return showToast("That’s you", "err");
    if (!localStorage.getItem("token"))
      return showToast("Sign in first", "err");
    if (friendRelation !== "none")
      return showToast("Already friends or request pending");
    try {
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
    } catch {
      showToast("Could not send friend request", "err");
    }
  };

  const shareProfile = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share && user)
        await navigator.share({ title: nameOf(user), url });
      else {
        await navigator.clipboard.writeText(url);
        showToast("Profile link copied");
      }
    } catch {
      showToast("Could not share", "err");
    }
  };

  const sendMessage = async () => {
    if (isOwner) return showToast("You can’t message yourself", "err");
    if (!msgText.trim()) return showToast("Write a message first", "err");
    if (!localStorage.getItem("token"))
      return showToast("Sign in to message", "err");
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
      router.push(
        data.conversationId
          ? `/messages?c=${data.conversationId}`
          : "/messages"
      );
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not send", "err");
    } finally {
      setSending(false);
    }
  };

  const submitReport = async () => {
    if (isOwner) return showToast("You can’t report yourself", "err");
    if (!reportReason || !reportDetails.trim())
      return showToast("Reason and details required", "err");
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

  if (loading) {
    return (
      <div className="fp-loading">
        <i className="fas fa-spinner fa-spin" /> Loading profile…
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="fp-error">
        <p>{error || "Profile not found."}</p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 12 }}>
          Home
        </Link>
      </div>
    );
  }

  const displayName = nameOf(user);
  const title = user.professionalTitle || "Freelancer";
  const tagline =
    user.tagline ||
    (user.skills?.length
      ? user.skills.slice(0, 3).join(" · ")
      : "Professional on Thick 9");
  const about = user.about || user.bio || "";
  const m = user.metrics || {};
  const success = m.orderCompletion ?? null;
  const rating = m.avgRating ?? null;
  const reviewsCount = m.reviewsCount ?? reviews.length;
  const onTime = m.onTimeDelivery ?? null;
  const repeatHire = m.repeatHireRate ?? null;
  const responseLabel =
    m.avgResponseHours != null
      ? m.avgResponseHours < 1
        ? "<1h"
        : `${Math.round(m.avgResponseHours)}h`
      : "—";
  const location =
    [user.location?.city, user.location?.country].filter(Boolean).join(", ") ||
    user.location?.country ||
    "—";
  const workload = user.availability?.workloadPercent ?? 0;
  const online = isOnline(user.onlineStatus);
  const availStatus =
    user.availability?.status || (online ? "Available Now" : "Away");
  const availNote =
    user.availability?.note ||
    (user.skills?.[0] ? `Open to ${user.skills[0]} projects` : "Open to work");
  const portfolio = user.portfolio || [];
  const skillMedia = user.skillMedia || [];
  const experience = user.experience || [];
  const education = user.education || [];
  const skills = user.skills || [];
  const cover = user.coverImage || user.avatar || "";

  return (
    <>
      <div className="profile-page-wrapper">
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
            <Link href="/freelancer-settings" className="btn btn-primary btn-sm">
              Edit profile
            </Link>
          </div>
        )}

        <div className="profile-container">
          <aside className="profile-sidebar">
            {/* Hero — redesigned, same features */}
            <section className="hero-card">
              <div className="hero-bg">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" />
                ) : null}
                <div className="dark-gradient-overlay" />
              </div>

              <div className="glass-top-bar">
                <div className="rank-badge">
                  <i className="fas fa-shield-alt" />
                  <span>
                    {user.isVerified ? "Verified" : user.level || "Member"}
                  </span>
                </div>
                <div className="user-profile">
                  <div
                    className="online-status-glow"
                    title={online ? "Online" : "Offline"}
                  >
                    <div
                      className="status-dot"
                      style={{
                        background: online ? "#22c55e" : "#94a3b8",
                        animation: online ? undefined : "none",
                        boxShadow: online ? undefined : "none",
                      }}
                    />
                  </div>
                  <span className="user-name">{displayName}</span>
                </div>
              </div>

              <div className="hero-content">
                <div className="hero-avatar-block">
                  <div className="hero-avatar-ring">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={user.avatar || "/default-avatar.png"}
                      alt={displayName}
                    />
                    <span
                      className={`status-dot ${online ? "online" : ""}`}
                      style={{
                        background: online ? "#22c55e" : "#94a3b8",
                      }}
                    />
                  </div>
                </div>
                <div className="text-wrapper">
                  <div className="text-line faint-line">I&apos;m a</div>
                  <div className="text-line designation">{title}</div>
                  <div className="text-line sub-text">{tagline}</div>
                </div>
              </div>

              <div className="hero-bottom-meta">
                <div className="meta-item">
                  <i className="fas fa-user" />
                  <span>Since {fmtMemberSince(user)}</span>
                </div>
                <div className="meta-item location">
                  <i className="fas fa-map-marker-alt" />
                  <span>{location}</span>
                </div>
              </div>
            </section>

            <section className="glass-sidebar-widget hire-wrap">
              {isOwner ? (
                <Link href="/post-service" className="hire-me-btn">
                  Post a service <span className="arrow">→</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="hire-me-btn"
                  onClick={() => setMsgOpen(true)}
                >
                  Hire Me <span className="arrow">→</span>
                </button>
              )}
            </section>

            <section className="social-glass-dock">
              {!isOwner && (
                <button
                  type="button"
                  className="social-icon"
                  title="Message"
                  onClick={() => setMsgOpen(true)}
                >
                  <i className="fas fa-envelope" />
                </button>
              )}
              <button
                type="button"
                className="social-icon"
                title="Video Call"
                onClick={() =>
                  showToast("Video calls coming later (WebRTC)", "err")
                }
              >
                <i className="fas fa-video" />
              </button>
              <button
                type="button"
                className={`social-icon ${fav ? "is-on" : ""}`}
                title={fav ? "Remove favorite" : "Favorite"}
                onClick={toggleFav}
              >
                <i className={`${fav ? "fas" : "far"} fa-heart`} />
              </button>
              <button
                type="button"
                className="social-icon"
                title="Share"
                onClick={shareProfile}
              >
                <i className="fas fa-share-alt" />
              </button>
              {!isOwner && (
                <button
                  type="button"
                  className="social-icon"
                  title="Add friend"
                  onClick={friendAction}
                >
                  <i
                    className={`fas ${
                      friendRelation === "friends" ||
                      friendRelation === "pending_outgoing"
                        ? "fa-check"
                        : "fa-user-plus"
                    }`}
                  />
                </button>
              )}
              {!isOwner && (
                <button
                  type="button"
                  className="social-icon report-style"
                  title="Report"
                  onClick={() => setReportOpen(true)}
                >
                  <i className="fas fa-flag" />
                </button>
              )}
            </section>

            <section className="glass-sidebar-widget secondary-widget">
              <div className="widget-header">
                <h3 className="widget-title">
                  <i className="fas fa-calendar-check" /> Availability
                </h3>
              </div>
              <div className="availability-status-box">
                <div className="status-main">
                  <span className="status-badge-glow">{availStatus}</span>
                  <p className="status-subtext">{availNote}</p>
                </div>
                <div className="load-bar-container">
                  <div className="load-label">
                    <span>Current Workload</span>
                    <span>{workload}%</span>
                  </div>
                  <div className="load-track">
                    <div
                      className="load-fill"
                      style={{ width: `${Math.min(100, workload)}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {(isOwner || savedClients.length > 0) && (
              <section className="glass-sidebar-widget secondary-widget">
                <div className="widget-header">
                  <h3 className="widget-title">
                    <i className="fas fa-bookmark" /> Saved Clients
                  </h3>
                  {isOwner && (
                    <Link
                      href="/freelancer-clients"
                      className="widget-action-link"
                    >
                      Manage
                    </Link>
                  )}
                </div>
                <div className="quick-connect-list">
                  {savedClients.length === 0 ? (
                    <p className="status-subtext">No saved clients yet.</p>
                  ) : (
                    savedClients.slice(0, 4).map((c) => {
                      const id = c._id || c.id;
                      const nm =
                        c.displayName || c.fullName || c.name || "Client";
                      return (
                        <div key={id || nm} className="connect-item">
                          <div className="connect-avatar">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={c.avatar || "/default-avatar.png"}
                              alt=""
                            />
                            <span
                              className={`status-dot ${
                                isOnline(c.onlineStatus) ? "online" : "away"
                              }`}
                            />
                          </div>
                          <div className="connect-info">
                            <span className="connect-name">{nm}</span>
                            <span className="connect-role">
                              {c.title || "Client"}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            <section className="glass-sidebar-widget secondary-widget">
              <div className="widget-header">
                <h3 className="widget-title">
                  <i className="fas fa-users" /> Mutual Friends
                </h3>
                {mutual.length > 0 && (
                  <button
                    type="button"
                    className="widget-action-link"
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                    onClick={() => setMutualOpen(true)}
                  >
                    View All
                  </button>
                )}
              </div>
              <div className="mutual-friends-display">
                {mutual.length === 0 ? (
                  <p className="mutual-text">No mutual connections yet.</p>
                ) : (
                  <>
                    <div className="mutual-avatars-stack">
                      {mutual.slice(0, 3).map((f, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={f._id || f.id || i}
                          src={f.avatar || "/default-avatar.png"}
                          alt=""
                          className="stack-img"
                        />
                      ))}
                      {mutual.length > 3 && (
                        <div className="stack-count">+{mutual.length - 3}</div>
                      )}
                    </div>
                    <p className="mutual-text">
                      <strong>
                        {mutual[0]?.displayName ||
                          mutual[0]?.fullName ||
                          mutual[0]?.name ||
                          "Someone"}
                      </strong>
                      {mutual.length > 1
                        ? ` and ${mutual.length - 1} others`
                        : ""}{" "}
                      mutual.
                    </p>
                  </>
                )}
              </div>
            </section>

            {recentFriends.length > 0 && (
              <section className="glass-sidebar-widget secondary-widget">
                <div className="widget-header">
                  <h3 className="widget-title">
                    <i className="fas fa-user-friends" /> Recent Friends
                  </h3>
                </div>
                <div className="recent-friends-list">
                  {recentFriends.slice(0, 5).map((f, i) => {
                    const id = f._id || f.id;
                    const nm =
                      f.displayName || f.fullName || f.name || "Friend";
                    return (
                      <div key={id || i} className="friend-mini-card">
                        <div className="friend-avatar-wrapper">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={f.avatar || "/default-avatar.png"}
                            alt=""
                            className="friend-img"
                          />
                          <span
                            className={`status-dot ${
                              isOnline(f.onlineStatus) ? "online" : ""
                            }`}
                          />
                        </div>
                        <div className="friend-meta">
                          <span className="friend-name">{nm}</span>
                          <span className="friend-time">
                            {f.addedAt
                              ? `Added ${fmtDate(f.addedAt)}`
                              : "Connected"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="glass-sidebar-widget secondary-widget">
              <div className="widget-header">
                <h3 className="widget-title">
                  <i className="fas fa-chart-line" /> Account Statistics
                </h3>
              </div>
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-info">
                    <span className="stat-label">Job Success Rate</span>
                    <span className="stat-value">
                      {success != null ? `${Math.round(success)}%` : "—"}
                    </span>
                  </div>
                  <div className="stat-progress-bar">
                    <div
                      className="stat-progress-fill"
                      style={{ width: `${Math.min(100, success ?? 0)}%` }}
                    />
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-info">
                    <span className="stat-label">On-Time Delivery</span>
                    <span className="stat-value">
                      {onTime != null ? `${Math.round(onTime)}%` : "—"}
                    </span>
                  </div>
                  <div className="stat-progress-bar">
                    <div
                      className="stat-progress-fill"
                      style={{ width: `${Math.min(100, onTime ?? 0)}%` }}
                    />
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-info">
                    <span className="stat-label">Repeat Hire Rate</span>
                    <span className="stat-value">
                      {repeatHire != null
                        ? `${Math.round(repeatHire)}%`
                        : "—"}
                    </span>
                  </div>
                  <div className="stat-progress-bar">
                    <div
                      className="stat-progress-fill"
                      style={{
                        width: `${Math.min(100, repeatHire ?? 0)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="stats-summary-footer">
                <div className="summary-box">
                  <span className="summary-num">
                    {m.totalJobs != null ? m.totalJobs : reviewsCount || "—"}
                  </span>
                  <span className="summary-label">Total Jobs</span>
                </div>
                <div className="summary-box">
                  <span className="summary-num">
                    {m.totalHours != null
                      ? m.totalHours >= 1000
                        ? `${(m.totalHours / 1000).toFixed(1)}k`
                        : m.totalHours
                      : "—"}
                  </span>
                  <span className="summary-label">Hours</span>
                </div>
              </div>
            </section>

            {isOwner && (
              <section className="glass-sidebar-widget secondary-widget">
                <div className="widget-header">
                  <h3 className="widget-title">
                    <i className="fas fa-th-large" /> Dashboard Overview
                  </h3>
                </div>
                <div className="dashboard-links-list">
                  <Link href="/freelancer-orders" className="dash-link-item">
                    <div className="dash-link-icon">
                      <i className="fas fa-shopping-basket" />
                    </div>
                    <div className="dash-link-content">
                      <span className="dash-link-label">Active Orders</span>
                      <span className="dash-link-count">Manage queue</span>
                    </div>
                    <i className="fas fa-chevron-right dash-arrow" />
                  </Link>
                  <Link
                    href="/freelancer-analytics"
                    className="dash-link-item"
                  >
                    <div className="dash-link-icon">
                      <i className="fas fa-wallet" />
                    </div>
                    <div className="dash-link-content">
                      <span className="dash-link-label">
                        Earnings &amp; analytics
                      </span>
                      <span className="dash-link-count">Performance</span>
                    </div>
                    <i className="fas fa-chevron-right dash-arrow" />
                  </Link>
                  <Link href="/help" className="dash-link-item">
                    <div className="dash-link-icon">
                      <i className="fas fa-headset" />
                    </div>
                    <div className="dash-link-content">
                      <span className="dash-link-label">Help &amp; Support</span>
                      <span className="dash-link-count">Guides</span>
                    </div>
                    <i className="fas fa-chevron-right dash-arrow" />
                  </Link>
                </div>
              </section>
            )}
          </aside>

          <main className="profile-main-content">
            <section className="aff-card-island no-bg">
              <div className="metrics-grid-small">
                <section className="metric-card-mini card-blue">
                  <div className="metric-icon-box">
                    <i className="fas fa-check-circle" />
                  </div>
                  <div className="metric-content">
                    <span className="mini-value">
                      {success != null ? `${Math.round(success)}%` : "—"}
                    </span>
                    <span className="mini-label">Success Rate</span>
                  </div>
                </section>
                <section className="metric-card-mini card-red">
                  <div className="metric-icon-box">
                    <i className="fas fa-star" />
                  </div>
                  <div className="metric-content">
                    <span className="mini-value">
                      {rating != null ? Number(rating).toFixed(1) : "—"}
                    </span>
                    <span className="mini-label">Avg. Rating</span>
                  </div>
                </section>
                <section className="metric-card-mini card-green">
                  <div className="metric-icon-box">
                    <i className="fas fa-bolt" />
                  </div>
                  <div className="metric-content">
                    <span className="mini-value">{responseLabel}</span>
                    <span className="mini-label">Response</span>
                  </div>
                </section>
              </div>
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h3 className="island-title">About Me</h3>
              </div>
              <section className="profile-description">
                {about ? (
                  about.split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>)
                ) : (
                  <p>No bio yet.</p>
                )}
              </section>
            </section>

            <section className="aff-card-island">
              <h4 className="island-title">Core Expertise</h4>
              {skills.length ? (
                <div className="tag-cloud">
                  {skills.map((s) => (
                    <span key={s} className="tag">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="section-instruction">No skills listed yet.</p>
              )}
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h3 className="island-title">Recent Work</h3>
              </div>
              {portfolio.length === 0 ? (
                <p className="section-instruction">No portfolio items yet.</p>
              ) : (
                <div className="portfolio-grid">
                  {portfolio.slice(0, 6).map((p, i) => (
                    <section key={i} className="portfolio-item">
                      <section className="portfolio-image-container">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image || "/default-avatar.png"}
                          alt={p.title || ""}
                          className="portfolio-img"
                        />
                        <section className="portfolio-overlay">
                          <span className="project-category">
                            {p.category || "Project"}
                          </span>
                          <h4 className="project-title">
                            {p.title || "Untitled"}
                          </h4>
                        </section>
                      </section>
                    </section>
                  ))}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h4 className="island-title">
                  Skill Media Center <small>(Demos &amp; Dailies)</small>
                </h4>
              </div>
              <p className="section-instruction">
                Short media showcasing process, tools, and rapid prototyping.
              </p>
              {skillMedia.length === 0 ? (
                <p className="section-instruction">No media uploaded yet.</p>
              ) : (
                <div className="media-gallery">
                  {skillMedia.slice(0, 6).map((med, i) => {
                    const isVideo =
                      med.type === "video" ||
                      /\.(mp4|webm)/i.test(med.url || "");
                    const isAudio =
                      med.type === "audio" ||
                      /\.(mp3|wav)/i.test(med.url || "");
                    return (
                      <div
                        key={i}
                        className={`media-item ${
                          isVideo
                            ? "video-item"
                            : isAudio
                              ? "audio-item"
                              : "image-item"
                        }`}
                      >
                        {isVideo && (
                          <i className="fas fa-play-circle play-icon" />
                        )}
                        {isAudio && (
                          <i className="fas fa-volume-up audio-icon" />
                        )}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            med.thumbnail || med.url || "/default-avatar.png"
                          }
                          alt=""
                          className="media-img"
                        />
                        {med.caption && (
                          <p className="media-caption">{med.caption}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h3 className="island-title">My Services</h3>
              </div>
              {services.length === 0 ? (
                <p className="section-instruction">No active services.</p>
              ) : (
                <div className="services-grid">
                  {services.map((svc) => {
                    const id = svc._id || svc.id;
                    return (
                      <Link
                        key={id}
                        href={`/services/details/${id}`}
                        className="service-card-mini"
                      >
                        <div className="service-image-wrapper">
                          {svc.images?.[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={svc.images[0]} alt="" />
                          ) : null}
                          <span className="service-price-tag">
                            {svc.price != null ? `$${svc.price}+` : "—"}
                          </span>
                        </div>
                        <div className="service-details">
                          <h4 className="service-name">
                            {svc.title || "Service"}
                          </h4>
                          <div className="service-meta">
                            <span className="service-rating">
                              <i className="fas fa-star" />{" "}
                              {svc.rating != null
                                ? Number(svc.rating).toFixed(1)
                                : "—"}
                              {svc.reviewsCount
                                ? ` (${svc.reviewsCount})`
                                : ""}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h3 className="island-title">Client Reviews</h3>
                {reviewsCount > 0 && (
                  <span className="view-all-link">
                    {reviewsCount} review{reviewsCount === 1 ? "" : "s"}
                  </span>
                )}
              </div>
              {reviews.length === 0 ? (
                <p className="section-instruction">No reviews yet.</p>
              ) : (
                <div className="reviews-container">
                  {reviews.slice(0, 6).map((r, i) => (
                    <section key={r._id || i} className="review-card">
                      <div className="review-user-meta">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            r.clientAvatar ||
                            r.buyerAvatar ||
                            "/default-avatar.png"
                          }
                          alt=""
                          className="review-avatar"
                        />
                        <div className="review-user-details">
                          <h4 className="client-name">
                            {r.clientName || r.buyerName || "Client"}
                          </h4>
                          <span className="review-date">
                            {fmtDate(r.createdAt)}
                          </span>
                        </div>
                        <div className="review-rating-box">
                          <i className="fas fa-star" />{" "}
                          {r.rating != null
                            ? Number(r.rating).toFixed(1)
                            : "—"}
                        </div>
                      </div>
                      <p className="review-text">
                        {r.comment || r.text || ""}
                      </p>
                    </section>
                  ))}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h3 className="island-title">Work Experience</h3>
              </div>
              {experience.length === 0 ? (
                <p className="section-instruction">No experience listed.</p>
              ) : (
                <div className="timeline-container">
                  {experience.map((ex, i) => (
                    <section key={i} className="timeline-item">
                      <div className="timeline-marker" />
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <h4 className="job-role">{ex.role || "Role"}</h4>
                          <span className="job-date">
                            {ex.from || ""}
                            {ex.from || ex.to ? " – " : ""}
                            {ex.to || (ex.from ? "Present" : "")}
                          </span>
                        </div>
                        {ex.company && (
                          <h5 className="job-company">{ex.company}</h5>
                        )}
                        {ex.description && (
                          <p className="job-desc">{ex.description}</p>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <div className="island-header">
                <h3 className="island-title">Education &amp; Certifications</h3>
              </div>
              {education.length === 0 ? (
                <p className="section-instruction">Nothing listed yet.</p>
              ) : (
                <div className="edu-grid">
                  {education.map((ed, i) => (
                    <section key={i} className="edu-item">
                      <div className="edu-icon">
                        <i
                          className={`fas ${
                            /certif|aws|google/i.test(ed.degree || "")
                              ? "fa-certificate"
                              : "fa-graduation-cap"
                          }`}
                        />
                      </div>
                      <div className="edu-info">
                        <h4 className="edu-degree">
                          {ed.degree || "Credential"}
                        </h4>
                        {ed.school && (
                          <span className="edu-school">{ed.school}</span>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </section>
          </main>
        </div>
      </div>

      {/* Message modal */}
      <div
        className={`modal-overlay ${msgOpen ? "is-open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMsgOpen(false);
        }}
      >
        <div className="modal-content">
          <span
            className="close-modal"
            onClick={() => setMsgOpen(false)}
            title="Close"
          >
            &times;
          </span>
          <h3>Message {displayName}</h3>
          <p className="modal-subtitle">
            {online ? "Active now" : "Offline"} — starts a chat in Messages.
          </p>
          <textarea
            maxLength={500}
            placeholder="Write your message..."
            value={msgText}
            onChange={(e) => setMsgText(e.target.value)}
          />
          <div className="form-meta">
            <span className="char-counter">{msgText.length}/500</span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={sending}
              onClick={sendMessage}
            >
              {sending ? "Sending…" : "Send Message"}
            </button>
          </div>
        </div>
      </div>

      {/* Report modal */}
      <div
        className={`modal-overlay ${reportOpen ? "is-open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setReportOpen(false);
        }}
      >
        <div className="modal-content">
          <span className="close-modal" onClick={() => setReportOpen(false)}>
            &times;
          </span>
          <h3>Report {displayName}</h3>
          <p className="modal-subtitle">Help us maintain a safe community.</p>
          <label htmlFor="fp-report-reason">Reason for reporting:</label>
          <select
            id="fp-report-reason"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          >
            <option value="">Select a reason...</option>
            <option value="spam">Spam or Misleading</option>
            <option value="harassment">Harassment</option>
            <option value="quality">Poor quality / Scammed</option>
            <option value="other">Other</option>
          </select>
          <textarea
            placeholder="Please provide additional details..."
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
          />
          <div className="form-meta">
            <button
              type="button"
              className="btn btn-primary"
              disabled={reporting}
              onClick={submitReport}
            >
              {reporting ? "Submitting…" : "Submit Report"}
            </button>
          </div>
        </div>
      </div>

      {/* Mutual modal */}
      <div
        className={`social-modal-overlay ${mutualOpen ? "is-open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMutualOpen(false);
        }}
      >
        <div className="social-modal-container">
          <div className="social-modal-header">
            <h3>Mutual Connections</h3>
            <button
              type="button"
              className="social-modal-close"
              onClick={() => setMutualOpen(false)}
            >
              &times;
            </button>
          </div>
          <div className="social-modal-body">
            {mutual.map((f, i) => {
              const id = f._id || f.id;
              const nm = f.displayName || f.fullName || f.name || "User";
              return (
                <div key={id || i} className="social-mutual-item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={f.avatar || "/default-avatar.png"}
                    alt=""
                    className="social-item-img"
                  />
                  <div className="social-item-info">
                    <span className="social-item-name">{nm}</span>
                    <span className="social-item-title">
                      {f.title || "Member"}
                    </span>
                  </div>
                  {id && (
                    <Link
                      href={`/freelancer-profile/${id}`}
                      className="social-item-link"
                      onClick={() => setMutualOpen(false)}
                    >
                      Profile
                    </Link>
                  )}
                </div>
              );
            })}
            {mutual.length === 0 && (
              <p style={{ padding: 20, color: "#666" }}>No mutual friends.</p>
            )}
          </div>
        </div>
      </div>

      <div id="toast-container" />
    </>
  );
}
