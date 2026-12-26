"use client";

import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600 mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Terms & Conditions</h1>
            <p className="text-sm text-gray-500">Last updated: December 2026</p>
          </div>
        </div>

        <div className="prose prose-gray max-w-none space-y-6 text-gray-600">
          <section>
            <h2 className="text-xl font-semibold text-gray-900">1. Acceptance of Terms</h2>
            <p>By accessing and using the WasteWise platform, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">2. Services</h2>
            <p>WasteWise provides a smart waste collection and recycling platform that connects customers with waste collection operators. Our services include waste pickup scheduling, recycling tracking, and payment processing.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">3. User Accounts</h2>
            <p>You must provide accurate information when creating an account. You are responsible for maintaining the security of your account credentials. Notify us immediately of any unauthorized use.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">4. Waste Collection</h2>
            <p>Waste must be properly sorted according to the categories listed on our platform. Hazardous materials not listed in our accepted categories must not be included in pickup requests. Users are responsible for ensuring waste is accessible for collection at the scheduled time.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">5. Payments</h2>
            <p>Payments are processed securely through Stripe. Pricing is based on waste type and weight as determined by the collection operator. All payments are final once the collection is confirmed as completed.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">6. Cancellation</h2>
            <p>Pickup requests may be cancelled before they are approved by an operator. Once a pickup is scheduled, cancellation may incur a fee. Contact support for assistance with cancellations.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">7. Limitation of Liability</h2>
            <p>WasteWise is not liable for any indirect, incidental, or consequential damages arising from the use of our services. Our liability is limited to the amount paid for the specific service in question.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">8. Changes to Terms</h2>
            <p>We reserve the right to update these terms at any time. Users will be notified of significant changes via email or in-app notifications. Continued use of the platform constitutes acceptance of updated terms.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">9. Contact</h2>
            <p>For questions regarding these Terms, contact us at <span className="text-emerald-600">info@wastewise.com</span> or call <span className="text-emerald-600">+1 (555) 123-4567</span>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
