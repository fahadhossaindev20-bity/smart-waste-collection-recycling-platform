"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Recycle, Truck, DollarSign, Info, X } from "lucide-react";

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
        <section className="bg-gradient-to-br from-emerald-600 to-green-700 text-white py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Waste Categories</h1>
            <p className="text-lg text-emerald-100 max-w-3xl mx-auto">
              Browse our accepted waste types and find the right category for your collection request.
            </p>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="border-0 shadow-md">
                    <CardContent className="p-0">
                      <Skeleton className="h-48 w-full" />
                      <div className="p-5 space-y-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-9 w-32" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : categories.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {categories.map((cat) => (
                  <Card
                    key={cat._id}
                    className="border-0 shadow-md hover:shadow-xl transition-all overflow-hidden cursor-pointer group"
                    onClick={() => setSelected(cat)}
                  >
                    <div className="h-48 bg-emerald-50 flex items-center justify-center overflow-hidden">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <Recycle className="h-20 w-20 text-emerald-200" />
                      )}
                    </div>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{cat.name}</h3>
                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
                          <DollarSign className="h-3 w-3 mr-0.5" />
                          {cat.pricePerKg.toFixed(2)}/kg
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{cat.description}</p>
                      {cat.examples && cat.examples.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-4">
                          {cat.examples.slice(0, 3).map((ex, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {ex}
                            </Badge>
                          ))}
                          {cat.examples.length > 3 && (
                            <Badge variant="secondary" className="text-xs">+{cat.examples.length - 3} more</Badge>
                          )}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50" onClick={(e) => { e.stopPropagation(); setSelected(cat); }}>
                          <Info className="h-4 w-4 mr-1" /> Details
                        </Button>
                        <Link href="/login" onClick={(e) => e.stopPropagation()}>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                            <Truck className="h-4 w-4 mr-1" /> Request Pickup
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Recycle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">No Categories Available</h3>
                <p className="text-gray-500">Please check back later for available waste categories.</p>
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
                <div className="h-48 rounded-lg overflow-hidden bg-emerald-50">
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
              <Link href="/login">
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
