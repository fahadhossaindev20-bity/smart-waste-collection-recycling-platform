import Link from "next/link";
import { ShieldX } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center px-4">
        <ShieldX className="h-20 w-20 text-orange-500 mx-auto mb-4" />
        <h1 className="text-4xl font-bold text-gray-800">Access Denied</h1>
        <h2 className="text-lg text-muted-foreground mt-2 mb-6">
          You don&apos;t have permission to access this page.
        </h2>
        <div className="flex gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            Back to Home
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
