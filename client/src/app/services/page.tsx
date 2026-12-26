"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { Category } from "@/types";
import {
  Home, Building2, Recycle, Cpu, AlertTriangle, Package,
  ArrowRight, Truck, CheckCircle2,
} from "lucide-react";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

const services = [
  { icon: Home, title: "Residential Collection", desc: "Scheduled doorstep waste collection for households. We sort and recycle responsibly so you don't have to worry.", img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=250&fit=crop", gradient: "from-emerald-500 to-green-600" },
  { icon: Building2, title: "Commercial Collection", desc: "Tailored waste management solutions for offices, restaurants, and retail businesses of all sizes.", img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=250&fit=crop", gradient: "from-blue-500 to-indigo-600" },
  { icon: Recycle, title: "Recycling Services", desc: "Advanced sorting and recycling for plastic, paper, glass, and metal. Maximizing material recovery rates.", img: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&h=250&fit=crop", gradient: "from-teal-500 to-cyan-600" },
  { icon: Cpu, title: "E-Waste Handling", desc: "Safe collection and processing of electronic waste — computers, phones, batteries, and appliances.", img: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=400&h=250&fit=crop", gradient: "from-violet-500 to-purple-600" },
  { icon: AlertTriangle, title: "Hazardous Waste", desc: "Specialized handling for chemicals, paints, solvents, and other hazardous materials with full compliance.", img: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=400&h=250&fit=crop", gradient: "from-amber-500 to-orange-600" },
  { icon: Package, title: "Bulk Collection", desc: "Large-scale waste removal for renovations, cleanouts, and construction sites. Flexible scheduling available.", img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=250&fit=crop", gradient: "from-rose-500 to-pink-600" },
];

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/categories/active")
      .then((res) => setCategories(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        {/* Hero */}
        <section className="relative py-28 overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=1920&q=80&fit=crop" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gray-900/75" />
          </div>
          <div className="relative max-w-5xl mx-auto px-4 text-center">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.span variants={fadeInUp} className="inline-block text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-4">What We Do</motion.span>
              <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl font-bold text-white mb-6">Our Services</motion.h1>
              <motion.p variants={fadeInUp} className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Comprehensive waste collection and recycling services designed to keep your environment clean and green.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Service Cards */}
        <section className="py-24 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
            >
              <motion.div variants={fadeInUp} className="text-center mb-16">
                <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Services</span>
                <h2 className="text-4xl font-bold text-gray-900">What We Offer</h2>
              </motion.div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((s) => (
                  <motion.div key={s.title} variants={fadeInUp}>
                    <Card className="group h-full border-0 shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden">
                      <div className="relative h-44 overflow-hidden">
                        <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className={`absolute top-4 left-4 w-10 h-10 rounded-lg bg-gradient-to-br ${s.gradient} flex items-center justify-center text-white shadow-lg`}>
                          <s.icon className="h-5 w-5" />
                        </div>
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed mb-5">{s.desc}</p>
                        <div className="flex items-center gap-4">
                          <Link
                            href="/register"
                            className={buttonVariants({
                              size: "sm",
                              className: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm",
                            })}
                          >
                            <Truck className="h-4 w-4 mr-1.5" /> Request Pickup
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="grid md:grid-cols-2 gap-16 items-center"
            >
              <motion.div variants={fadeInUp} className="space-y-6">
                <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider">Why Choose Us</span>
                <h2 className="text-3xl font-bold text-gray-900">Professional Waste Management You Can Trust</h2>
                <div className="space-y-4">
                  {[
                    "Certified and trained collection operators",
                    "Real-time tracking of your pickup requests",
                    "Transparent per-kg pricing with no hidden fees",
                    "Detailed recycling reports for every collection",
                    "Secure Stripe-powered online payments",
                    "AI-powered chatbot for instant support",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                      <p className="text-gray-600">{item}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
              <motion.div variants={fadeInUp}>
                <img
                  src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&h=450&fit=crop"
                  alt="Green environment"
                  className="rounded-2xl shadow-2xl w-full object-cover"
                />
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Dynamic Categories */}
        <section className="py-24 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeInUp} className="text-center mb-16">
                <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Categories</span>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Available Waste Categories</h2>
                <p className="text-gray-500 max-w-2xl mx-auto">
                  We accept a wide range of waste types. Choose the categories that match your needs.
                </p>
              </motion.div>

              {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden border-0 shadow-md">
                      <Skeleton className="h-44 w-full" />
                      <CardContent className="p-5 space-y-3">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : categories.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categories.map((cat) => (
                    <motion.div key={cat._id} variants={fadeInUp}>
                      <Card className="group h-full border-0 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                        <div className="h-44 overflow-hidden">
                          {cat.image ? (
                            <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full bg-emerald-100 flex items-center justify-center">
                              <Recycle className="h-16 w-16 text-emerald-300" />
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5">
                          <h3 className="font-bold text-gray-900 mb-1">{cat.name}</h3>
                          <p className="text-sm text-gray-500 mb-2 line-clamp-2">{cat.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-emerald-600 font-bold">${cat.pricePerKg.toFixed(2)}/kg</span>
                            <Link href="/waste-categories" className="text-sm font-medium text-emerald-600 hover:text-emerald-700 inline-flex items-center">
                              Details <ArrowRight className="h-3.5 w-3.5 ml-1" />
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400">Categories will appear here once the backend is connected.</p>
              )}
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=1920&q=80&fit=crop" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 to-teal-800/85" />
          </div>
          <div className="relative max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">Ready to Get Started?</h2>
            <p className="text-emerald-100/80 mb-10 text-lg leading-relaxed">
              Request a waste pickup today and join thousands of satisfied customers making a difference.
            </p>
            <Link
              href="/register"
              className={buttonVariants({
                size: "lg",
                className: "bg-white text-emerald-700 hover:bg-emerald-50 font-semibold px-10 shadow-xl shadow-black/20 hover:-translate-y-0.5 transition-all duration-300",
              })}
            >
              Request Waste Pickup <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
