// app/client-profile/[id]/feedback/client.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "@/styles/pages/client-all-feedback.css";

type SellerMini = {
  _id?: string | null;
  name: string;
  avatar?: string | null;
  isVerified?: boolean;
  title?: string | null;
};

type FeedbackItem = {
  _id: string;
  orderNumber?: string;
  rating: number;
  review: string;
  ratedAt?: string | null;
  paid?: number;
  durationLabel?: string | null;
  serviceTitle?: string;
  category?: string | null;
  seller: SellerMini;
};

type FeedbackPayload = {
  client: {
    _id: string;
    displayName: string;
    avatar?: string | null;
    tagline?: string | null;
  };
  stats: {
    totalHires: number;
    completed: number;
    totalSpent: number;
    avgProjectSize: number;
    repeatHireRate: number;
    uniqueSellers: number;
    feedbackReceivedCount: number;
    reviewsGivenCount: number;
  };
  ratingDistribution: {
    counts: Record<string, number>;
    total: number;
  };
  feedbackReceived: FeedbackItem[];
  reviewsGiven: FeedbackItem[];
};

type Tab = "received" | "given";
type SortKey = "recent" | "highest" | "rating";

function getAuthHeaders(): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const t = localStorage.getItem("token");
    if (t) h.Authorization = `Bearer ${t}`;
  }
  return h;
}

function formatMoney(n: number) {
  return `$${Number(n || 0).toLocaleString(undefined, {
    maximumFractionDigits: 0,
  })}`;
}

function formatDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Stars({ n }: { n: number }) {
  const v = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
  return (
    <div className="stars" aria-label={`${v} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`fas fa-star${i <= v ? "" : " star-empty"}`}
          style={i > v ? { opacity: 0.25 } : undefined}
        />
      ))}
    </div>
  );
}

function initials(name: string) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ClientFeedbackClient({
  clientId,
}: {
  clientId: string;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<FeedbackPayload | null>(null);
  const [tab, setTab] = useState<Tab>("received");
  const [sort, setSort] = useState<SortKey>("recent");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [category, setCategory] = useState("all");
  const [visible, setVisible] = useState(12);

  const load = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${clientId}/feedback`, {
        headers: getAuthHeaders(),
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.message || "Could not load feedback.");
        setData(null);
        return;
      }
      setData(json as FeedbackPayload);
      // Prefer received tab if any; else show given (has data sooner)
      const recv = Array.isArray(json.feedbackReceived)
        ? json.feedbackReceived.length
        : 0;
      const given = Array.isArray(json.reviewsGiven)
        ? json.reviewsGiven.length
        : 0;
      if (recv === 0 && given > 0) setTab("given");
    } catch {
      setError("Network error loading feedback.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(() => {
    if (!data) return [] as string[];
    const set = new Set<string>();
    [...data.feedbackReceived, ...data.reviewsGiven].forEach((r) => {
      if (r.category) set.add(String(r.category));
    });
    return Array.from(set).sort();
  }, [data]);

  const list = useMemo(() => {
    if (!data) return [] as FeedbackItem[];
    let rows =
      tab === "received" ? [...data.feedbackReceived] : [...data.reviewsGiven];

    if (ratingFilter != null) {
      rows = rows.filter((r) => Number(r.rating) === ratingFilter);
    }
    if (category !== "all") {
      rows = rows.filter((r) => String(r.category || "") === category);
    }

    rows.sort((a, b) => {
      if (sort === "highest") return (b.paid || 0) - (a.paid || 0);
      if (sort === "rating") return (b.rating || 0) - (a.rating || 0);
      const ta = a.ratedAt ? new Date(a.ratedAt).getTime() : 0;
      const tb = b.ratedAt ? new Date(b.ratedAt).getTime() : 0;
      return tb - ta;
    });
    return rows;
  }, [data, tab, sort, ratingFilter, category]);

  const shown = list.slice(0, visible);

  const dist = data?.ratingDistribution?.counts || {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };
  const distTotal = data?.ratingDistribution?.total || 0;

  if (loading) {
    return (
      <div className="feedback-wrapper">
        <p className="feedback-loading">
          <i className="fas fa-spinner fa-spin" /> Loading feedback…
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="feedback-wrapper">
        <p className="feedback-error">{error || "Feedback not available."}</p>
        <Link href={`/client-profile/${clientId}`} className="btn-back">
          <i className="fas fa-chevron-left" /> Return to Profile
        </Link>
      </div>
    );
  }

  const name = data.client.displayName || "Client";
  const stats = data.stats;

  return (
    <div className="feedback-page-bg">
      <div className="feedback-wrapper">
        <nav className="feedback-nav" aria-label="Feedback navigation">
          <Link href={`/client-profile/${clientId}`} className="btn-back">
            <i className="fas fa-chevron-left" /> Return to Profile
          </Link>
          <div className="header-main">
            <h1>Feedback Analysis</h1>
            <p>
              Comprehensive review history for <strong>{name}</strong>
            </p>
          </div>
        </nav>

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <Link href={`/client-profile/${clientId}`} className="breadcrumb-mid">
            {name}
          </Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Feedback</span>
        </nav>

        <section className="stats-container" aria-label="Hiring stats">
          <div className="stat-card">
            <div className="stat-icon hire-bg">
              <i className="fas fa-user-check" />
            </div>
            <div className="stat-data">
              <span className="stat-number">{stats.totalHires}</span>
              <span className="stat-desc">Total Hires</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon spend-bg">
              <i className="fas fa-wallet" />
            </div>
            <div className="stat-data">
              <span className="stat-number">
                {formatMoney(stats.totalSpent)}
              </span>
              <span className="stat-desc">Total Spend</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon repeat-bg">
              <i className="fas fa-redo-alt" />
            </div>
            <div className="stat-data">
              <span className="stat-number">{stats.repeatHireRate}%</span>
              <span className="stat-desc">Repeat Hire Rate</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon avg-bg">
              <i className="fas fa-chart-pie" />
            </div>
            <div className="stat-data">
              <span className="stat-number">
                {formatMoney(stats.avgProjectSize)}
              </span>
              <span className="stat-desc">Avg. Project Size</span>
            </div>
          </div>
        </section>

        <div className="main-content-split">
          <aside className="sidebar-filters">
            <div className="filter-box">
              <h3>View</h3>
              <div className="tab-toggle">
                <button
                  type="button"
                  className={tab === "received" ? "active" : ""}
                  onClick={() => {
                    setTab("received");
                    setVisible(12);
                  }}
                >
                  About client
                  <span className="tab-count">
                    {stats.feedbackReceivedCount}
                  </span>
                </button>
                <button
                  type="button"
                  className={tab === "given" ? "active" : ""}
                  onClick={() => {
                    setTab("given");
                    setVisible(12);
                  }}
                >
                  Reviews given
                  <span className="tab-count">{stats.reviewsGivenCount}</span>
                </button>
              </div>
              <p className="filter-hint">
                {tab === "received"
                  ? "Ratings freelancers left about this client as a buyer."
                  : "Ratings this client left for freelancers."}
              </p>
            </div>

            {tab === "received" && (
              <div className="filter-box">
                <h3>Rating Distribution</h3>
                <div className="rating-bar-group">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = Number(dist[String(star)] || 0);
                    const pct =
                      distTotal > 0
                        ? Math.round((count / distTotal) * 100)
                        : 0;
                    return (
                      <button
                        type="button"
                        key={star}
                        className={`rating-bar-item${
                          ratingFilter === star ? " is-active" : ""
                        }`}
                        onClick={() =>
                          setRatingFilter((prev) =>
                            prev === star ? null : star
                          )
                        }
                      >
                        <span>
                          {star} <i className="fas fa-star" />
                        </span>
                        <div className="progress-bg">
                          <div
                            className="progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span>{count}</span>
                      </button>
                    );
                  })}
                </div>
                {ratingFilter != null && (
                  <button
                    type="button"
                    className="clear-filter"
                    onClick={() => setRatingFilter(null)}
                  >
                    Clear rating filter
                  </button>
                )}
              </div>
            )}

            <div className="filter-box">
              <h3>Project Category</h3>
              <select
                className="custom-select"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setVisible(12);
                }}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          <main className="reviews-feed">
            <div className="feed-header">
              <div className="feed-title-area">
                <h2>
                  {tab === "received"
                    ? "Feedback about this client"
                    : "Reviews given by this client"}
                </h2>
                <span className="results-count">
                  {list.length} result{list.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="filter-actions">
                <div className="custom-select-wrapper">
                  <i className="fas fa-sort-amount-down sort-icon" />
                  <select
                    className="clean-select"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                  >
                    <option value="recent">Most Recent</option>
                    <option value="highest">Highest Paid</option>
                    <option value="rating">Top Rated</option>
                  </select>
                  <i className="fas fa-chevron-down arrow-icon" />
                </div>
              </div>
            </div>

            {shown.length === 0 ? (
              <div className="feedback-empty">
                <i className="fas fa-comment-slash" />
                <p>
                  {tab === "received"
                    ? "No freelancer feedback about this client yet. When sellers rate buyers after completed orders, entries appear here."
                    : "This client has not left any public reviews yet."}
                </p>
              </div>
            ) : (
              shown.map((item) => (
                <article key={item._id} className="feedback-item">
                  <div className="item-header">
                    <div className="freelancer-info">
                      {item.seller.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className="f-avatar-img"
                          src={item.seller.avatar}
                          alt=""
                        />
                      ) : (
                        <div className="f-avatar">
                          {initials(item.seller.name)}
                        </div>
                      )}
                      <div>
                        <h4>
                          {item.seller._id ? (
                            <Link
                              href={`/freelancer-profile/${item.seller._id}`}
                            >
                              {item.seller.name}
                            </Link>
                          ) : (
                            item.seller.name
                          )}
                          {item.seller.isVerified ? (
                            <small className="verified-tag">
                              <i className="fas fa-check-circle" /> Verified
                            </small>
                          ) : null}
                        </h4>
                        <span className="job-category">
                          {item.seller.title ||
                            item.category ||
                            item.serviceTitle ||
                            "Freelancer"}
                        </span>
                      </div>
                    </div>
                    <div className="item-rating">
                      <Stars n={item.rating} />
                      <span className="date">{formatDate(item.ratedAt)}</span>
                    </div>
                  </div>

                  <div className="item-body">
                    <h3>
                      {tab === "received" ? (
                        <>“{item.serviceTitle || "Project"}”</>
                      ) : (
                        <>
                          to {item.seller.name} · {item.serviceTitle}
                        </>
                      )}
                    </h3>
                    {item.review ? (
                      <p>{item.review}</p>
                    ) : (
                      <p className="no-text">No written comment.</p>
                    )}
                  </div>

                  <div className="item-footer">
                    {item.paid != null && item.paid > 0 ? (
                      <div className="tag">
                        <i className="fas fa-money-bill-wave" /> Paid:{" "}
                        {formatMoney(item.paid)}
                      </div>
                    ) : null}
                    {item.durationLabel ? (
                      <div className="tag">
                        <i className="fas fa-calendar-alt" /> Duration:{" "}
                        {item.durationLabel}
                      </div>
                    ) : null}
                    {tab === "received" && item.rating >= 5 ? (
                      <div className="tag">
                        <i className="fas fa-bolt" /> Top rating
                      </div>
                    ) : null}
                    {item.orderNumber ? (
                      <div className="tag muted">
                        <i className="fas fa-hashtag" /> {item.orderNumber}
                      </div>
                    ) : null}
                  </div>
                </article>
              ))
            )}

            {list.length > visible ? (
              <button
                type="button"
                className="btn-load-more"
                onClick={() => setVisible((v) => v + 12)}
              >
                Load More Feedback
              </button>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
