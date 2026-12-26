"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center px-4">
        <h1 className="text-8xl font-bold text-red-500">500</h1>
        <h2 className="text-2xl font-semibold mt-4 mb-2">Something Went Wrong</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          An unexpected error occurred. Please try again later.
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
