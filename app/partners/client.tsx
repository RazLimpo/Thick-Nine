// app/partners/client.tsx
"use client";

import React from "react";
import Link from "next/link";
import "@/styles/pages/help.css";
import "@/styles/pages/about-pages.css";

const WHY = [
  {
    icon: "fa-users",
    title: "Access skilled talent",
    body: "A growing marketplace of freelancers across design, tech, marketing, writing, and more—with order and escrow flows already in product.",
  },
  {
    icon: "fa-building",
    title: "Work with institutions",
    body: "Universities, NGOs, and companies can explore structured ways to source work, sponsor categories, or run programs with Thick 9.",
  },
  {
    icon: "fa-chart-line",
    title: "Grow together",
    body: "From co-marketing to payment and infrastructure partners, we prioritise relationships that improve outcomes for clients and freelancers.",
  },
];

const TYPES = [
  {
    title: "Corporate & agency",
    body: "Volume hiring, preferred-vendor arrangements, or managed talent programs with clear commercial terms.",
  },
  {
    title: "Education & NGOs",
    body: "Skills programs, graduate pipelines, and community initiatives tied to real marketplace opportunity.",
  },
  {
    title: "Platform & fintech",
    body: "Payments, identity, or distribution partners that strengthen checkout, payouts, and reach across Africa.",
  },
  {
    title: "Media & brand",
    body: "Sponsored categories, campaigns, and storytelling that put quality freelancers and Thick 9 in front of the right audiences.",
  },
];

export default function PartnersClient() {
  return (
    <main className="help-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Partnerships</span>
        </nav>

        <header className="help-hero about-hero">
          <div className="help-kicker">
            <i className="fas fa-handshake" /> Partnerships
          </div>
          <h1>Partner with Thick 9</h1>
          <p>
            For organisations that want a formal relationship with the
            platform—not individual affiliate links or freelance gigs. Tell us
            what you are building and we will explore fit.
          </p>
        </header>

        <section className="about-grid" aria-label="Why partner">
          {WHY.map((w) => (
            <article key={w.title} className="about-card">
              <div className="about-card-icon" aria-hidden>
                <i className={`fas ${w.icon}`} />
              </div>
              <h2>{w.title}</h2>
              <p>{w.body}</p>
            </article>
          ))}
        </section>

        <section className="about-panel" aria-labelledby="types-heading">
          <h2 id="types-heading">Partnership types we consider</h2>
          <p className="about-lead">
            Every deal is different. These are common starting points; your
            proposal does not need to match a single box.
          </p>
          <div className="about-partner-types">
            {TYPES.map((t) => (
              <div key={t.title} className="about-partner-type">
                <strong>{t.title}</strong>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
          <div className="about-cta-row">
            <Link href="/contact-us" className="help-btn help-btn-primary">
              <i className="fas fa-envelope" /> Start a conversation
            </Link>
            <Link href="/help/affiliate" className="help-btn help-btn-ghost">
              Individual affiliate program
            </Link>
          </div>
          <p className="about-note">
            Promoting Thick 9 as an individual with a referral link? Use the{" "}
            <Link href="/help/affiliate">Affiliate program guide</Link> instead
            of this Partnerships form path.
          </p>
        </section>

        <section className="about-panel" aria-labelledby="next-heading">
          <h2 id="next-heading">What to include</h2>
          <p className="about-lead">
            When you write via Contact Us, a short brief helps us respond faster:
          </p>
          <ul className="about-checklist">
            <li>Your organisation and role</li>
            <li>What success looks like for you in 6–12 months</li>
            <li>Geography, audience, or category focus</li>
            <li>Whether you need commercial terms, integration, or co-marketing</li>
          </ul>
        </section>

        <div className="help-callout">
          <i className="fas fa-building" aria-hidden />
          <div>
            <strong>Not a sales pitch inbox for freelancers</strong>
            <p>
              Service promotions and custom offers belong on the marketplace.
              Partnerships is for institutional and platform-level
              collaboration with Thick 9.
            </p>
          </div>
        </div>

        <div className="help-footer-nav">
          <Link href="/" className="help-btn help-btn-ghost">
            <i className="fas fa-arrow-left" /> Home
          </Link>
          <Link href="/careers" className="help-btn help-btn-ghost">
            Careers
          </Link>
          <Link href="/contact-us" className="help-btn help-btn-primary">
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
}
