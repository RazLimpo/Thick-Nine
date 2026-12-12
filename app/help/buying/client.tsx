// app/help/buying/client.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "@/styles/pages/help.css";

type Shot = {
  /** File under public/ e.g. /help/buying/01-discover-desktop.png */
  src?: string;
  label: string;
  mobile?: boolean;
};

type Step = {
  id: string;
  title: string;
  body: string;
  bullets: string[];
  link?: { href: string; label: string };
  desktop?: Shot;
  mobile?: Shot;
};

const STEPS: Step[] = [
  {
    id: "discover",
    title: "Discover services",
    body: "Browse the marketplace, search, or open a category. Sponsored and featured services may appear at the top when available.",
    bullets: [
      "Use search or category filters to narrow results.",
      "Open a service card to read full details before ordering.",
      "Save services with the heart to find them later under Client Hub → Saved.",
    ],
    link: { href: "/search-results", label: "Browse services" },
    desktop: {
      src: "/help/buying/01-discover-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/buying/01-discover-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "details",
    title: "Read the service page",
    body: "Check packages (Basic / Standard / Premium), add-ons, delivery time, FAQs, and the seller’s profile and online status.",
    bullets: [
      "Select a package and optional add-ons — the order card updates the total.",
      "Message the seller or request a custom offer if your needs differ.",
      "Only order when the service is active (paused services cannot accept new orders).",
    ],
    link: { href: "/search-results", label: "Find a service" },
    desktop: {
      src: "/help/buying/02-details-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/buying/02-details-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "checkout",
    title: "Checkout & pay (escrow)",
    body: "Continue from the order card to checkout. Payment is held in escrow until the work is accepted or a dispute is resolved.",
    bullets: [
      "Confirm package, add-ons, delivery time, and total before paying.",
      "Apply a coupon code if the seller or platform offered one.",
      "After payment, the order appears under Client Hub → Orders as active.",
    ],
    link: { href: "/client-dashboard", label: "Open Client Hub" },
    desktop: {
      src: "/help/buying/03-checkout-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/buying/03-checkout-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "track",
    title: "Track the order",
    body: "Follow status, due dates, and messages while the freelancer works. You can open the full order page anytime.",
    bullets: [
      "Client Hub and Order history show active and past orders.",
      "Use Messages for files and clarifications tied to the order.",
      "Request a revision if the delivery needs changes (when the status allows it).",
    ],
    link: { href: "/client-orders-history", label: "Order history" },
    desktop: {
      src: "/help/buying/04-track-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/buying/04-track-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "complete",
    title: "Accept, rate & finish",
    body: "When you are satisfied, mark the order complete. That releases the process toward the seller and lets you leave a rating.",
    bullets: [
      "Review deliverables carefully before accepting.",
      "Leave a star rating from the order page to help other buyers.",
      "Download an invoice when available on the order detail page.",
    ],
    link: { href: "/client-orders-history", label: "Your orders" },
    desktop: {
      src: "/help/buying/05-complete-desktop.png",
      label: "Desktop",
    },
  },
  {
    id: "problems",
    title: "Cancel, dispute & refunds",
    body: "If something goes wrong, use the order actions — do not take the conversation entirely off-platform if you need Thick 9 protection.",
    bullets: [
      "Cancel only when the order status still allows buyer cancel.",
      "Open a dispute from the order page with a clear reason.",
      "Admin may refund, pay the seller, or split (partial). Credits appear when the ledger records them.",
    ],
    link: { href: "/contact-us", label: "Contact support" },
    desktop: {
      src: "/help/buying/06-dispute-desktop.png",
      label: "Desktop",
    },
  },
];

function ShotFrame({ shot }: { shot: Shot }) {
  const [failed, setFailed] = useState(!shot.src);
  return (
    <div
      className={`help-shot ${shot.mobile ? "help-shot-mobile" : "help-shot-desktop"}`}
    >
      <span className="help-shot-label">{shot.label}</span>
      {!failed && shot.src ? (
        <Image
          src={shot.src}
          alt={shot.label}
          fill
          sizes={shot.mobile ? "220px" : "(max-width: 900px) 100vw, 520px"}
          style={{ objectFit: "cover" }}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="help-shot-fallback">
          <i className="fas fa-image" aria-hidden />
          <span>
            Add screenshot
            <br />
            <code style={{ fontSize: "0.7em", color: "#cbd5e1" }}>
              {shot.src || "public/help/…"}
            </code>
          </span>
        </div>
      )}
    </div>
  );
}

export default function HelpBuyingClient() {
  return (
    <main className="help-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <Link href="/help">Help</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Buying</span>
        </nav>

        <div className="help-guide-top">
          <div>
            <Link href="/help" className="help-back">
              <i className="fas fa-arrow-left" /> All help topics
            </Link>
            <h1>Buying on Thick 9</h1>
            <p>
              A clear path from finding a service to paying in escrow, tracking
              delivery, completing the order, or opening a dispute.
            </p>
          </div>
          <Link href="/client-dashboard" className="help-btn help-btn-primary">
            <i className="fas fa-gauge-high" /> Client Hub
          </Link>
        </div>

        <nav className="help-toc" aria-label="On this page">
          {STEPS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`}>
              <span>{i + 1}</span> {s.title}
            </a>
          ))}
        </nav>

        <div className="help-steps">
          {STEPS.map((s, i) => (
            <article key={s.id} id={s.id} className="help-step">
              <div className="help-step-copy">
                <span className="help-step-num">{i + 1}</span>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
                <ul>
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                {s.link && (
                  <Link href={s.link.href} className="help-step-link">
                    {s.link.label} <i className="fas fa-arrow-right" />
                  </Link>
                )}
              </div>
              <div className="help-step-media">
                {s.desktop && s.mobile ? (
                  <div className="help-shot-pair">
                    <ShotFrame shot={s.desktop} />
                    <ShotFrame shot={s.mobile} />
                  </div>
                ) : s.desktop ? (
                  <ShotFrame shot={s.desktop} />
                ) : null}
              </div>
            </article>
          ))}
        </div>

        <div className="help-callout">
          <i className="fas fa-shield-halved" aria-hidden />
          <div>
            <strong>Escrow protects both sides</strong>
            <p>
              Funds stay with the platform until you accept the work or a
              dispute is resolved. Prefer in-platform messages and order actions
              so there is a clear record.
            </p>
          </div>
        </div>

        <div className="help-footer-nav">
          <Link href="/help" className="help-btn help-btn-ghost">
            <i className="fas fa-arrow-left" /> Help home
          </Link>
          <Link href="/contact-us" className="help-btn help-btn-primary">
            Contact support
          </Link>
        </div>
      </div>
    </main>
  );
}
