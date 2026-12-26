"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentCancel() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("request_id");

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <XCircle className="h-20 w-20 text-orange-500" />
      <h2 className="text-2xl font-bold text-gray-900">Payment Cancelled</h2>
      <p className="text-gray-600">Your payment was not completed. You can try again anytime.</p>

      <div className="flex gap-3">
        {requestId ? (
          <Link href={`/dashboard/requests/${requestId}`}>
            <Button className="bg-emerald-600 hover:bg-emerald-700">Try Again</Button>
          </Link>
        ) : (
          <Link href="/dashboard/requests">
            <Button className="bg-emerald-600 hover:bg-emerald-700">Back to Requests</Button>
          </Link>
        )}
        <Link href="/dashboard"><Button variant="outline">Go to Dashboard</Button></Link>
      </div>
    </div>
  );
}
