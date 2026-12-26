"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Lightbulb, Users, Shield, Target, Eye, ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

const values = [
  { icon: Leaf, title: "Sustainability", desc: "Committed to reducing waste and protecting our planet for future generations.", gradient: "from-emerald-500 to-green-600", bg: "bg-emerald-50" },
  { icon: Lightbulb, title: "Innovation", desc: "Leveraging technology to make waste management smarter and more efficient.", gradient: "from-amber-500 to-orange-600", bg: "bg-amber-50" },
  { icon: Users, title: "Community", desc: "Building a community of environmentally conscious individuals and businesses.", gradient: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
  { icon: Shield, title: "Transparency", desc: "Open and honest about our processes, pricing, and environmental impact.", gradient: "from-purple-500 to-violet-600", bg: "bg-purple-50" },
];

const team = [
  { name: "Sarah Chen", role: "CEO & Founder", desc: "Environmental engineer with 15+ years in waste management innovation.", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=face" },
  { name: "Marcus Johnson", role: "Head of Operations", desc: "Logistics expert specializing in sustainable collection systems.", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face" },
  { name: "Priya Patel", role: "Chief Technology Officer", desc: "Tech leader driving our smart recycling platform development.", img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&crop=face" },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        {/* Hero */}
        <section className="relative py-28 overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1920&q=80&fit=crop" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gray-900/75" />
          </div>
          <div className="relative max-w-5xl mx-auto px-4 text-center">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.span variants={fadeInUp} className="inline-block text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-4">About Us</motion.span>
              <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl font-bold text-white mb-6">About WasteWise</motion.h1>
              <motion.p variants={fadeInUp} className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                We&apos;re on a mission to transform waste management through technology, making recycling accessible and efficient for everyone.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-24 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="grid md:grid-cols-2 gap-8"
            >
              <motion.div variants={fadeInUp}>
                <Card className="h-full border-0 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500" />
                  <CardContent className="p-8">
                    <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-5">
                      <Target className="h-7 w-7 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
                    <p className="text-gray-600 leading-relaxed">
                      To revolutionize waste collection and recycling by connecting households and businesses with professional waste management services. We aim to reduce improper waste disposal, increase recycling rates, and build a cleaner, greener future through smart technology.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div variants={fadeInUp}>
                <Card className="h-full border-0 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-500" />
                  <CardContent className="p-8">
                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-5">
                      <Eye className="h-7 w-7 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h2>
                    <p className="text-gray-600 leading-relaxed">
                      A world where every piece of waste is properly collected, sorted, and recycled. We envision communities where sustainable waste management is the norm, not the exception — powered by innovation and driven by environmental responsibility.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Image + Story */}
        <section className="py-24 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="grid md:grid-cols-2 gap-16 items-center"
            >
              <motion.div variants={fadeInUp}>
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&h=400&fit=crop"
                    alt="Sustainability"
                    className="rounded-2xl shadow-2xl w-full object-cover"
                  />
                  <div className="absolute -bottom-6 -right-6 bg-white rounded-xl p-5 shadow-xl">
                    <p className="text-3xl font-bold text-emerald-600">5+</p>
                    <p className="text-sm text-gray-500">Years of Impact</p>
                  </div>
                </div>
              </motion.div>
              <motion.div variants={fadeInUp} className="space-y-6">
                <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider">Our Story</span>
                <h2 className="text-3xl font-bold text-gray-900">From a Simple Idea to a Movement</h2>
                <p className="text-gray-600 leading-relaxed">
                  WasteWise started when our founders noticed how much recyclable waste ended up in landfills simply because collection was inconvenient. We built a platform that connects users with certified waste collectors, making proper disposal as easy as ordering a ride.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Today, we serve thousands of households and businesses across 50+ areas, diverting hundreds of tons of waste from landfills every year. And we&apos;re just getting started.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Values */}
        <section className="py-24 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeInUp} className="text-center mb-16">
                <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">What Drives Us</span>
                <h2 className="text-4xl font-bold text-gray-900">Our Core Values</h2>
              </motion.div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {values.map((v) => (
                  <motion.div key={v.title} variants={fadeInUp}>
                    <div className={`group h-full rounded-2xl ${v.bg} p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}>
                      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${v.gradient} text-white mb-5 shadow-lg`}>
                        <v.icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{v.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{v.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Team */}
        <section className="py-24 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeInUp} className="text-center mb-16">
                <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Our People</span>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
                <p className="text-gray-500 max-w-2xl mx-auto">
                  Passionate professionals dedicated to making waste management smarter and more sustainable.
                </p>
              </motion.div>
              <div className="grid sm:grid-cols-3 gap-8">
                {team.map((m) => (
                  <motion.div key={m.name} variants={fadeInUp}>
                    <Card className="text-center border-0 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden bg-white">
                      <CardContent className="p-8">
                        <img
                          src={m.img}
                          alt={m.name}
                          className="w-24 h-24 rounded-full object-cover mx-auto mb-5 ring-4 ring-emerald-100"
                        />
                        <h3 className="text-lg font-bold text-gray-900">{m.name}</h3>
                        <p className="text-emerald-600 font-medium text-sm mb-3">{m.role}</p>
                        <p className="text-sm text-gray-500 leading-relaxed">{m.desc}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Stats */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=1920&q=80&fit=crop" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-emerald-900/85" />
          </div>
          <div className="relative max-w-6xl mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
            >
              {[
                { num: "10K+", label: "Customers Served" },
                { num: "500+", label: "Tons Recycled" },
                { num: "50+", label: "Service Areas" },
                { num: "98%", label: "Satisfaction Rate" },
              ].map((s) => (
                <motion.div key={s.label} variants={fadeInUp} className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                  <div className="text-4xl font-extrabold text-white mb-2">{s.num}</div>
                  <div className="text-emerald-200 text-sm">{s.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4 bg-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Join Our Mission</h2>
            <p className="text-gray-500 mb-8 text-lg">
              Be part of the change. Start managing your waste responsibly today.
            </p>
            <Link
              href="/register"
              className={buttonVariants({
                size: "lg",
                className: "bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-10 shadow-lg shadow-emerald-500/20",
              })}
            >
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
