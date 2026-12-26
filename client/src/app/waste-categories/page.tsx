"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import api from "@/lib/api";
import { Category } from "@/types";
import { Recycle, Truck, DollarSign, Info, ArrowRight } from "lucide-react";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Category | null>(null);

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
            <img src="https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=1920&q=80&fit=crop" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gray-900/75" />
          </div>
          <div className="relative max-w-5xl mx-auto px-4 text-center">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.span variants={fadeInUp} className="inline-block text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-4">Browse Categories</motion.span>
              <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl font-bold text-white mb-6">Waste Categories</motion.h1>
              <motion.p variants={fadeInUp} className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Browse our accepted waste types and find the right category for your collection request.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="py-24 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden border-0 shadow-md">
                    <Skeleton className="h-48 w-full" />
                    <CardContent className="p-5 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-9 w-32" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : categories.length > 0 ? (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={stagger}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {categories.map((cat) => (
                  <motion.div key={cat._id} variants={fadeInUp}>
                    <Card
                      className="group h-full border-0 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer"
                      onClick={() => setSelected(cat)}
                    >
                      <div className="h-48 overflow-hidden">
                        {cat.image ? (
                          <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full bg-emerald-50 flex items-center justify-center">
                            <Recycle className="h-20 w-20 text-emerald-200" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{cat.name}</h3>
                          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-semibold">
                            <DollarSign className="h-3 w-3 mr-0.5" />
                            {cat.pricePerKg.toFixed(2)}/kg
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{cat.description}</p>
                        {cat.examples && cat.examples.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {cat.examples.slice(0, 3).map((ex, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">{ex}</Badge>
                            ))}
                            {cat.examples.length > 3 && (
                              <Badge variant="secondary" className="text-xs">+{cat.examples.length - 3} more</Badge>
                            )}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="border-gray-200 text-gray-600 hover:bg-gray-50" onClick={(e) => { e.stopPropagation(); setSelected(cat); }}>
                            <Info className="h-4 w-4 mr-1" /> Details
                          </Button>
                          <Link href="/register" onClick={(e) => e.stopPropagation()}>
                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
                              <Truck className="h-4 w-4 mr-1" /> Request Pickup
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Recycle className="h-10 w-10 text-gray-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Categories Available</h3>
                <p className="text-gray-500 mb-6">Categories will appear here once the backend is connected.</p>
                <Link
                  href="/register"
                  className={buttonVariants({ className: "bg-emerald-600 hover:bg-emerald-700 text-white" })}
                >
                  Get Started <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />

      {/* Category Detail Modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">{selected?.name}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              {selected.image && (
                <div className="h-48 rounded-xl overflow-hidden">
                  <img src={selected.image} alt={selected.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Description</h4>
                <p className="text-sm text-gray-600">{selected.description}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Collection Price</h4>
                <p className="text-2xl font-bold text-emerald-600">${selected.pricePerKg.toFixed(2)} <span className="text-sm font-normal text-gray-500">per kilogram</span></p>
              </div>
              {selected.examples && selected.examples.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Accepted Items</h4>
                  <div className="flex flex-wrap gap-2">
                    {selected.examples.map((ex, idx) => (
                      <Badge key={idx} variant="secondary">{ex}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <Link href="/register">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 mt-2">
                  <Truck className="h-4 w-4 mr-2" /> Request Pickup for {selected.name}
                </Button>
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
