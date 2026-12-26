"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { Category } from "@/types";
import {
  Home, Building2, Recycle, Cpu, AlertTriangle, Package,
  ArrowRight, Truck,
} from "lucide-react";

const services = [
  { icon: Home, title: "Residential Collection", desc: "Scheduled doorstep waste collection for households. We sort and recycle responsibly so you don't have to worry." },
  { icon: Building2, title: "Commercial Collection", desc: "Tailored waste management solutions for offices, restaurants, and retail businesses of all sizes." },
  { icon: Recycle, title: "Recycling Services", desc: "Advanced sorting and recycling for plastic, paper, glass, and metal. Maximizing material recovery rates." },
  { icon: Cpu, title: "E-Waste Handling", desc: "Safe collection and processing of electronic waste — computers, phones, batteries, and appliances." },
  { icon: AlertTriangle, title: "Hazardous Waste", desc: "Specialized handling for chemicals, paints, solvents, and other hazardous materials with full compliance." },
  { icon: Package, title: "Bulk Collection", desc: "Large-scale waste removal for renovations, cleanouts, and construction sites. Flexible scheduling available." },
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
        <section className="bg-gradient-to-br from-emerald-600 to-green-700 text-white py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Services</h1>
            <p className="text-lg text-emerald-100 max-w-3xl mx-auto">
              Comprehensive waste collection and recycling services designed to keep your environment clean and green.
            </p>
          </div>
        </section>

        {/* Service Cards */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">What We Offer</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((s) => (
                <Card key={s.title} className="border-0 shadow-md hover:shadow-xl transition-all group">
                  <CardContent className="p-6">
                    <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-emerald-200 transition-colors">
                      <s.icon className="h-7 w-7 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-gray-600 mb-4 leading-relaxed">{s.desc}</p>
                    <Link href="/login">
                      <Button size="sm" variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                        <Truck className="h-4 w-4 mr-1" /> Request Pickup
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic Categories */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Available Waste Categories</h2>
            <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
              We accept a wide range of waste types. Choose the categories that match your needs.
            </p>
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="border-0 shadow-md">
                    <CardContent className="p-6 space-y-3">
                      <Skeleton className="h-40 w-full rounded-lg" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : categories.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat) => (
                  <Card key={cat._id} className="border-0 shadow-md hover:shadow-lg transition-shadow overflow-hidden">
                    <div className="h-40 bg-emerald-100 flex items-center justify-center">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                      ) : (
                        <Recycle className="h-16 w-16 text-emerald-300" />
                      )}
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-gray-900 mb-1">{cat.name}</h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">{cat.description}</p>
                      <p className="text-emerald-600 font-medium text-sm mb-3">${cat.pricePerKg.toFixed(2)} / kg</p>
                      <Link href="/waste-categories">
                        <Button size="sm" variant="link" className="text-emerald-600 p-0">
                          Learn More <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500">No categories available at the moment.</p>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 bg-emerald-600 text-white text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-emerald-100 mb-8">
              Request a waste pickup today and join thousands of satisfied customers making a difference.
            </p>
            <Link href="/login">
              <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50">
                Request Waste Pickup <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
