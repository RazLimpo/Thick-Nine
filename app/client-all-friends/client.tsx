// app/client-all-friends/client.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/styles/pages/client-all-friends.css";

type TabId = "all" | "pending" | "favourites" | "blocked";

type Peer = {
  _id: string;
  fullName?: string;
  displayName?: string;
  avatar?: string;
  professionalTitle?: string;
  level?: string;
  location?: string;
  onlineStatus?: string;
  role?: string;
  servicesCount?: number;
  rating?: number;
};

type FriendRow = {
  requestId: string;
  status: string;
  direction: "friend" | "incoming" | "outgoing";
  connectedAt?: string;
  peer: Peer;
  isFavourite?: boolean;
  isBlocked?: boolean;
};

function getAuthHeaders(): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const t = localStorage.getItem("token");
    if (t) h.Authorization = `Bearer ${t}`;
  }
  return h;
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
    kind === "err" ? "fa-info-circle" : "fa-check-circle"
  }"></i> <span>${message}</span>`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "?";
}

function presenceClass(s?: string) {
  const v = (s || "").toLowerCase();
  if (v === "online" || v === "active") return "online";
  if (v === "away") return "away";
  return "offline";
}

function favKey(id: string) {
  return `caf-fav-${id}`;
}
function blockKey(id: string) {
  return `caf-block-${id}`;
}

export default function ClientAllFriendsClient() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("all");
  const [rows, setRows] = useState<FriendRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"recent" | "name">("recent");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [favMap, setFavMap] = useState<Record<string, boolean>>({});
  const [blockMap, setBlockMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const f: Record<string, boolean> = {};
      const b: Record<string, boolean> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        if (k.startsWith("caf-fav-") && localStorage.getItem(k) === "1") {
          f[k.replace("caf-fav-", "")] = true;
        }
        if (k.startsWith("caf-block-") && localStorage.getItem(k) === "1") {
          b[k.replace("caf-block-", "")] = true;
        }
      }
      setFavMap(f);
      setBlockMap(b);
    } catch {
      /* ignore */
    }
  }, []);

  const load = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/?auth=login");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/friends/mine?status=all", {
        headers: getAuthHeaders(),
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Could not load network.");
        setRows([]);
        return;
      }
      const list = Array.isArray(data.friends) ? data.friends : [];
      setRows(
        list.map((r: FriendRow) => ({
          ...r,
          peer: {
            ...r.peer,
            _id: String(r.peer?._id || ""),
          },
          requestId: String(r.requestId || ""),
        }))
      );
    } catch {
      setError("Network error loading connections.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const accepted = rows.filter((r) => r.status === "accepted").length;
    const pending = rows.filter(
      (r) => r.status === "pending" && r.direction === "incoming"
    ).length;
    const fav = rows.filter(
      (r) => r.status === "accepted" && favMap[r.peer._id]
    ).length;
    const blocked = rows.filter((r) => blockMap[r.peer._id]).length;
    return { accepted, pending, fav, blocked };
  }, [rows, favMap, blockMap]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    let list = [...rows];

    if (tab === "all") {
      list = list.filter((r) => r.status === "accepted" && !blockMap[r.peer._id]);
    } else if (tab === "pending") {
      list = list.filter(
        (r) => r.status === "pending" && r.direction === "incoming"
      );
    } else if (tab === "favourites") {
      list = list.filter(
        (r) => r.status === "accepted" && favMap[r.peer._id]
      );
    } else if (tab === "blocked") {
      list = list.filter((r) => blockMap[r.peer._id]);
    }

    if (term) {
      list = list.filter((r) => {
        const p = r.peer;
        return (
          (p.displayName || "").toLowerCase().includes(term) ||
          (p.fullName || "").toLowerCase().includes(term) ||
          (p.professionalTitle || "").toLowerCase().includes(term) ||
          (p.location || "").toLowerCase().includes(term)
        );
      });
    }

    if (sort === "name") {
      list.sort((a, b) =>
        (a.peer.displayName || "").localeCompare(b.peer.displayName || "")
      );
    } else {
      list.sort(
        (a, b) =>
          new Date(b.connectedAt || 0).getTime() -
          new Date(a.connectedAt || 0).getTime()
      );
    }
    return list;
  }, [rows, tab, search, sort, favMap, blockMap]);

  const toggleFav = (id: string, name: string) => {
    setFavMap((prev) => {
      const next = !prev[id];
      try {
        if (next) localStorage.setItem(favKey(id), "1");
        else localStorage.removeItem(favKey(id));
      } catch {
        /* ignore */
      }
      showToast(
        next ? `Added ${name} to favourites` : `Removed ${name} from favourites`,
        next ? "ok" : "err"
      );
      return { ...prev, [id]: next };
    });
  };

  const toggleBlock = (id: string, name: string) => {
    setBlockMap((prev) => {
      const next = !prev[id];
      try {
        if (next) localStorage.setItem(blockKey(id), "1");
        else localStorage.removeItem(blockKey(id));
      } catch {
        /* ignore */
      }
      showToast(
        next ? `${name} blocked` : `${name} unblocked`,
        next ? "err" : "ok"
      );
      return { ...prev, [id]: next };
    });
  };

  const friendAction = async (
    kind: "accept" | "reject" | "cancel" | "unfriend",
    row: FriendRow
  ) => {
    setBusyId(row.requestId || row.peer._id);
    try {
      let res: Response;
      if (kind === "unfriend") {
        res = await fetch(`/api/friends/${row.peer._id}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
          credentials: "include",
        });
      } else {
        res = await fetch(`/api/friends/${row.requestId}/${kind}`, {
          method: "POST",
          headers: getAuthHeaders(),
          credentials: "include",
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.message || "Action failed", "err");
        return;
      }
      showToast(
        kind === "accept"
          ? "Request accepted"
          : kind === "reject"
            ? "Request declined"
            : kind === "cancel"
              ? "Request cancelled"
              : "Connection removed"
      );
      await load();
    } catch {
      showToast("Network error", "err");
    } finally {
      setBusyId(null);
    }
  };

  const openMessage = async (peerId: string) => {
    if (!localStorage.getItem("token")) {
      router.push("/?auth=login");
      return;
    }
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          recipientId: peerId,
          initialMessage: "Hi!",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.conversationId) {
        router.push(`/messages?c=${data.conversationId}`);
      } else if (res.ok) {
        router.push("/messages");
      } else {
        showToast(data.message || "Could not open chat", "err");
      }
    } catch {
      showToast("Could not open chat", "err");
    }
  };

  const profileHref = (p: Peer) => {
    const role = (p.role || "").toLowerCase();
    if (role.includes("client") || role === "buyer") {
      return `/client-profile/${p._id}`;
    }
    if (role.includes("affiliate")) {
      return `/affiliate-profile/${p._id}`;
    }
    return `/freelancer-profile/${p._id}`;
  };

  return (
    <div className="caf-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span className="breadcrumb-sep" aria-hidden="true" />
        <Link href="/client-dashboard">Dashboard</Link>
        <span className="breadcrumb-sep" aria-hidden="true" />
        <span className="breadcrumb-current">My Network</span>
      </nav>

      <header className="caf-hero">
        <div>
          <h1>My Network</h1>
          <p>
            Friends and connection requests — separate from freelancers you&apos;ve
            hired (Collaborators on your profile).
          </p>
        </div>
      </header>

      <div className="caf-tabs" role="tablist">
        {(
          [
            ["all", "All network", counts.accepted],
            ["pending", "Pending", counts.pending],
            ["favourites", "Favourites", counts.fav],
            ["blocked", "Blocked", counts.blocked],
          ] as [TabId, string, number][]
        ).map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`caf-tab ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
            <span className="caf-tab-count">{count}</span>
          </button>
        ))}
      </div>

      <div className="caf-controls">
        <div className="caf-search">
          <i className="fas fa-search" />
          <input
            type="search"
            placeholder="Search by name, title, or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search network"
          />
        </div>
        <select
          className="caf-select"
          value={sort}
          onChange={(e) => setSort(e.target.value as "recent" | "name")}
          aria-label="Sort"
        >
          <option value="recent">Recently connected</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <div className="caf-panel">
        <div className="caf-header-row" aria-hidden="true">
          <div>Member</div>
          <div>Location</div>
          <div>Services</div>
          <div>Level</div>
          <div>Status</div>
          <div>Actions</div>
        </div>

        {loading ? (
          <div className="caf-loading">
            <i className="fas fa-spinner fa-spin" />
            <div>Loading your network…</div>
          </div>
        ) : error ? (
          <div className="caf-error">
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={load}>
              Retry
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="caf-empty">
            <i className="fas fa-user-friends" />
            <strong>
              {tab === "pending"
                ? "No pending requests"
                : tab === "favourites"
                  ? "No favourites yet"
                  : tab === "blocked"
                    ? "No blocked contacts"
                    : "No connections yet"}
            </strong>
            <span>
              {tab === "all"
                ? "Add friends from freelancer or client profiles."
                : "Switch tabs or clear search to see more."}
            </span>
          </div>
        ) : (
          visible.map((row) => {
            const p = row.peer;
            const name = p.displayName || p.fullName || "Member";
            const busy = busyId === row.requestId || busyId === p._id;
            const isFav = !!favMap[p._id];
            const isBlocked = !!blockMap[p._id];
            const levelLabel = p.level || "Member";
            const isPro = /pro|top|elite|diamond|platinum/i.test(levelLabel);

            return (
              <div
                key={`${row.requestId}-${p._id}`}
                className={`caf-row ${isBlocked ? "is-blocked" : ""}`}
              >
                <Link href={profileHref(p)} className="caf-identity">
                  <div className="caf-avatar">
                    {p.avatar && p.avatar !== "/default-avatar.png" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.avatar} alt="" />
                    ) : (
                      <div className="caf-avatar-fallback">{initials(name)}</div>
                    )}
                    <span
                      className={`caf-presence ${presenceClass(p.onlineStatus)}`}
                      title={presenceClass(p.onlineStatus)}
                    />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="caf-name">{name}</div>
                    <div className="caf-title">
                      {p.professionalTitle ||
                        (row.direction === "incoming"
                          ? "Incoming request"
                          : row.direction === "outgoing"
                            ? "Outgoing request"
                            : "Connection")}
                    </div>
                    {p.location ? (
                      <div className="caf-mobile-loc">
                        <i className="fas fa-map-marker-alt" /> {p.location}
                      </div>
                    ) : null}
                  </div>
                </Link>

                <div className="caf-meta desktop-only">
                  <i className="fas fa-map-marker-alt" />
                  <span>{p.location || "—"}</span>
                </div>
                <div className="caf-meta desktop-only">
                  <i className="fas fa-briefcase" />
                  <span>
                    {p.servicesCount != null ? `${p.servicesCount} services` : "—"}
                  </span>
                </div>
                <div className="desktop-only">
                  <span className={`caf-badge ${isPro ? "pro" : ""}`}>
                    {levelLabel}
                  </span>
                </div>
                <div className="caf-meta desktop-only">
                  <i
                    className={`fas fa-circle ${
                      presenceClass(p.onlineStatus) === "online"
                        ? "text-green"
                        : ""
                    }`}
                    style={{
                      fontSize: 8,
                      color:
                        presenceClass(p.onlineStatus) === "online"
                          ? "#22c55e"
                          : presenceClass(p.onlineStatus) === "away"
                            ? "#f59e0b"
                            : "#94a3b8",
                    }}
                  />
                  <span style={{ textTransform: "capitalize" }}>
                    {presenceClass(p.onlineStatus)}
                  </span>
                </div>

                <div className="caf-actions">
                  {tab === "pending" && row.direction === "incoming" ? (
                    <>
                      <button
                        type="button"
                        className="caf-icon-btn accept"
                        title="Accept"
                        disabled={busy}
                        onClick={() => friendAction("accept", row)}
                      >
                        <i className="fas fa-check" />
                      </button>
                      <button
                        type="button"
                        className="caf-icon-btn reject"
                        title="Decline"
                        disabled={busy}
                        onClick={() => friendAction("reject", row)}
                      >
                        <i className="fas fa-times" />
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href={profileHref(p)}
                        className="caf-icon-btn"
                        title="View profile"
                      >
                        <i className="fas fa-user" />
                      </Link>
                      <button
                        type="button"
                        className="caf-icon-btn"
                        title="Message"
                        onClick={() => openMessage(p._id)}
                      >
                        <i className="fas fa-paper-plane" />
                      </button>
                      {row.status === "accepted" && (
                        <>
                          <button
                            type="button"
                            className={`caf-icon-btn ${isFav ? "active-fav" : ""}`}
                            title={isFav ? "Unfavourite" : "Favourite"}
                            onClick={() => toggleFav(p._id, name)}
                          >
                            <i className={`${isFav ? "fas" : "far"} fa-heart`} />
                          </button>
                          <button
                            type="button"
                            className={`caf-icon-btn ${
                              isBlocked ? "active-block" : ""
                            }`}
                            title={isBlocked ? "Unblock" : "Block"}
                            onClick={() => toggleBlock(p._id, name)}
                          >
                            <i className="fas fa-ban" />
                          </button>
                          <button
                            type="button"
                            className="caf-icon-btn"
                            title="Remove connection"
                            disabled={busy}
                            onClick={() => friendAction("unfriend", row)}
                          >
                            <i className="fas fa-user-minus" />
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div id="toast-container" />
    </div>
  );
}
