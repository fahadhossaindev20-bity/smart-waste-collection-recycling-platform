import { Suspense } from "react";
import OperatorLayoutClient from "./layout-client";

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center"><div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full" /></div>}>
      <OperatorLayoutClient>{children}</OperatorLayoutClient>
    </Suspense>
  );
}
