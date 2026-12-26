"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Loader2 } from "lucide-react";

export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [payment, setPayment] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setVerifying(false);
      setError("No payment session found.");
      return;
    }
    const verify = async () => {
      try {
        const res = await api.post("/payments/verify", { sessionId });
        setPayment(res.data.payment);
        setVerified(true);
      } catch (err: any) {
        setError(err.response?.data?.error || "Payment verification failed.");
      } finally {
        setVerifying(false);
      }
    };
    verify();
  }, [sessionId]);

  if (verifying) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-600" />
        <p className="text-lg text-gray-600">Verifying your payment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-red-500 text-6xl">!</div>
        <h2 className="text-xl font-bold text-gray-900">Payment Verification Issue</h2>
        <p className="text-gray-600">{error}</p>
        <Link href="/dashboard/requests"><Button className="bg-emerald-600 hover:bg-emerald-700">Back to Requests</Button></Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <div className="animate-bounce">
        <CheckCircle className="h-20 w-20 text-emerald-500" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900">Payment Successful!</h2>
      <p className="text-gray-600">Your payment has been verified and processed.</p>

      {payment && (
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 space-y-3">
            <div className="flex justify-between"><span className="text-gray-500">Request</span><span className="font-mono">{payment.requestNumber}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Transaction ID</span><span className="font-mono text-xs">{payment.transactionId}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-bold text-emerald-600">{formatCurrency(payment.amount)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Status</span><span className="text-emerald-600 font-medium">PAID</span></div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Link href="/dashboard/requests"><Button className="bg-emerald-600 hover:bg-emerald-700">View My Requests</Button></Link>
        <Link href="/dashboard/payments"><Button variant="outline">Payment History</Button></Link>
      </div>
    </div>
  );
}
