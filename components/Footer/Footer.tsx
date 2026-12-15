// components/Footer/Footer.tsx

"use client";

import React, { useState } from "react";
import Link from "next/link";
import "@/styles/pages/footer.css";

export default function Footer() {
  // State for year avoids hydration mismatch in Next.js
  const [year] = useState<number>(() => new Date().getFullYear());

  return (
    <footer className="main-footer">
      <div className="footer-content-wrapper">
        {/* Branding Column */}
        <div className="footer-column branding-column">
          <div className="logo">Thick 9</div>
          <p className="tagline">Connecting talent with opportunity worldwide.</p>
          <div className="social-icons">
            <a href="#" aria-label="Facebook">
              <i className="fab fa-facebook-f" />
            </a>
            <a href="#" aria-label="Twitter">
              <i className="fab fa-twitter" />
            </a>
            <a href="#" aria-label="LinkedIn">
              <i className="fab fa-linkedin-in" />
            </a>
            <a href="#" aria-label="Instagram">
              <i className="fab fa-instagram" />
            </a>
          </div>
        </div>

        {/* Explore Column */}
        <div className="footer-column">
          <h3>Explore</h3>
          <ul>
            <li>
              <Link href="/services/graphics-design">Graphics &amp; Design</Link>
            </li>
            <li>
              <Link href="/services/programming-tech">Programming &amp; Tech</Link>
            </li>
            <li>
              <Link href="/services/digital-marketing">Digital Marketing</Link>
            </li>
            <li>
              <Link href="/services">All Categories &rarr;</Link>
            </li>
          </ul>
        </div>

        {/* About Column */}
        <div className="footer-column">
          <h3>About</h3>
          <ul>
            <li>
              <Link href="/careers">Careers</Link>
            </li>
            <li>
              <Link href="/partners">Partnerships</Link>
            </li>
            <li>
              <Link href="/contact-us">Contact Us</Link>
            </li>
            <li>
              <Link href="/terms-and-privacy">Terms and Privacy</Link>
            </li>
          </ul>
        </div>

        {/* Support Column — docs hub + role guides */}
        <div className="footer-column">
          <h3>Support</h3>
          <ul>
            <li>
              <Link href="/help">Help &amp; Support Center</Link>
            </li>
            <li>
              <Link href="/safety">Trust &amp; Safety</Link>
            </li>
            <li>
              <Link href="/help/selling">Selling on Thick 9</Link>
            </li>
            <li>
              <Link href="/help/buying">Buying on Thick 9</Link>
            </li>           
          </ul>
        </div>
      </div>

      <div className="footer-bottom-row">
        <p>
          &copy; <span>{year}</span> Thick 9 Marketplace. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
