import { Router, Response } from "express";
import CollectionRequest from "../models/CollectionRequest";
import Payment from "../models/Payment";
import User from "../models/User";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";

const router = Router();

// Customer dashboard stats
router.get("/customer", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const stats = await CollectionRequest.aggregate([
      { $match: { customer: req.user._id } },
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          pendingRequests: { $sum: { $cond: [{ $eq: ["$status", "REQUESTED"] }, 1, 0] } },
          scheduledPickups: { $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] } },
          completedCollections: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } },
          totalWasteCollected: {
            $sum: { $reduce: { input: "$wasteItems", initialValue: 0, in: { $add: ["$$value", { $ifNull: ["$$this.actualWeight", 0] }] } } },
          },
        },
      },
    ]);

    const totalPaid = await Payment.aggregate([
      { $match: { customer: req.user._id, status: "PAID" } },
      { $group: { _id: null, totalAmount: { $sum: "$amount" } } },
    ]);

    const recentRequests = await CollectionRequest.find({ customer: req.userId })
      .sort("-createdAt")
      .limit(5)
      .select("requestNumber status paymentStatus estimatedFee finalFee createdAt");

    const statusCounts = await CollectionRequest.aggregate([
      { $match: { customer: req.user._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    res.json({
      stats: stats[0] || { totalRequests: 0, pendingRequests: 0, scheduledPickups: 0, completedCollections: 0, totalWasteCollected: 0 },
      totalAmountPaid: totalPaid[0]?.totalAmount || 0,
      recentRequests,
      statusCounts,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator dashboard stats
router.get("/operator", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const stats = await CollectionRequest.aggregate([
      { $match: { operator: req.user._id } },
      {
        $group: {
          _id: null,
          totalAssigned: { $sum: 1 },
          newAssigned: { $sum: { $cond: [{ $eq: ["$status", "APPROVED"] }, 1, 0] } },
          scheduledPickups: { $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] } },
          collected: { $sum: { $cond: [{ $in: ["$status", ["COLLECTED", "AWAITING_PAYMENT"]] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } },
          totalCollectedWeight: {
            $sum: { $reduce: { input: "$wasteItems", initialValue: 0, in: { $add: ["$$value", { $ifNull: ["$$this.actualWeight", 0] }] } } },
          },
        },
      },
    ]);

    const categoryDistribution = await CollectionRequest.aggregate([
      { $match: { operator: req.user._id } },
      { $unwind: "$wasteItems" },
      { $group: { _id: "$wasteItems.categoryName", totalWeight: { $sum: { $ifNull: ["$wasteItems.actualWeight", "$wasteItems.estimatedWeight"] } }, count: { $sum: 1 } } },
      { $sort: { totalWeight: -1 } },
    ]);

    const monthlyStats = await CollectionRequest.aggregate([
      { $match: { operator: req.user._id, status: { $in: ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"] } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$collectionDate" } }, count: { $sum: 1 }, totalWeight: { $sum: { $reduce: { input: "$wasteItems", initialValue: 0, in: { $add: ["$$value", { $ifNull: ["$$this.actualWeight", 0] }] } } } } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);

    res.json({ stats: stats[0] || {}, categoryDistribution, monthlyStats });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin dashboard stats
router.get("/admin", authenticate, authorize("admin"), async (_req: AuthRequest, res: Response) => {
  try {
    const totalCustomers = await User.countDocuments({ role: "customer" });
    const totalOperators = await User.countDocuments({ role: "operator" });

    const requestStats = await CollectionRequest.aggregate([
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ["$status", "REQUESTED"] }, 1, 0] } },
          scheduled: { $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } },
          totalWasteCollected: {
            $sum: { $reduce: { input: "$wasteItems", initialValue: 0, in: { $add: ["$$value", { $ifNull: ["$$this.actualWeight", 0] }] } } },
          },
          totalRecycledWaste: {
            $sum: { $reduce: { input: "$recyclingInfo", initialValue: 0, in: { $add: ["$$value", { $ifNull: ["$$this.recyclableWeight", 0] }] } } },
          },
        },
      },
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { status: "PAID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const monthlyRequests = await CollectionRequest.aggregate([
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);

    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: "PAID" } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } }, total: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);

    const categoryDistribution = await CollectionRequest.aggregate([
      { $unwind: "$wasteItems" },
      { $group: { _id: "$wasteItems.categoryName", totalWeight: { $sum: { $ifNull: ["$wasteItems.actualWeight", "$wasteItems.estimatedWeight"] } }, count: { $sum: 1 } } },
      { $sort: { totalWeight: -1 } },
    ]);

    const statusDistribution = await CollectionRequest.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const recyclingStats = await CollectionRequest.aggregate([
      { $unwind: "$recyclingInfo" },
      { $match: { "recyclingInfo.status": "PROCESSED" } },
      {
        $group: {
          _id: null,
          totalRecyclable: { $sum: "$recyclingInfo.recyclableWeight" },
          totalNonRecyclable: { $sum: "$recyclingInfo.nonRecyclableWeight" },
        },
      },
    ]);

    res.json({
      totalCustomers,
      totalOperators,
      stats: requestStats[0] || {},
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRequests,
      monthlyRevenue,
      categoryDistribution,
      statusDistribution,
      recyclingStats: recyclingStats[0] || { totalRecyclable: 0, totalNonRecyclable: 0 },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
