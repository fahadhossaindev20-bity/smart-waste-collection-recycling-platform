"use client";

import { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";
import AIChatbot from "@/components/AIChatbot";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <AIChatbot />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "8px",
            fontSize: "14px",
          },
          success: {
            style: { background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" },
          },
          error: {
            style: { background: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca" },
          },
        }}
      />
    </AuthProvider>
  );
}
