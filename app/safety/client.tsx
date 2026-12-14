// app/safety/client.tsx
"use client";

import React from "react";
import Link from "next/link";
import "@/styles/pages/help.css";
import "@/styles/pages/safety.css";

const PILLARS = [
  {
    id: "escrow",
    icon: "fa-lock",
    title: "Escrow protection",
    body: "When a buyer pays for a service, funds are held until the order is completed or a dispute is resolved. This reduces the risk of paying for work that never arrives—or working without a clear payment path.",
  },
  {
    id: "disputes",
    icon: "fa-scale-balanced",
    title: "Fair dispute process",
    body: "If delivery fails or quality is contested, either side can open a dispute from the order. Admins can refund the buyer, release payment to the seller, or apply a partial resolution based on the evidence.",
  },
  {
    id: "report",
    icon: "fa-flag",
    title: "Report harmful behaviour",
    body: "Report profiles, jobs, or services that break the rules (scams, harassment, prohibited content). Reports go to the admin queue so the team can warn, restrict, or remove accounts when needed.",
  },
  {
    id: "security",
    icon: "fa-shield-halved",
    title: "Account security",
    body: "Enable two-factor authentication (2FA) in settings. Keep payout and login details private. Thick 9 will never ask for your password or OTP in a direct message.",
  },
];

const RULES = [
  {
    title: "Stay on the platform for paid work",
    text: "Discuss and pay through Thick 9 orders when possible. Off-platform deals remove escrow protection for both sides.",
  },
  {
    title: "No fraud, chargeback abuse, or fake reviews",
    text: "Misrepresenting delivery, manipulating ratings, or abusing payment disputes can lead to account limits or removal.",
  },
  {
    title: "Respect people and the law",
    text: "Harassment, hate, adult content involving minors, illegal goods/services, and clear IP theft are not allowed.",
  },
  {
    title: "Accurate listings and jobs",
    text: "Services and job posts must match what is delivered or requested. Misleading packages or bait pricing may be removed.",
  },
];

export default function SafetyClient() {
  return (
    <main className="help-shell safety-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Trust &amp; Safety</span>
        </nav>

        <header className="help-hero safety-hero">
          <div className="help-kicker">
            <i className="fas fa-shield-halved" /> Trust &amp; Safety
          </div>
          <h1>A safer marketplace for talent and clients</h1>
          <p>
            Thick 9 combines escrow, order tools, reporting, and account
            controls so buyers and freelancers can work with clearer
            expectations—and a path to resolve problems.
          </p>
        </header>

        <section className="safety-pillars" aria-label="How we protect you">
          {PILLARS.map((p) => (
            <article key={p.id} id={p.id} className="safety-pillar">
              <div className="safety-pillar-icon" aria-hidden>
                <i className={`fas ${p.icon}`} />
              </div>
              <h2>{p.title}</h2>
              <p>{p.body}</p>
            </article>
          ))}
        </section>

        <section className="safety-panel" aria-labelledby="rules-heading">
          <h2 id="rules-heading">Community expectations</h2>
          <p className="safety-lead">
            Everyone on Thick 9—buyers, freelancers, and affiliates—is expected
            to follow these baseline rules. Detailed terms live in our legal
            pages; this page is the practical summary.
          </p>
          <ul className="safety-rules">
            {RULES.map((r) => (
              <li key={r.title}>
                <strong>{r.title}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="safety-panel safety-actions" aria-labelledby="act-heading">
          <h2 id="act-heading">What you can do</h2>
          <div className="safety-action-grid">
            <Link href="/help/buying" className="safety-action">
              <i className="fas fa-bag-shopping" />
              <div>
                <strong>Buyer guide</strong>
                <span>Orders, complete, cancel, disputes</span>
              </div>
            </Link>
            <Link href="/help/selling" className="safety-action">
              <i className="fas fa-store" />
              <div>
                <strong>Seller guide</strong>
                <span>Delivery, revisions, payouts</span>
              </div>
            </Link>
            <Link href="/client-orders-history" className="safety-action">
              <i className="fas fa-clipboard-list" />
              <div>
                <strong>Your orders</strong>
                <span>Track or open a dispute</span>
              </div>
            </Link>
            <Link href="/contact-us" className="safety-action">
              <i className="fas fa-headset" />
              <div>
                <strong>Contact support</strong>
                <span>Account or billing issues</span>
              </div>
            </Link>
          </div>
        </section>

        <div className="help-callout">
          <i className="fas fa-triangle-exclamation" aria-hidden />
          <div>
            <strong>Urgent safety concern?</strong>
            <p>
              If you are in immediate danger, contact local emergency services
              first. For platform abuse, report the profile or order and{" "}
              <Link href="/contact-us">message support</Link> with links and
              screenshots so the team can act faster.
            </p>
          </div>
        </div>

        <div className="help-footer-nav">
          <Link href="/help" className="help-btn help-btn-ghost">
            <i className="fas fa-arrow-left" /> Help Center
          </Link>
          <Link href="/terms-and-privacy" className="help-btn help-btn-ghost">
            Terms &amp; Privacy
          </Link>
          <Link href="/contact-us" className="help-btn help-btn-primary">
            Contact support
          </Link>
        </div>
      </div>
    </main>
  );
}
