// app/careers/client.tsx
"use client";

import React from "react";
import Link from "next/link";
import "@/styles/pages/help.css";
import "@/styles/pages/about-pages.css";

const VALUES = [
  {
    icon: "fa-globe-africa",
    title: "Africa-first, global-ready",
    body: "We design for real payment rails, connectivity, and talent markets across the continent—then scale outward with care.",
  },
  {
    icon: "fa-handshake",
    title: "Fair marketplace",
    body: "Escrow, clear order flows, and trust tools matter as much as growth. We build for buyers and freelancers, not only for volume.",
  },
  {
    icon: "fa-rocket",
    title: "Ship with craft",
    body: "Small team, high ownership. You will see your work on a live product used by people hiring and earning on Thick 9.",
  },
];

/** Update status tags when you open real roles */
const ROLES: {
  title: string;
  blurb: string;
  tag: string;
  open: boolean;
}[] = [
  {
    title: "Full-stack engineer",
    blurb:
      "Next.js, Node, and product features across orders, payments, and dashboards.",
    tag: "Coming soon",
    open: false,
  },
  {
    title: "Trust & support specialist",
    blurb:
      "Disputes, reports, and user guidance—keeping the marketplace fair and responsive.",
    tag: "Coming soon",
    open: false,
  },
  {
    title: "Growth & community",
    blurb:
      "Seller success, content, and partnerships that bring quality talent and clients on board.",
    tag: "Coming soon",
    open: false,
  },
];

export default function CareersClient() {
  return (
    <main className="help-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Careers</span>
        </nav>

        <header className="help-hero about-hero">
          <div className="help-kicker">
            <i className="fas fa-briefcase" /> Careers
          </div>
          <h1>Build the marketplace with us</h1>
          <p>
            Thick 9 connects clients with skilled freelancers. We are a focused
            team improving trust, payments, and tools for real work—not a page
            for freelancers to list services (that lives under Selling).
          </p>
        </header>

        <section className="about-grid" aria-label="How we work">
          {VALUES.map((v) => (
            <article key={v.title} className="about-card">
              <div className="about-card-icon" aria-hidden>
                <i className={`fas ${v.icon}`} />
              </div>
              <h2>{v.title}</h2>
              <p>{v.body}</p>
            </article>
          ))}
        </section>

        <section className="about-panel" aria-labelledby="roles-heading">
          <h2 id="roles-heading">Open roles</h2>
          <p className="about-lead">
            We are not actively hiring for fixed roles yet. When positions open,
            they will appear here with clear requirements and how to apply.
          </p>
          <ul className="about-roles">
            {ROLES.map((r) => (
              <li key={r.title}>
                <div>
                  <strong>{r.title}</strong>
                  <span>{r.blurb}</span>
                </div>
                <div className="about-role-meta">
                  <span
                    className={`about-tag ${r.open ? "is-open" : "is-soon"}`}
                  >
                    {r.tag}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="about-cta-row">
            <Link href="/contact-us" className="help-btn help-btn-primary">
              <i className="fas fa-paper-plane" /> General interest
            </Link>
            <Link href="/help/selling" className="help-btn help-btn-ghost">
              Want to sell on Thick 9?
            </Link>
          </div>
          <p className="about-note">
            Looking for freelance work as a seller? Create an account and{" "}
            <Link href="/help/selling">follow the selling guide</Link>—Careers
            is only for roles on the Thick 9 company team.
          </p>
        </section>

        <div className="help-callout">
          <i className="fas fa-envelope-open-text" aria-hidden />
          <div>
            <strong>Send a general application</strong>
            <p>
              Introduce yourself via{" "}
              <Link href="/contact-us">Contact Us</Link> with a short note on
              the area you care about (product, support, growth, design). We
              keep thoughtful messages on file when hiring starts.
            </p>
          </div>
        </div>

        <div className="help-footer-nav">
          <Link href="/" className="help-btn help-btn-ghost">
            <i className="fas fa-arrow-left" /> Home
          </Link>
          <Link href="/partners" className="help-btn help-btn-ghost">
            Partnerships
          </Link>
          <Link href="/contact-us" className="help-btn help-btn-primary">
            Contact
          </Link>
        </div>
      </div>
    </main>
  );
}
