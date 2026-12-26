"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Leaf,
  Calendar,
  DollarSign,
  BarChart3,
  Recycle,
  Truck,
  ClipboardCheck,
  CreditCard,
  ArrowRight,
  Star,
  TreePine,
  Droplets,
  Globe,
  Users,
  CheckCircle2,
  Shield,
  Clock,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import api from "@/lib/api";
import { Category } from "@/types";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" as const } },
};

const fadeInLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: "easeOut" as const } },
};

const fadeInRight = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: "easeOut" as const } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
};

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    api
      .get("/categories/active")
      .then((res) => setCategories(res.data))
      .catch(() => {})
      .finally(() => setLoadingCategories(false));
  }, []);

  return (
    <>
      <Navbar />

      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1920&q=80&fit=crop"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 via-gray-900/70 to-emerald-950/60" />
        </div>

        {/* Decorative floating orbs */}
        <div className="absolute top-20 right-[15%] w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-20 left-[10%] w-80 h-80 bg-teal-500/15 rounded-full blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid gap-12 lg:grid-cols-2 lg:items-center"
          >
            <motion.div variants={fadeInLeft} className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-medium text-emerald-300">Smart Waste Management Platform</span>
              </div>
              <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl leading-[1.1]">
                Clean Cities,{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                  Green Future
                </span>
              </h1>
              <p className="max-w-lg text-lg text-gray-300 leading-relaxed">
                Schedule waste pickups, track collections in real-time, and see your
                environmental impact. Join thousands making recycling effortless.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/register"
                  className={buttonVariants({
                    size: "lg",
                    className: "bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-base px-8 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-400/30 transition-all duration-300 hover:-translate-y-0.5",
                  })}
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center rounded-lg h-11 px-8 text-base font-semibold border-2 border-white/40 text-white hover:bg-white/15 backdrop-blur-sm transition-all duration-200"
                >
                  Explore Services
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-4">
                {[
                  { value: "10K+", label: "Pickups" },
                  { value: "500+", label: "Tons Recycled" },
                  { value: "98%", label: "Satisfaction" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <p className="text-2xl font-bold text-white">{s.value}</p>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={fadeInRight} className="hidden lg:block">
              <div className="relative">
                {/* Main image card with 3D tilt */}
                <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/40 ring-1 ring-white/10 transform perspective-[1000px] rotate-y-[-3deg] rotate-x-[2deg] hover:rotate-y-0 hover:rotate-x-0 transition-transform duration-700">
                  <img
                    src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600&h=450&fit=crop"
                    alt="Waste collection and recycling"
                    className="w-full h-[400px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                      <div className="flex -space-x-2">
                        {["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face", "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face", "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face"].map((src, i) => (
                          <img key={i} src={src} alt="" className="w-8 h-8 rounded-full border-2 border-white/30 object-cover" />
                        ))}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">5,000+ Happy Users</p>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(i => <Star key={i} className="h-3 w-3 text-yellow-400 fill-yellow-400" />)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating stat card */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="absolute -top-4 -right-6 bg-white rounded-xl p-4 shadow-xl shadow-black/10 ring-1 ring-black/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <Recycle className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">This Month</p>
                      <p className="text-lg font-bold text-gray-900">42 Tons</p>
                    </div>
                  </div>
                </motion.div>

                {/* Floating badge */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
                  className="absolute -bottom-3 -left-6 bg-white rounded-xl p-3 shadow-xl shadow-black/10 ring-1 ring-black/5"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span className="text-sm font-semibold text-gray-900">Pickup Completed!</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ TRUSTED BY ══════════════════════ */}
      <section className="border-y border-gray-100 bg-gray-50/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
            <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Trusted by</span>
            {["City Municipality", "Green Earth NGO", "EcoRecycle Corp", "Urban Clean Initiative"].map(name => (
              <span key={name} className="text-gray-400 font-semibold text-lg tracking-tight">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ CATEGORIES ══════════════════════ */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeInUp} className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">
              What We Handle
            </motion.span>
            <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900">
              Waste Categories
            </motion.h2>
            <motion.p variants={fadeInUp} className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
              From household waste to industrial materials — we collect, sort, and recycle it all responsibly.
            </motion.p>
          </motion.div>

          {loadingCategories ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <CardContent className="p-5 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={staggerContainer}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {categories.slice(0, 8).map((cat) => (
                <motion.div key={cat._id} variants={fadeInUp}>
                  <Card className="group overflow-hidden hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 border-gray-200/60 h-full">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-lg text-gray-900">{cat.name}</h3>
                      <p className="text-sm text-gray-500 mt-1.5 line-clamp-2">{cat.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-emerald-600">${cat.pricePerKg}/kg</span>
                        <Link
                          href="/waste-categories"
                          className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 group/link"
                        >
                          Details <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { name: "Household Waste", img: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&h=300&fit=crop", desc: "Everyday household waste including food scraps and packaging" },
                { name: "Plastic & Packaging", img: "https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=400&h=300&fit=crop", desc: "Plastic bottles, containers, and packaging materials" },
                { name: "Paper & Cardboard", img: "https://images.unsplash.com/photo-1585351650024-3a4557c92760?w=400&h=300&fit=crop", desc: "Newspapers, office paper, cardboard boxes" },
                { name: "Electronic Waste", img: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=400&h=300&fit=crop", desc: "Old electronics, batteries, and e-waste" },
              ].map((cat, i) => (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <Card className="group overflow-hidden hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 border-gray-200/60 h-full">
                    <div className="relative h-48 overflow-hidden">
                      <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-lg text-gray-900">{cat.name}</h3>
                      <p className="text-sm text-gray-500 mt-1.5 line-clamp-2">{cat.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════ WHY CHOOSE US ══════════════════════ */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Why WasteWise</span>
              <h2 className="text-4xl font-bold text-gray-900">
                Built for a Cleaner Tomorrow
              </h2>
              <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
                Everything you need to manage waste responsibly — from scheduling to tracking your environmental impact.
              </p>
            </motion.div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Leaf,
                  title: "Eco-Friendly",
                  desc: "Processes designed to minimize environmental impact and maximize recycling.",
                  gradient: "from-emerald-500 to-green-600",
                  bg: "bg-emerald-50",
                },
                {
                  icon: Clock,
                  title: "Smart Scheduling",
                  desc: "Pick a date and time that works for you. We show up right on schedule.",
                  gradient: "from-blue-500 to-indigo-600",
                  bg: "bg-blue-50",
                },
                {
                  icon: Shield,
                  title: "Transparent Pricing",
                  desc: "No hidden fees. Pay based on actual weight with clear per-kg rates.",
                  gradient: "from-amber-500 to-orange-600",
                  bg: "bg-amber-50",
                },
                {
                  icon: BarChart3,
                  title: "Impact Reports",
                  desc: "Track your recycling stats with detailed reports for every collection.",
                  gradient: "from-purple-500 to-violet-600",
                  bg: "bg-purple-50",
                },
              ].map((feature, i) => (
                <motion.div key={feature.title} variants={fadeInUp}>
                  <div className={`group relative h-full rounded-2xl ${feature.bg} p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden`}>
                    <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${feature.gradient} opacity-5 rounded-bl-[60px]`} />
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} text-white mb-5 shadow-lg`}>
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ HOW IT WORKS ══════════════════════ */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-emerald-50 rounded-full blur-[160px] opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-20">
              <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Process</span>
              <h2 className="text-4xl font-bold text-gray-900">How It Works</h2>
              <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
                From request to recycling — five simple steps.
              </p>
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-5">
              {[
                { step: 1, icon: ClipboardCheck, title: "Submit Request", desc: "Select waste types and schedule a convenient pickup time", bg: "bg-emerald-100 text-emerald-600" },
                { step: 2, icon: CheckCircle2, title: "Get Approved", desc: "Admin reviews your request and assigns a certified operator", bg: "bg-blue-100 text-blue-600" },
                { step: 3, icon: Truck, title: "We Collect", desc: "Operator arrives at your door, weighs and collects your waste", bg: "bg-violet-100 text-violet-600" },
                { step: 4, icon: CreditCard, title: "Pay Securely", desc: "Pay the final fee based on actual weight — secure Stripe checkout", bg: "bg-amber-100 text-amber-600" },
                { step: 5, icon: Recycle, title: "We Recycle", desc: "Waste is sorted, processed, and recycled at certified facilities", bg: "bg-green-100 text-green-600" },
              ].map((item, i) => (
                <motion.div key={item.step} variants={fadeInUp} className="text-center relative group">
                  {i < 4 && (
                    <div className="hidden lg:block absolute top-7 left-[55%] w-[90%] h-px bg-gradient-to-r from-gray-300 to-transparent" />
                  )}
                  <div className={`relative z-10 inline-flex items-center justify-center w-14 h-14 rounded-2xl ${item.bg} mb-5 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                    <item.icon className="h-6 w-6" />
                  </div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Step {item.step}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ IMPACT SECTION ══════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1920&q=80&fit=crop"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gray-900/85 backdrop-blur-sm" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3">Our Impact</span>
              <h2 className="text-4xl font-bold text-white">
                Making a Real Difference
              </h2>
              <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
                Every piece of waste properly recycled is a step towards a healthier planet.
              </p>
            </motion.div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-16">
              {[
                { icon: Recycle, value: "500+", label: "Tons Recycled", color: "emerald" },
                { icon: Truck, value: "10,000+", label: "Pickups Done", color: "blue" },
                { icon: Star, value: "98%", label: "Satisfaction Rate", color: "amber" },
                { icon: Globe, value: "50+", label: "Service Areas", color: "purple" },
              ].map((stat) => (
                <motion.div key={stat.label} variants={scaleIn}>
                  <div className="relative group rounded-2xl bg-white/5 backdrop-blur-md p-8 text-center border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                    <stat.icon className="h-8 w-8 mx-auto mb-4 text-emerald-400" />
                    <p className="text-4xl font-extrabold text-white mb-1">{stat.value}</p>
                    <p className="text-gray-400 text-sm">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div variants={fadeInUp} className="grid gap-6 lg:grid-cols-3">
              {[
                {
                  icon: TreePine,
                  title: "Reduce Landfill Waste",
                  desc: "By recycling properly, we reduce the volume of waste sent to landfills by up to 60%.",
                  img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=100&h=100&fit=crop",
                },
                {
                  icon: Droplets,
                  title: "Save Water Resources",
                  desc: "Recycling paper saves up to 7,000 gallons of water per ton compared to new production.",
                  img: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=100&h=100&fit=crop",
                },
                {
                  icon: Globe,
                  title: "Lower Carbon Emissions",
                  desc: "Recycling aluminum uses 95% less energy than producing new aluminum from raw materials.",
                  img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=100&h=100&fit=crop",
                },
              ].map((tip) => (
                <div key={tip.title} className="flex gap-4 items-start rounded-xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-colors duration-300">
                  <img src={tip.img} alt="" className="w-12 h-12 rounded-lg object-cover ring-1 ring-white/20 shrink-0" />
                  <div>
                    <h3 className="font-bold text-white mb-1">{tip.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ TESTIMONIALS ══════════════════════ */}
      <section className="py-24 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Testimonials</span>
              <h2 className="text-4xl font-bold text-gray-900">
                Loved by Thousands
              </h2>
              <p className="mt-4 text-lg text-gray-500">
                See what our customers have to say about WasteWise.
              </p>
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-3">
              {[
                {
                  name: "Sarah Ahmed",
                  role: "Homeowner, Dhaka",
                  quote: "WasteWise made recycling so easy! I just schedule a pickup and everything is taken care of. The recycling report is a great touch — I love seeing my impact.",
                  rating: 5,
                  img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face",
                },
                {
                  name: "Rahman Industries",
                  role: "Business Owner",
                  quote: "We generate a lot of industrial waste. WasteWise handles it efficiently with transparent pricing. Recommended for businesses that care about the environment.",
                  rating: 5,
                  img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
                },
                {
                  name: "Fatima Khan",
                  role: "Environmental Activist",
                  quote: "Finally a platform that takes recycling seriously! The tracking and reporting features help me monitor our community's environmental impact in real-time.",
                  rating: 5,
                  img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face",
                },
              ].map((t, i) => (
                <motion.div key={t.name} variants={fadeInUp}>
                  <Card className="h-full p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-gray-200/60 bg-white">
                    <div className="flex gap-1 mb-5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star
                          key={j}
                          className={`h-5 w-5 ${
                            j < t.rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-gray-600 leading-relaxed mb-8">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-4 mt-auto pt-6 border-t border-gray-100">
                      <img src={t.img} alt={t.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-100" />
                      <div>
                        <p className="font-bold text-gray-900">{t.name}</p>
                        <p className="text-sm text-gray-500">{t.role}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ CTA ══════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=1920&q=80&fit=crop"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 to-teal-800/85" />
        </div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="relative mx-auto max-w-3xl px-4 text-center"
        >
          <h2 className="text-4xl font-bold text-white sm:text-5xl">
            Ready to Make a Difference?
          </h2>
          <p className="mt-6 text-lg text-emerald-100/80 max-w-xl mx-auto leading-relaxed">
            Join thousands already contributing to a cleaner planet. Start your first waste collection request in under 2 minutes.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className={buttonVariants({
                size: "lg",
                className: "bg-white text-emerald-700 hover:bg-emerald-50 font-semibold text-base px-10 shadow-xl shadow-black/20 hover:-translate-y-0.5 transition-all duration-300",
              })}
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-lg h-11 px-10 text-base font-semibold border-2 border-white/40 text-white hover:bg-white/15 transition-all duration-200"
            >
              Learn More
            </Link>
          </div>
        </motion.div>
      </section>

      <Footer />
    </>
  );
}
