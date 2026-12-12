// app/help/selling/client.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "@/styles/pages/help.css";

type Shot = {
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
    id: "setup",
    title: "Set up your seller profile",
    body: "Complete Freelancer Settings so buyers trust you — photo, title, skills, portfolio media, and payout details.",
    bullets: [
      "Turn on 2FA when you are ready for stronger account security.",
      "Add payout method (e.g. MoMo / bank by country) before requesting withdrawals.",
      "Keep your online status visible if you want buyers to see when you are available.",
    ],
    link: { href: "/freelancer-settings", label: "Freelancer Settings" },
    desktop: {
      src: "/help/selling/01-settings-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/selling/01-settings-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "post",
    title: "Post a service",
    body: "Use Post Service to create packages, add-ons, FAQs, images, and pricing. Save drafts, then publish when ready.",
    bullets: [
      "Offer clear Basic / Standard / Premium packages with delivery time and revisions.",
      "Use the live preview — it mirrors the public service page buyers see.",
      "Publish only when media and description are complete; you can pause later without deleting.",
    ],
    link: { href: "/post-service", label: "Post a service" },
    desktop: {
      src: "/help/selling/02-post-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/selling/02-post-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "manage-listings",
    title: "Manage listings",
    body: "Service Management lists every active and draft service. Pause, resume, edit, or open the public page and dashboard.",
    bullets: [
      "Paused services stay off marketplace listings; only you can preview them.",
      "Service Dashboard shows analytics, clicks, and tools for that one service.",
      "Edit content from the dashboard modals or reopen Post Service with the draft id.",
    ],
    link: { href: "/service-management", label: "Service Management" },
    desktop: {
      src: "/help/selling/03-management-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/selling/03-management-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "orders",
    title: "Handle orders",
    body: "When a buyer pays, the order enters escrow. Deliver on time, answer messages, and use revision or extension when needed.",
    bullets: [
      "Freelancer Orders is your global queue; each service also has order tools on its dashboard.",
      "Deliver files and a note from the order actions; buyers accept when satisfied.",
      "Request extension or submit revision responses according to the order status rules.",
    ],
    link: { href: "/freelancer-orders", label: "Freelancer Orders" },
    desktop: {
      src: "/help/selling/04-orders-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/selling/04-orders-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "boost",
    title: "Promote & boost",
    body: "Optional paid boosts mark a service as Sponsored on home and search. Coupons and custom offers help convert buyers you already talk to.",
    bullets: [
      "Buy boost from the service dashboard when payment is wired; smoke-test mode may activate without charge.",
      "Create coupons for discounts; buyers validate them at checkout.",
      "Send custom offers from the dashboard or chat so buyers can pay a special price.",
    ],
    link: { href: "/freelancer-analytics", label: "Analytics & promos" },
    desktop: {
      src: "/help/selling/05-boost-desktop.png",
      label: "Desktop",
    },
  },
  {
    id: "payouts",
    title: "Earnings & withdrawals",
    body: "Completed orders credit your seller balance. Request a withdrawal from Freelancer Withdrawals; admin processes the queue until automatic payouts are live.",
    bullets: [
      "Check Freelancer Dashboard and Analytics for spend, orders, and goals.",
      "Withdrawal methods depend on your profile country (e.g. MoMo in Ghana, bank in Nigeria).",
      "Keep payout details accurate in Settings so approved requests can be paid.",
    ],
    link: { href: "/freelancer-withdrawals", label: "Withdrawals" },
    desktop: {
      src: "/help/selling/06-payouts-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/selling/06-payouts-mobile.png",
      label: "Mobile",
      mobile: true,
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

export default function HelpSellingClient() {
  return (
    <main className="help-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <Link href="/help">Help</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Selling</span>
        </nav>

        <div className="help-guide-top">
          <div>
            <Link href="/help" className="help-back">
              <i className="fas fa-arrow-left" /> All help topics
            </Link>
            <h1>Selling on Thick 9</h1>
            <p>
              From profile setup and publishing a service to delivering orders,
              promoting listings, and withdrawing earnings.
            </p>
          </div>
          <Link href="/freelancer-dashboard" className="help-btn help-btn-primary">
            <i className="fas fa-gauge-high" /> Freelancer Dashboard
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
          <i className="fas fa-clock" aria-hidden />
          <div>
            <strong>On-time delivery builds level progress</strong>
            <p>
              Seller level can rise with completed work and performance. Keep
              response times and delivery dates realistic — buyers see due dates
              and can open disputes if work stalls.
            </p>
          </div>
        </div>

        <div className="help-footer-nav">
          <Link href="/help" className="help-btn help-btn-ghost">
            <i className="fas fa-arrow-left" /> Help home
          </Link>
          <Link href="/help/buying" className="help-btn help-btn-ghost">
            Buying guide
          </Link>
          <Link href="/contact-us" className="help-btn help-btn-primary">
            Contact support
          </Link>
        </div>
      </div>
    </main>
  );
}
