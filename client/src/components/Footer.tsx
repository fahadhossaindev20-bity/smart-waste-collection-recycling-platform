"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Recycle,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
];

const categoryLinks = [
  "Plastic Waste",
  "Paper & Cardboard",
  "Glass Waste",
  "Metal Waste",
  "Organic Waste",
  "E-Waste",
];

export default function Footer() {
  const [year, setYear] = useState(2026);
  useEffect(() => { setYear(new Date().getFullYear()); }, []);
  return (
    <footer className="bg-gray-950 text-gray-400">
      {/* Newsletter CTA */}
      <div className="border-b border-gray-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Stay Updated</h3>
              <p className="text-sm text-gray-500">Get the latest news on waste management and recycling tips.</p>
            </div>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 text-sm font-semibold transition-colors"
            >
              Join WasteWise <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-5">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Recycle className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-white">
                Waste<span className="text-emerald-400">Wise</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-500">
              Making waste collection smarter and greener. We help households
              and businesses manage waste responsibly while encouraging
              recycling and reducing improper disposal.
            </p>
            <div className="flex gap-3">
              {[
                { label: "Facebook", svg: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" },
                { label: "X", svg: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" },
                { label: "LinkedIn", svg: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
              ].map((s) => (
                <a
                  key={s.label}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-900 border border-gray-800 text-gray-500 transition-all hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
                  aria-label={s.label}
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d={s.svg}/></svg>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Waste Categories */}
          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-white">
              Waste Categories
            </h3>
            <ul className="space-y-3">
              {categoryLinks.map((cat) => (
                <li key={cat}>
                  <Link
                    href="/waste-categories"
                    className="text-sm text-gray-500 transition-colors hover:text-emerald-400"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-white">
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 border border-gray-800">
                  <Mail className="h-4 w-4 text-emerald-400" />
                </div>
                <span className="text-gray-500">info@wastewise.com</span>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 border border-gray-800">
                  <Phone className="h-4 w-4 text-emerald-400" />
                </div>
                <span className="text-gray-500">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 border border-gray-800">
                  <MapPin className="h-4 w-4 text-emerald-400" />
                </div>
                <span className="text-gray-500">123 Green Street, Eco City, EC 10001</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-gray-800/50 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-gray-600">
              &copy; {year} WasteWise. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link
                href="/privacy"
                className="text-xs text-gray-600 transition-colors hover:text-gray-400"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-xs text-gray-600 transition-colors hover:text-gray-400"
              >
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
