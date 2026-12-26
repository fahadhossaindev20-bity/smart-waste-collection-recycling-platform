import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User";
import CollectionRequest from "../models/CollectionRequest";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";

const router = Router();

// Admin: Get all operators
router.get("/", authenticate, authorize("admin"), async (_req: AuthRequest, res: Response) => {
  try {
    const operators = await User.find({ role: "operator" }).sort("-createdAt");
    res.json(operators);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get active operators
router.get("/active", authenticate, authorize("admin"), async (_req: AuthRequest, res: Response) => {
  try {
    const operators = await User.find({ role: "operator", isActive: true }).sort("name");
    res.json(operators);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get operator details with stats
router.get("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const operator = await User.findOne({ _id: req.params.id, role: "operator" });
    if (!operator) return res.status(404).json({ error: "Operator not found" });

    const stats = await CollectionRequest.aggregate([
      { $match: { operator: operator._id } },
      {
        $group: {
          _id: null,
          totalAssigned: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } },
          totalCollectedWeight: { $sum: { $reduce: { input: "$wasteItems", initialValue: 0, in: { $add: ["$$value", { $ifNull: ["$$this.actualWeight", 0] }] } } } },
          totalRevenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "PAID"] }, "$finalFee", 0] } },
        },
      },
    ]);

    const requests = await CollectionRequest.find({ operator: operator._id })
      .populate("customer", "name email")
      .sort("-createdAt")
      .limit(10);

    res.json({ operator, stats: stats[0] || {}, recentRequests: requests });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Create operator
router.post("/", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) return res.status(400).json({ error: "Name, email, and password are required" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const operator = await User.create({
      name,
      email,
      phone,
      role: "operator",
      password: hashedPassword,
    });

    res.status(201).json({ message: "Operator created", operator: { id: operator._id, name: operator.name, email: operator.email, role: operator.role, phone: operator.phone } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Update operator
router.put("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, isActive } = req.body;
    const operator = await User.findOneAndUpdate(
      { _id: req.params.id, role: "operator" },
      { name, phone, isActive },
      { new: true }
    );
    if (!operator) return res.status(404).json({ error: "Operator not found" });
    res.json({ message: "Operator updated", operator });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Delete operator
router.delete("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const hasRequests = await CollectionRequest.findOne({ operator: req.params.id });
    if (hasRequests) {
      await User.findByIdAndUpdate(req.params.id, { isActive: false });
      return res.json({ message: "Operator deactivated (has existing records)" });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Operator deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
