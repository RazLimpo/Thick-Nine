// app/affiliate-profile/[id]/client.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/styles/pages/affiliate-profile.css";

type PublicUser = {
  _id: string;
  fullName?: string;
  displayName?: string;
  username?: string;
  avatar?: string;
  bio?: string;
  about?: string;
  tagline?: string;
  isVerified?: boolean;
  onlineStatus?: string;
  createdAt?: string;
  memberSince?: string;
  socialAccounts?: {
    youtube?: string;
    linkedin?: string;
    twitter?: string;
    x?: string;
    instagram?: string;
  };
  affiliateProfile?: {
    rank?: string;
    tier?: string;
    referralCode?: string;
    successRate?: number;
    conversionRate?: number;
    clientReach?: number;
    niches?: string[];
    featuredTutorialUrl?: string;
    featuredTutorialThumb?: string;
    mediaAssets?: { url?: string; fullUrl?: string; alt?: string }[];
    achievements?: string[];
  };
  affiliateCode?: string;
  referralCode?: string;
};

type ServiceItem = {
  _id?: string;
  id?: string;
  title?: string;
  price?: number;
  images?: string[];
  category?: string;
  deliveryTime?: number | string;
  rating?: number;
  level?: string;
  featured?: boolean;
  sponsored?: boolean;
  isVerified?: boolean;
  sellerId?: { level?: string; isVerified?: boolean };
};

type ReviewItem = {
  _id?: string;
  rating?: number;
  comment?: string;
  text?: string;
  createdAt?: string;
  authorName?: string;
  authorTitle?: string;
  authorAvatar?: string;
};

type GroupItem = {
  _id?: string;
  id?: string;
  name?: string;
  slug?: string;
  role?: string;
  memberCount?: number;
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

function nameOf(u: PublicUser) {
  return u.displayName || u.fullName || u.username || "Affiliate";
}

function fmtSince(u: PublicUser) {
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

function originBase() {
  if (typeof window === "undefined") return "https://thick-nine.vercel.app";
  return window.location.origin;
}

export default function AffiliateProfileClient({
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
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [livePresence, setLivePresence] = useState<string | null>(null);

  const [msgName, setMsgName] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [sending, setSending] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState("");
  const [showAllReviews, setShowAllReviews] = useState(false);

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
          : Array.isArray(data.affiliateReviews)
            ? data.affiliateReviews
            : []
      );

      // Recommended services = dashboard handpicked pins only
      // (GET public store; do NOT fall back to generic /api/services — that ignored deletes)
      try {
        const sr = await fetch(
          `/api/users/affiliate/store/${encodeURIComponent(userId)}`,
          { headers: getAuthHeaders(), cache: "no-store" }
        );
        const sd = await sr.json().catch(() => ({}));
        let list: ServiceItem[] = [];
        if (Array.isArray(sd.services)) {
          list = sd.services;
        } else if (Array.isArray(sd.storeConfig?.pinnedServices)) {
          // pins without populated services — map ids only (rare)
          list = sd.storeConfig.pinnedServices.map(
            (p: { serviceId?: string; _id?: string }) => ({
              _id: String(p.serviceId || p._id || ""),
              id: String(p.serviceId || p._id || ""),
              title: "Service",
            })
          );
        }
        setServices(list.slice(0, 9));
      } catch {
        setServices([]);
      }

      // Affiliate groups this user leads/joins
      try {
        const gr = await fetch(
          `/api/affiliate/teams?memberId=${encodeURIComponent(userId)}`,
          { headers: getAuthHeaders(), cache: "no-store" }
        );
        const gd = await gr.json().catch(() => ({}));
        const gList = Array.isArray(gd)
          ? gd
          : Array.isArray(gd.teams)
            ? gd.teams
            : Array.isArray(gd.groups)
              ? gd.groups
              : [];
        setGroups(gList.slice(0, 6));
      } catch {
        setGroups([]);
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

  /* presence */
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/presence/${userId}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok) {
          setLivePresence(String(data.status || "offline").toLowerCase());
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

  const aff = user?.affiliateProfile;
  const displayName = user ? nameOf(user) : "Affiliate";
  const rankLabel =
    aff?.rank ||
    aff?.tier ||
    (user as { affiliateRank?: string } | null)?.affiliateRank ||
    "Affiliate";
  const bio =
    user?.tagline ||
    user?.bio ||
    user?.about ||
    "Helping people discover great freelancers on Thick 9.";
  const refCode =
    aff?.referralCode ||
    user?.affiliateCode ||
    user?.referralCode ||
    user?.username ||
    userId;
  const refLink = `${originBase()}/?ref=${encodeURIComponent(String(refCode))}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(refLink)}`;

  const successRate = aff?.successRate;
  const conversion = aff?.conversionRate;
  const reach = aff?.clientReach;
  const niches = aff?.niches || [];
  const media = aff?.mediaAssets || [];
  const achievements = aff?.achievements || ["fire", "handshake", "trophy"];
  const tutorialUrl = aff?.featuredTutorialUrl;
  const tutorialThumb =
    aff?.featuredTutorialThumb ||
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80";

  const presence =
    livePresence ||
    (user && isOnline(user.onlineStatus) ? "online" : "offline");
  const social = (() => {
    const raw = user?.socialAccounts as unknown;
    // Prefer flattened object from public API if present
    const flat = (user as { socialAccountsObject?: Record<string, string> } | null)
      ?.socialAccountsObject;
    if (flat && typeof flat === "object") return flat;
    if (raw && !Array.isArray(raw) && typeof raw === "object") {
      return raw as Record<string, string>;
    }
    if (Array.isArray(raw)) {
      const o: Record<string, string> = {};
      raw.forEach((s: { platform?: string; profileUrl?: string; handle?: string }) => {
        const p = String(s.platform || "").toLowerCase();
        const url = s.profileUrl || s.handle || "";
        if (!url) return;
        if (p.includes("you")) o.youtube = url;
        else if (p.includes("linked")) o.linkedin = url;
        else if (p.includes("insta")) o.instagram = url;
        else if (p.includes("twitter") || p === "x" || p.includes("x-")) {
          o.twitter = url;
          o.x = url;
        }
      });
      return o;
    }
    // top-level youtube/linkedin from API spread
    const u = user as Record<string, unknown> | null;
    return {
      youtube: (u?.youtube as string) || "",
      linkedin: (u?.linkedin as string) || "",
      twitter: (u?.twitter as string) || (u?.x as string) || "",
      x: (u?.x as string) || "",
      instagram: (u?.instagram as string) || "",
    };
  })();

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(refLink);
      showToast("Referral link copied");
    } catch {
      showToast("Could not copy link", "err");
    }
  };

  const scrollToShop = () => {
    document
      .getElementById("recommended-services")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const sendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOwner) return showToast("You can’t message yourself", "err");
    if (!msgBody.trim()) return showToast("Write a message first", "err");
    if (!localStorage.getItem("token")) {
      showToast("Sign in to send a message", "err");
      router.push("/?auth=login");
      return;
    }
    setSending(true);
    try {
      const intro = msgName.trim()
        ? `Hi, I'm ${msgName.trim()}. ${msgBody.trim()}`
        : msgBody.trim();
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          recipientId: userId,
          initialMessage: intro,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed");
      setMsgBody("");
      setMsgName("");
      showToast("Conversation started");
      router.push(
        data.conversationId
          ? `/messages?c=${data.conversationId}`
          : "/messages"
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not send", "err");
    } finally {
      setSending(false);
    }
  };

  const openLightbox = (src: string) => {
    setLightboxSrc(src);
    setLightboxOpen(true);
  };

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 2);
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) /
        reviews.length
      : null;

  if (loading) {
    return (
      <div className="ap-loading">
        <i className="fas fa-spinner fa-spin" /> Loading affiliate profile…
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="ap-error">
        <p>{error || "Profile not found."}</p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 12 }}>
          Home
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="profile-page-wrapper">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">{displayName}</span>
        </nav>

        {isOwner && (
          <div className="ap-owner-banner">
            <span>This is your public affiliate profile.</span>
            <Link href="/affiliate-settings" className="btn btn-primary btn-sm">
              Edit affiliate settings
            </Link>
          </div>
        )}

        <div className="profile-container">
          {/* ========== SIDEBAR ========== */}
          <aside className="profile-sidebar">
            <header className="card glass-sidebar-widget">
              {/* Circular avatar (prototype) — works for any image aspect ratio */}
              <div className="profile-avatar-wrapper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatar || "/default-avatar.png"}
                  alt={displayName}
                />
              </div>
              <div className="profile-info">
                <span className="rank-badge">
                  <i className="fas fa-crown" /> {rankLabel}
                </span>
                <h1>{displayName}</h1>
                <div
                  className={`presence-text is-${
                    presence === "online"
                      ? "online"
                      : presence === "away"
                        ? "away"
                        : "offline"
                  }`}
                >
                  {presence === "online"
                    ? "Online"
                    : presence === "away"
                      ? "Away"
                      : "Offline"}
                </div>
                <p className="bio-text">{bio}</p>
                <button
                  type="button"
                  className="btn-action-primary"
                  onClick={scrollToShop}
                >
                  Recommended Services <i className="fas fa-arrow-right" />
                </button>
              </div>
              <div className="join-item">
                <i className="fas fa-calendar-alt" /> Affiliate since:{" "}
                {fmtSince(user)}
              </div>
            </header>

            <div className="social-glass-dock">
              {social.youtube ? (
                <a
                  href={social.youtube}
                  className="social-icon yt"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="YouTube"
                >
                  <i className="fab fa-youtube" />
                </a>
              ) : (
                <span className="social-icon yt" title="YouTube not linked">
                  <i className="fab fa-youtube" />
                </span>
              )}
              {social.linkedin ? (
                <a
                  href={social.linkedin}
                  className="social-icon li"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn"
                >
                  <i className="fab fa-linkedin-in" />
                </a>
              ) : (
                <span className="social-icon li" title="LinkedIn not linked">
                  <i className="fab fa-linkedin-in" />
                </span>
              )}
              {social.twitter || social.x ? (
                <a
                  href={social.twitter || social.x}
                  className="social-icon tw"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="X"
                >
                  <i className="fab fa-x-twitter" />
                </a>
              ) : (
                <span className="social-icon tw" title="X not linked">
                  <i className="fab fa-x-twitter" />
                </span>
              )}
              {social.instagram ? (
                <a
                  href={social.instagram}
                  className="social-icon ig"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Instagram"
                >
                  <i className="fab fa-instagram" />
                </a>
              ) : (
                <span className="social-icon ig" title="Instagram not linked">
                  <i className="fab fa-instagram" />
                </span>
              )}
            </div>

            <section className="aff-card-island contact-widget">
              <h3 className="island-title">Send a Message</h3>
              <form className="sidebar-form" onSubmit={sendInquiry}>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={msgName}
                  onChange={(e) => setMsgName(e.target.value)}
                />
                <textarea
                  placeholder={`How can ${displayName.split(" ")[0]} help you?`}
                  rows={3}
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  required
                />
                <button type="submit" className="btn-send" disabled={sending}>
                  {sending ? "Sending…" : "Send Inquiry"}{" "}
                  <i className="fas fa-paper-plane" />
                </button>
              </form>
            </section>

            {groups.length > 0 && (
              <section className="aff-card-island">
                <h3 className="island-title">Affiliate Groups</h3>
                <div className="groups-list">
                  {groups.map((g) => {
                    const id = g._id || g.id;
                    const href = g.slug
                      ? `/affiliate-teams/${g.slug}`
                      : id
                        ? `/affiliate-teams?id=${id}`
                        : "/affiliate-teams";
                    return (
                      <Link key={id || g.name} href={href} className="group-row">
                        <div>
                          <strong>{g.name || "Group"}</strong>
                          <small>
                            {g.role ? `${g.role} · ` : ""}
                            {g.memberCount != null
                              ? `${g.memberCount} members`
                              : "Team"}
                          </small>
                        </div>
                        <i className="fas fa-chevron-right" />
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </aside>

          {/* ========== MAIN ========== */}
          <main className="profile-main-content">
            <section className="aff-card-island">
              <h3 className="island-title">Performance Metrics</h3>
              <div className="stats-grid">
                <div className="stat-node">
                  <small>Success Rate</small>
                  <strong>
                    {successRate != null ? `${Math.round(successRate)}%` : "—"}
                  </strong>
                </div>
                <div className="stat-node">
                  <small>Avg. Conversion</small>
                  <strong>
                    {conversion != null
                      ? `${Number(conversion).toFixed(1)}%`
                      : "—"}
                  </strong>
                </div>
                <div className="stat-node">
                  <small>Client Reach</small>
                  <strong>
                    {reach != null
                      ? reach >= 1000
                        ? `${(reach / 1000).toFixed(reach >= 10000 ? 0 : 1)}k+`
                        : reach
                      : "—"}
                  </strong>
                </div>
              </div>
            </section>

            {(tutorialUrl || tutorialThumb) && (
              <section className="aff-card-island">
                <h3 className="island-title">Featured Tutorial</h3>
                <div className="video-container-wrapper">
                  {tutorialUrl && /youtube|vimeo|\.mp4/i.test(tutorialUrl) ? (
                    /youtube|youtu\.be|vimeo/i.test(tutorialUrl) ? (
                      <iframe
                        src={
                          tutorialUrl.includes("embed")
                            ? tutorialUrl
                            : tutorialUrl.replace("watch?v=", "embed/")
                        }
                        title="Featured tutorial"
                        style={{
                          width: "100%",
                          height: "100%",
                          border: 0,
                          position: "absolute",
                          inset: 0,
                        }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={tutorialUrl}
                        controls
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    )
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={tutorialThumb} alt="Tutorial" />
                      <div
                        className="video-overlay"
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          if (tutorialUrl) window.open(tutorialUrl, "_blank");
                          else showToast("Tutorial link not set yet", "err");
                        }}
                      >
                        <i className="fas fa-play-circle" />
                      </div>
                    </>
                  )}
                </div>
              </section>
            )}

            <section className="aff-card-island" id="recommended-services">
              <div className="section-header-flex">
                <h3 className="island-title">
                  {displayName.split(" ")[0]}&apos;s Recommended Services
                </h3>
                <span className="shop-badge">
                  {services.length} Handpicked Deal
                  {services.length === 1 ? "" : "s"}
                </span>
              </div>

              {services.length === 0 ? (
                <p className="empty-hint">
                  No recommended services yet.
                  {isOwner
                    ? " Add picks from Affiliate Settings / Store."
                    : ""}
                </p>
              ) : (
                <div className="mjob-container affiliate-shop-grid">
                  {services.map((svc) => {
                    const id = svc._id || svc.id;
                    // Normalize gallery URLs (string | {url}) and drop empties
                    const toUrl = (x: unknown): string => {
                      if (typeof x === "string") return x.trim();
                      if (x && typeof x === "object") {
                        const o = x as {
                          url?: string;
                          secure_url?: string;
                          src?: string;
                        };
                        return String(o.url || o.secure_url || o.src || "").trim();
                      }
                      return "";
                    };
                    const imgs = (
                      Array.isArray(svc.images) && svc.images.length
                        ? svc.images.map(toUrl).filter(Boolean)
                        : []
                    ).slice(0, 3);
                    const gallery =
                      imgs.length > 0 ? imgs : ["/default-service.png"];
                    const slideCount = gallery.length;
                    const level =
                      svc.level || svc.sellerId?.level || "Seller";
                    return (
                      <div
                        key={id}
                        className="mjob-card status-online"
                        data-featured={svc.featured ? "true" : undefined}
                        data-sponsored={svc.sponsored ? "true" : undefined}
                      >
                        <div className="affiliate-ribbon">
                          {displayName.split(" ")[0]}&apos;s Pick
                        </div>
                        <div className="mjob-visual-header">
                          <div
                            className={`mjob-slider-wrapper slides-${slideCount}`}
                            style={{
                              width: `${slideCount * 100}%`,
                            }}
                          >
                            {gallery.map((src, i) => (
                              <div
                                key={`${id}-img-${i}`}
                                className="mjob-slide"
                                style={{
                                  width: `${100 / slideCount}%`,
                                  flex: `0 0 ${100 / slideCount}%`,
                                  backgroundImage: `url("${src.replace(/"/g, "")}")`,
                                }}
                              />
                            ))}
                          </div>
                          {slideCount > 1 && (
                            <div className="mjob-slider-dots">
                              {gallery.map((_, i) => (
                                <span
                                  key={i}
                                  className={`dot ${i === 0 ? "active" : ""}`}
                                />
                              ))}
                            </div>
                          )}
                          {(svc.featured || svc.sponsored) && (
                            <div className="mjob-status-icons">
                              {svc.featured && (
                                <span
                                  className="m-status-circle featured-icon"
                                  data-tooltip="Trending"
                                >
                                  <i className="fas fa-fire" />
                                </span>
                              )}
                            </div>
                          )}
                          <span className="mjob-category-tag">
                            {svc.category || "Service"}
                          </span>
                        </div>
                        <Link
                          href={`/services/details/${id}`}
                          className="mjob-card-link"
                        >
                          <div className="mjob-content-area">
                            <div className="mjob-endorsement-bar">
                              <span>
                                <i className="fas fa-share-alt" /> Affiliate pick
                              </span>
                              <span>
                                <i className="fas fa-check-circle" />{" "}
                                {svc.sellerId?.isVerified || svc.isVerified
                                  ? "Verified"
                                  : "Listed"}
                              </span>
                            </div>
                            <div className="mjob-stats-row">
                              <div className="stat-item">
                                <i className="fas fa-star" />{" "}
                                {svc.rating != null
                                  ? Number(svc.rating).toFixed(1)
                                  : "—"}
                              </div>
                              <div className="stat-item">
                                <i className="fas fa-clock icon-muted" />{" "}
                                {svc.deliveryTime != null
                                  ? `${svc.deliveryTime} Days`
                                  : "—"}
                              </div>
                              <div className="stat-item">
                                <i className="fas fa-award icon-muted" />{" "}
                                {level}
                              </div>
                            </div>
                            <h3 className="mjob-title">
                              {svc.title || "Service"}
                            </h3>
                            <div className="mjob-footer-price">
                              <span className="mjob-level accent">{level}</span>
                              <span className="mjob-price">
                                {svc.price != null ? `$${svc.price}` : "—"}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <div className="section-header-flex">
                <h3 className="island-title">Media &amp; Brand Assets</h3>
                {media.length > 0 && (
                  <button
                    type="button"
                    className="btn-outline-small"
                    onClick={() =>
                      showToast(
                        "Zip download will use your media kit when configured",
                        "err"
                      )
                    }
                  >
                    Download All (.zip)
                  </button>
                )}
              </div>
              {media.length === 0 ? (
                <p className="empty-hint">
                  No media assets published yet.
                  {isOwner ? " Add banners in Affiliate Settings." : ""}
                </p>
              ) : (
                <div className="media-gallery-grid" id="profileGallery">
                  {media.map((m, i) => {
                    const thumb = m.url || "";
                    const full = m.fullUrl || m.url || "";
                    return (
                      <div key={i} className="gallery-item">
                        <a
                          href={full}
                          className="lightbox-link"
                          onClick={(e) => {
                            e.preventDefault();
                            openLightbox(full);
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={thumb} alt={m.alt || "Promo asset"} />
                          <div className="gallery-overlay">
                            <i className="fas fa-search-plus" />
                          </div>
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <h3 className="island-title">Promotion Toolkit</h3>
              <div className="promo-box-container">
                <div className="referral-track-box">
                  <label>Your Custom Referral Link</label>
                  <div className="link-input-group">
                    <input type="text" value={refLink} readOnly id="refLink" />
                    <button type="button" onClick={copyRef} title="Copy">
                      <i className="fas fa-copy" />
                    </button>
                  </div>
                  <small>
                    <i className="fas fa-chart-line" /> Share this link to earn
                    commissions on signups &amp; orders
                  </small>
                </div>
                <div className="qr-code-small">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl} alt="Referral QR" width={88} height={88} />
                </div>
              </div>
            </section>

            <section className="aff-card-island">
              <div className="section-header-flex">
                <h3 className="island-title">What People Say</h3>
                <div className="rating-summary">
                  <i className="fas fa-star" />{" "}
                  {avgRating != null ? avgRating.toFixed(1) : "—"}{" "}
                  <span>({reviews.length} Reviews)</span>
                </div>
              </div>
              {reviews.length === 0 ? (
                <p className="empty-hint">No reviews yet.</p>
              ) : (
                <>
                  <div className="review-list">
                    {visibleReviews.map((r, i) => (
                      <div key={r._id || i} className="review-item">
                        <div className="review-user">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={r.authorAvatar || "/default-avatar.png"}
                            alt=""
                          />
                          <div>
                            <strong>{r.authorName || "Member"}</strong>
                            <small>{r.authorTitle || "Client"}</small>
                          </div>
                        </div>
                        <p>&ldquo;{r.comment || r.text || ""}&rdquo;</p>
                      </div>
                    ))}
                  </div>
                  {reviews.length > 2 && (
                    <button
                      type="button"
                      className="btn-text-only"
                      onClick={() => setShowAllReviews((v) => !v)}
                    >
                      {showAllReviews ? "Show less" : "Show All Reviews"}
                    </button>
                  )}
                </>
              )}
            </section>

            <section className="aff-card-island">
              <h3 className="island-title">Top Niches</h3>
              {niches.length === 0 ? (
                <p className="empty-hint">No niches listed yet.</p>
              ) : (
                <div className="tag-cloud">
                  {niches.map((n) => (
                    <span key={n} className="tag">
                      {n}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="aff-card-island">
              <h3 className="island-title">Achievements</h3>
              <div className="badge-grid">
                {(achievements.length
                  ? achievements
                  : ["fire", "handshake", "trophy"]
                ).map((a, i) => {
                  const icon =
                    /fire|conversion/i.test(a)
                      ? "fa-fire"
                      : /hand|mentor|community/i.test(a)
                        ? "fa-handshake"
                        : /trophy|top|earn/i.test(a)
                          ? "fa-trophy"
                          : "fa-medal";
                  const title =
                    typeof a === "string" && a.length > 2 && !/fire|handshake|trophy/i.test(a)
                      ? a
                      : icon === "fa-fire"
                        ? "High Conversion"
                        : icon === "fa-handshake"
                          ? "Community Mentor"
                          : "Top earner";
                  return (
                    <div key={i} className="achievement-icon" title={title}>
                      <i className={`fas ${icon}`} />
                    </div>
                  );
                })}
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Lightbox */}
      <div
        id="lightboxModal"
        className={`lightbox-modal ${lightboxOpen ? "is-open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxOpen(false);
        }}
      >
        <span
          className="close-lightbox"
          onClick={() => setLightboxOpen(false)}
        >
          &times;
        </span>
        <div className="lightbox-content-wrapper">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="lightboxImg" src={lightboxSrc} alt="Preview" />
          <div className="lightbox-controls">
            <a
              id="downloadBtn"
              href={lightboxSrc}
              download
              className="btn-download-lb"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fas fa-download" /> Download High-Res
            </a>
          </div>
        </div>
      </div>

      <div id="toast-container" />
    </>
  );
}
