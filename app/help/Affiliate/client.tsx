// app/help/affiliate/client.tsx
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
    id: "switch",
    title: "Switch to Affiliate mode",
    body: "Use the account switcher in the header to work as an affiliate. Your referral identity stays linked to the same login.",
    bullets: [
      "You can still buy or sell with the same account; mode changes the tools you see.",
      "Complete Affiliate Settings so your profile and payout preferences are saved.",
      "Referral attribution uses your code or link when someone signs up or orders.",
    ],
    link: { href: "/affiliate-settings", label: "Affiliate Settings" },
    desktop: {
      src: "/help/affiliate/01-settings-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/affiliate/01-settings-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "link",
    title: "Share your referral link",
    body: "Copy your referral URL or QR from settings/dashboard. Anyone who joins or buys through it can count toward your network and commissions.",
    bullets: [
      "Prefer the official link so tracking cookies and codes stay consistent.",
      "Download banners or use share captions that already include your ref parameter.",
      "Self-referrals and fraud patterns may be flagged — promote real audiences only.",
    ],
    link: { href: "/affiliate-dashboard", label: "Affiliate Dashboard" },
    desktop: {
      src: "/help/affiliate/02-link-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/affiliate/02-link-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "commissions",
    title: "How commissions work",
    body: "Platform affiliate rates can be tiered by performance. Solo referrals earn your platform share; group promos can add a freelancer-funded pool when a tracked team link is used.",
    bullets: [
      "Rates and ranks show on the dashboard (e.g. progression / prestige roadmap).",
      "Earnings often move to available balance when related orders complete.",
      "Group tracking uses team codes (tg) so the promoting member and leader can share the pool per your program rules.",
    ],
    link: { href: "/affiliate-dashboard", label: "View earnings" },
    desktop: {
      src: "/help/affiliate/03-commissions-desktop.png",
      label: "Desktop",
    },
  },
  {
    id: "groups",
    title: "Affiliate groups & partners",
    body: "Groups let affiliates team up to promote freelancers who opt in. Creating a group may require a performance gate so only active affiliates lead teams.",
    bullets: [
      "Freelancers accept partnerships and set a promo rate from their earnings on tracked sales.",
      "Members get tracking links for partnered services; use those links for group attribution.",
      "Referral network (who you brought) is separate from group membership (who you invite).",
    ],
    link: { href: "/affiliate-teams", label: "Affiliate groups" },
    desktop: {
      src: "/help/affiliate/04-groups-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/affiliate/04-groups-mobile.png",
      label: "Mobile",
      mobile: true,
    },
  },
  {
    id: "tools",
    title: "Marketing tools",
    body: "Use dashboard promotion kits, logos, and generated banners. Assets in /assets stay available for download when you package them.",
    bullets: [
      "Test postback URLs from settings if you run external tracking.",
      "Social connections are optional; OAuth may be limited until fully configured.",
      "API keys are for advanced integrations when enabled on your account.",
    ],
    link: { href: "/affiliate-settings", label: "Marketing & tracking" },
    desktop: {
      src: "/help/affiliate/05-tools-desktop.png",
      label: "Desktop",
    },
  },
  {
    id: "payouts",
    title: "Request a payout",
    body: "When your available affiliate balance meets the minimum, request a payout. Admin approves and marks paid in the affiliate payout queue.",
    bullets: [
      "Keep payout details correct in settings before requesting.",
      "History of requests appears on the dashboard financials section.",
      "Buyer refunds are separate — they are not the same as affiliate withdrawals.",
    ],
    link: { href: "/affiliate-dashboard", label: "Dashboard & payouts" },
    desktop: {
      src: "/help/affiliate/06-payouts-desktop.png",
      label: "Desktop",
    },
    mobile: {
      src: "/help/affiliate/06-payouts-mobile.png",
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

export default function HelpAffiliateClient() {
  return (
    <main className="help-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <Link href="/help">Help</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Affiliate</span>
        </nav>

        <div className="help-guide-top">
          <div>
            <Link href="/help" className="help-back">
              <i className="fas fa-arrow-left" /> All help topics
            </Link>
            <h1>Affiliate program</h1>
            <p>
              Referral links, commissions, groups, marketing tools, and how to
              withdraw affiliate earnings on Thick 9.
            </p>
          </div>
          <Link href="/affiliate-dashboard" className="help-btn help-btn-primary">
            <i className="fas fa-chart-line" /> Affiliate Dashboard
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
          <i className="fas fa-link" aria-hidden />
          <div>
            <strong>Always use tracked links</strong>
            <p>
              Plain product URLs without your ref or team tracking code may not
              attribute the sale. Copy links from the dashboard or settings so
              commissions and group splits can apply.
            </p>
          </div>
        </div>

        <div className="help-footer-nav">
          <Link href="/help" className="help-btn help-btn-ghost">
            <i className="fas fa-arrow-left" /> Help home
          </Link>
          <Link href="/help/selling" className="help-btn help-btn-ghost">
            Selling guide
          </Link>
          <Link href="/contact-us" className="help-btn help-btn-primary">
            Contact support
          </Link>
        </div>
      </div>
    </main>
  );
}
