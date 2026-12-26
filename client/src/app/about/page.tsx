"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Lightbulb, Users, Shield, Target, Eye } from "lucide-react";

const values = [
  { icon: Leaf, title: "Sustainability", desc: "Committed to reducing waste and protecting our planet for future generations." },
  { icon: Lightbulb, title: "Innovation", desc: "Leveraging technology to make waste management smarter and more efficient." },
  { icon: Users, title: "Community", desc: "Building a community of environmentally conscious individuals and businesses." },
  { icon: Shield, title: "Transparency", desc: "Open and honest about our processes, pricing, and environmental impact." },
];

const team = [
  { name: "Sarah Chen", role: "CEO & Founder", desc: "Environmental engineer with 15+ years in waste management innovation.", avatar: "SC" },
  { name: "Marcus Johnson", role: "Head of Operations", desc: "Logistics expert specializing in sustainable collection systems.", avatar: "MJ" },
  { name: "Priya Patel", role: "Chief Technology Officer", desc: "Tech leader driving our smart recycling platform development.", avatar: "PP" },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        {/* Hero */}
        <section className="bg-gradient-to-br from-emerald-600 to-green-700 text-white py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">About WasteWise</h1>
            <p className="text-lg md:text-xl text-emerald-100 max-w-3xl mx-auto">
              We&apos;re on a mission to transform waste management through technology, making recycling accessible and efficient for everyone.
            </p>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
            <Card className="border-emerald-200 shadow-lg">
              <CardContent className="p-8">
                <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                  <Target className="h-7 w-7 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Our Mission</h2>
                <p className="text-gray-600 leading-relaxed">
                  To revolutionize waste collection and recycling by connecting households and businesses with professional waste management services. We aim to reduce improper waste disposal, increase recycling rates, and build a cleaner, greener future through smart technology.
                </p>
              </CardContent>
            </Card>
            <Card className="border-emerald-200 shadow-lg">
              <CardContent className="p-8">
                <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                  <Eye className="h-7 w-7 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Our Vision</h2>
                <p className="text-gray-600 leading-relaxed">
                  A world where every piece of waste is properly collected, sorted, and recycled. We envision communities where sustainable waste management is the norm, not the exception — powered by innovation and driven by environmental responsibility.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Core Values</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((v) => (
                <Card key={v.title} className="text-center border-0 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <v.icon className="h-6 w-6 text-emerald-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{v.title}</h3>
                    <p className="text-sm text-gray-600">{v.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
              Passionate professionals dedicated to making waste management smarter and more sustainable.
            </p>
            <div className="grid sm:grid-cols-3 gap-8">
              {team.map((m) => (
                <Card key={m.name} className="text-center border-0 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="p-8">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-700 text-xl font-bold">
                      {m.avatar}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{m.name}</h3>
                    <p className="text-emerald-600 font-medium text-sm mb-2">{m.role}</p>
                    <p className="text-sm text-gray-600">{m.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 px-4 bg-emerald-600 text-white">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { num: "10K+", label: "Customers Served" },
              { num: "50K+", label: "Tons Recycled" },
              { num: "200+", label: "Service Areas" },
              { num: "95%", label: "Satisfaction Rate" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-3xl md:text-4xl font-bold mb-1">{s.num}</div>
                <div className="text-emerald-200 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
