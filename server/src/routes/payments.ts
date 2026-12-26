import { Router, Response, Request } from "express";
import Stripe from "stripe";
import Payment from "../models/Payment";
import CollectionRequest from "../models/CollectionRequest";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";
import { createNotification } from "../utils/createNotification";
import crypto from "crypto";

const router = Router();

const getStripe = () => new Stripe(process.env.STRIPE_SECRET_KEY as string);

// Create payment session
router.post("/create-session", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const { requestId } = req.body;
    const stripe = getStripe();

    const collectionRequest = await CollectionRequest.findOne({ _id: requestId, customer: req.userId });
    if (!collectionRequest) return res.status(404).json({ error: "Request not found" });
    if (collectionRequest.status !== "AWAITING_PAYMENT") return res.status(400).json({ error: "Request is not awaiting payment" });
    if (collectionRequest.paymentStatus === "PAID") return res.status(400).json({ error: "Payment already completed" });

    const existingPayment = await Payment.findOne({ collectionRequest: requestId, status: "PAID" });
    if (existingPayment) return res.status(400).json({ error: "Payment already exists for this request" });

    const amount = Math.round((collectionRequest.finalFee || collectionRequest.estimatedFee) * 100);
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Waste Collection - ${collectionRequest.requestNumber}`,
              description: `Collection fee for request ${collectionRequest.requestNumber}`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/dashboard/payments/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/dashboard/payments/cancel?request_id=${requestId}`,
      metadata: {
        requestId: requestId,
        transactionId,
        customerId: req.userId!,
      },
    });

    await Payment.create({
      collectionRequest: requestId,
      requestNumber: collectionRequest.requestNumber,
      customer: req.userId,
      amount: collectionRequest.finalFee || collectionRequest.estimatedFee,
      transactionId,
      stripeSessionId: session.id,
      status: "PENDING",
    });

    collectionRequest.paymentStatus = "PENDING";
    await collectionRequest.save();

    res.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Verify payment
router.post("/verify", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.body;
    const stripe = getStripe();

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session) return res.status(404).json({ error: "Payment session not found" });

    const payment = await Payment.findOne({ stripeSessionId: sessionId });
    if (!payment) return res.status(404).json({ error: "Payment record not found" });

    if (payment.status === "PAID") return res.json({ message: "Payment already verified", payment });

    if (session.payment_status === "paid") {
      payment.status = "PAID";
      payment.paidAt = new Date();
      payment.stripePaymentIntentId = session.payment_intent as string;
      await payment.save();

      const collectionRequest = await CollectionRequest.findById(payment.collectionRequest);
      if (collectionRequest) {
        collectionRequest.status = "PAID";
        collectionRequest.paymentStatus = "PAID";
        await collectionRequest.save();

        await createNotification(collectionRequest.customer.toString(), "Payment Successful", `Payment for request ${collectionRequest.requestNumber} has been completed`, "PAYMENT_COMPLETED", collectionRequest._id.toString());

        if (collectionRequest.operator) {
          await createNotification(collectionRequest.operator.toString(), "Payment Received", `Payment for request ${collectionRequest.requestNumber} has been received. You can now process recycling.`, "PAYMENT_COMPLETED", collectionRequest._id.toString());
        }
      }

      res.json({ message: "Payment verified successfully", payment });
    } else {
      payment.status = "FAILED";
      await payment.save();

      const collectionRequest = await CollectionRequest.findById(payment.collectionRequest);
      if (collectionRequest) {
        collectionRequest.paymentStatus = "FAILED";
        await collectionRequest.save();
      }

      res.status(400).json({ error: "Payment not completed", status: session.payment_status });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Customer: Get payment history
router.get("/my", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const { page = "1", limit = "10" } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total = await Payment.countDocuments({ customer: req.userId });
    const payments = await Payment.find({ customer: req.userId })
      .populate("collectionRequest", "requestNumber status")
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit as string));

    res.json({ payments, total, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get all payments
router.get("/admin/all", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { page = "1", limit = "10" } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total = await Payment.countDocuments();
    const payments = await Payment.find()
      .populate("customer", "name email")
      .populate("collectionRequest", "requestNumber status")
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit as string));

    res.json({ payments, total, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
