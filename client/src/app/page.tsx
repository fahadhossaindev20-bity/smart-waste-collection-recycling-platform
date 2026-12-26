"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import api from "@/lib/api";
import { Category } from "@/types";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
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

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-300 rounded-full blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid gap-12 lg:grid-cols-2 lg:items-center"
          >
            <motion.div variants={fadeInUp} className="space-y-8">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Smart Waste Collection for a{" "}
                <span className="text-emerald-200">Greener Future</span>
              </h1>
              <p className="max-w-xl text-lg text-emerald-100 sm:text-xl">
                Request waste collection, track pickups, and contribute to a
                cleaner environment. Our smart platform makes recycling easy,
                affordable, and transparent.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/login">
                  <Button
                    size="lg"
                    className="bg-white text-green-700 hover:bg-emerald-50 font-semibold text-base px-8"
                  >
                    Request Waste Pickup
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/services">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/40 text-white hover:bg-white/10 font-semibold text-base px-8"
                  >
                    Explore Services
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="hidden lg:flex items-center justify-center"
            >
              <div className="relative w-full max-w-md">
                <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/20 rounded-2xl p-4 text-center">
                      <Recycle className="h-10 w-10 mx-auto mb-2 text-emerald-200" />
                      <p className="text-2xl font-bold">500+</p>
                      <p className="text-sm text-emerald-200">Tons Recycled</p>
                    </div>
                    <div className="bg-white/20 rounded-2xl p-4 text-center">
                      <Truck className="h-10 w-10 mx-auto mb-2 text-emerald-200" />
                      <p className="text-2xl font-bold">10K+</p>
                      <p className="text-sm text-emerald-200">Pickups Done</p>
                    </div>
                    <div className="bg-white/20 rounded-2xl p-4 text-center">
                      <Users className="h-10 w-10 mx-auto mb-2 text-emerald-200" />
                      <p className="text-2xl font-bold">5K+</p>
                      <p className="text-sm text-emerald-200">Happy Users</p>
                    </div>
                    <div className="bg-white/20 rounded-2xl p-4 text-center">
                      <Globe className="h-10 w-10 mx-auto mb-2 text-emerald-200" />
                      <p className="text-2xl font-bold">50+</p>
                      <p className="text-sm text-emerald-200">Service Areas</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Dynamic Waste Categories */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="text-center mb-12"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-3xl font-bold text-gray-900 sm:text-4xl"
            >
              Waste Categories We Handle
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto"
            >
              We collect and recycle various types of waste. Choose the right
              category for your waste to get started.
            </motion.p>
          </motion.div>

          {loadingCategories ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <Skeleton className="h-48 w-full rounded-t-lg" />
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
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
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow group h-full">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg text-gray-900">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {cat.description}
                      </p>
                      <Link
                        href="/waste-categories"
                        className="inline-flex items-center text-sm font-medium text-green-600 hover:text-green-700 mt-3"
                      >
                        Learn More <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-center text-gray-500">
              No categories available at the moment.
            </p>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                Why Choose WasteWise?
              </h2>
              <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                We make waste management simple, transparent, and
                environmentally responsible.
              </p>
            </motion.div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Leaf,
                  title: "Eco-Friendly Collection",
                  desc: "Our processes are designed to minimize environmental impact and maximize recycling efficiency.",
                  color: "text-green-600 bg-green-100",
                },
                {
                  icon: Calendar,
                  title: "Smart Scheduling",
                  desc: "Pick a date and time that works for you. Our operators will be there right on schedule.",
                  color: "text-blue-600 bg-blue-100",
                },
                {
                  icon: DollarSign,
                  title: "Transparent Pricing",
                  desc: "No hidden fees. Pay based on actual weight collected with clear per-kg pricing.",
                  color: "text-amber-600 bg-amber-100",
                },
                {
                  icon: BarChart3,
                  title: "Recycling Reports",
                  desc: "Track your environmental impact with detailed recycling reports for every collection.",
                  color: "text-purple-600 bg-purple-100",
                },
              ].map((feature) => (
                <motion.div key={feature.title} variants={fadeInUp}>
                  <Card className="h-full text-center p-6 hover:shadow-lg transition-shadow border-0 bg-gray-50">
                    <div
                      className={`inline-flex items-center justify-center w-14 h-14 rounded-xl ${feature.color} mb-4`}
                    >
                      <feature.icon className="h-7 w-7" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600">{feature.desc}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gradient-to-b from-gray-50 to-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                How It Works
              </h2>
              <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                From request to recycling in 5 simple steps.
              </p>
            </motion.div>

            <div className="relative">
              <div className="hidden lg:block absolute top-16 left-[10%] right-[10%] h-0.5 bg-green-200" />
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  {
                    step: 1,
                    icon: ClipboardCheck,
                    title: "Submit Request",
                    desc: "Select waste categories and schedule a pickup",
                  },
                  {
                    step: 2,
                    icon: ClipboardCheck,
                    title: "Admin Approves",
                    desc: "Your request is reviewed and an operator assigned",
                  },
                  {
                    step: 3,
                    icon: Truck,
                    title: "Operator Collects",
                    desc: "Waste is collected and weighed at your doorstep",
                  },
                  {
                    step: 4,
                    icon: CreditCard,
                    title: "Pay Securely",
                    desc: "Pay the final fee based on actual weight collected",
                  },
                  {
                    step: 5,
                    icon: Recycle,
                    title: "Waste Recycled",
                    desc: "Waste is sorted and processed at recycling centers",
                  },
                ].map((item) => (
                  <motion.div
                    key={item.step}
                    variants={fadeInUp}
                    className="text-center relative"
                  >
                    <div className="relative z-10 inline-flex items-center justify-center w-14 h-14 rounded-full bg-green-600 text-white font-bold text-lg mb-4 shadow-md">
                      {item.step}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Recycling Awareness */}
      <section className="bg-green-700 text-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl font-bold sm:text-4xl">
                Our Environmental Impact
              </h2>
              <p className="mt-4 text-lg text-green-200 max-w-2xl mx-auto">
                Every piece of waste properly recycled is a step towards a
                healthier planet. Together, we are making a real difference.
              </p>
            </motion.div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-12">
              {[
                {
                  icon: Recycle,
                  value: "500+",
                  label: "Tons Recycled",
                },
                {
                  icon: Truck,
                  value: "10,000+",
                  label: "Pickups Completed",
                },
                {
                  icon: Star,
                  value: "98%",
                  label: "Customer Satisfaction",
                },
                {
                  icon: Globe,
                  value: "50+",
                  label: "Service Areas",
                },
              ].map((stat) => (
                <motion.div key={stat.label} variants={fadeInUp}>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
                    <stat.icon className="h-8 w-8 mx-auto mb-3 text-green-300" />
                    <p className="text-3xl font-extrabold">{stat.value}</p>
                    <p className="text-green-200 mt-1">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              variants={fadeInUp}
              className="grid gap-8 lg:grid-cols-3"
            >
              {[
                {
                  icon: TreePine,
                  title: "Reduce Landfill Waste",
                  desc: "By recycling properly, we reduce the volume of waste sent to landfills by up to 60%.",
                },
                {
                  icon: Droplets,
                  title: "Save Water Resources",
                  desc: "Recycling paper saves up to 7,000 gallons of water per ton compared to new production.",
                },
                {
                  icon: Globe,
                  title: "Lower Carbon Emissions",
                  desc: "Recycling aluminum uses 95% less energy than producing new aluminum from raw materials.",
                },
              ].map((tip) => (
                <div
                  key={tip.title}
                  className="flex gap-4 items-start bg-white/5 rounded-xl p-5"
                >
                  <tip.icon className="h-8 w-8 text-green-300 shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{tip.title}</h3>
                    <p className="text-green-200 text-sm">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                What Our Customers Say
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Trusted by thousands of households and businesses.
              </p>
            </motion.div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  name: "Sarah Ahmed",
                  role: "Homeowner",
                  quote:
                    "WasteWise made recycling so easy! I just schedule a pickup and everything is taken care of. The recycling report is a great touch.",
                  rating: 5,
                },
                {
                  name: "Rahman Industries",
                  role: "Business Owner",
                  quote:
                    "We generate a lot of industrial waste. WasteWise handles it efficiently with transparent pricing. Highly recommended for businesses.",
                  rating: 5,
                },
                {
                  name: "Fatima Khan",
                  role: "Environmental Activist",
                  quote:
                    "Finally a platform that takes recycling seriously! The tracking and reporting features help me monitor our community's impact.",
                  rating: 4,
                },
              ].map((testimonial) => (
                <motion.div key={testimonial.name} variants={fadeInUp}>
                  <Card className="h-full p-6 hover:shadow-lg transition-shadow">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-5 w-5 ${
                            i < testimonial.rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-gray-600 mb-6 italic">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-3 mt-auto">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                        {testimonial.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {testimonial.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-emerald-600 to-green-700 py-16">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mx-auto max-w-4xl px-4 text-center"
        >
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to Make a Difference?
          </h2>
          <p className="mt-4 text-lg text-green-100 max-w-2xl mx-auto">
            Join thousands of users who are already contributing to a cleaner,
            greener planet. Start your first waste collection request today.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-white text-green-700 hover:bg-green-50 font-semibold text-base px-8"
              >
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/about">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 font-semibold text-base px-8"
              >
                Learn More About Us
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <Footer />
    </>
  );
}
