// app/help/client.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "@/styles/pages/help.css";

type Path = {
  href: string;
  title: string;
  blurb: string;
  icon: string;
  /** Optional cover under public/ e.g. /help/covers/buying.png */
  cover?: string;
  ready?: boolean;
};

const PATHS: Path[] = [
  {
    href: "/help/buying",
    title: "Buying on Thick 9",
    blurb:
      "Find services, checkout with escrow, track orders, complete work, and handle disputes.",
    icon: "fa-bag-shopping",
    cover: "/help/covers/buying.png",
    ready: true,
  },
  {
    href: "/help/selling",
    title: "Selling on Thick 9",
    blurb:
      "Post services, manage orders, deliver files, boost visibility, and request payouts.",
    icon: "fa-store",
    cover: "/help/covers/selling.png",
    ready: true,
  },
  {
    href: "/help/affiliate",
    title: "Affiliate program",
    blurb:
      "Share referral links, track commissions, join groups, and withdraw earnings.",
    icon: "fa-handshake",
    cover: "/help/covers/affiliate.png",
    ready: true,
  },
];

function Cover({ src, icon, title }: { src?: string; icon: string; title: string }) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className="help-path-visual">
      {!failed && src ? (
        <Image
          src={src}
          alt={title}
          fill
          sizes="(max-width: 900px) 100vw, 360px"
          style={{ objectFit: "cover" }}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="help-visual-fallback" aria-hidden>
          <i className={`fas ${icon}`} />
        </div>
      )}
    </div>
  );
}

export default function HelpIndexClient() {
  return (
    <main className="help-shell">
      <div className="help-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-sep" aria-hidden="true" />
          <span className="breadcrumb-current">Help</span>
        </nav>

        <header className="help-hero">
          <div className="help-kicker">
            <i className="fas fa-life-ring" /> Help Center
          </div>
          <h1>How can we help you?</h1>
          <p>
            Short, visual guides for clients, freelancers, and affiliates — from
            first click to payout or completed order.
          </p>
        </header>

        <section className="help-paths" aria-label="Help topics">
          {PATHS.map((p) => (
            <Link
              key={p.href}
              href={p.ready ? p.href : "/help"}
              className={`help-path-card${p.ready ? "" : " is-muted"}`}
              onClick={(e) => {
                if (!p.ready) {
                  e.preventDefault();
                }
              }}
              aria-disabled={!p.ready}
            >
              <Cover src={p.cover} icon={p.icon} title={p.title} />
              <div className="help-path-body">
                <h2>{p.title}</h2>
                <p>{p.blurb}</p>
                <span className="help-path-cta">
                  {p.ready ? (
                    <>
                      Open guide <i className="fas fa-arrow-right" />
                    </>
                  ) : (
                    <>Coming soon</>
                  )}
                </span>
              </div>
            </Link>
          ))}
        </section>

        <div className="help-callout">
          <i className="fas fa-headset" aria-hidden />
          <div>
            <strong>Need a person?</strong>
            <p>
              Guides cover the common flows. For account or billing issues,{" "}
              <Link href="/contact-us">contact support</Link>. For an active
              order problem, open the order and use dispute or message the
              seller.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
