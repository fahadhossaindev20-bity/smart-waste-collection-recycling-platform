"use client";

import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600 mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
            <p className="text-sm text-gray-500">Last updated: December 2026</p>
          </div>
        </div>

        <div className="prose prose-gray max-w-none space-y-6 text-gray-600">
          <section>
            <h2 className="text-xl font-semibold text-gray-900">1. Information We Collect</h2>
            <p>We collect information you provide directly, including your name, email address, phone number, and address when you create an account or request a waste pickup. We also collect usage data to improve our services.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">2. How We Use Your Information</h2>
            <p>Your information is used to provide waste collection services, process payments, send notifications about your pickups, and improve our platform. We do not sell your personal information to third parties.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">3. Data Security</h2>
            <p>We implement industry-standard security measures to protect your data, including encryption of sensitive information, secure authentication via JWT tokens, and secure payment processing through Stripe.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">4. Cookies & Tracking</h2>
            <p>We use essential cookies and local storage to maintain your authentication session. We do not use third-party tracking cookies for advertising purposes.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">5. Third-Party Services</h2>
            <p>We use trusted third-party services including Google OAuth for authentication, Stripe for payment processing, and Cloudinary for image storage. Each service has its own privacy policy governing data handling.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">6. Your Rights</h2>
            <p>You have the right to access, update, or delete your personal information at any time through your account settings. You may also contact us to request data export or account deletion.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">7. Contact Us</h2>
            <p>If you have questions about this Privacy Policy, contact us at <span className="text-emerald-600">info@wastewise.com</span> or call <span className="text-emerald-600">+1 (555) 123-4567</span>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
