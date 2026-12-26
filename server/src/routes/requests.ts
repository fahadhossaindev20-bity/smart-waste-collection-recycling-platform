import { Router, Response } from "express";
import CollectionRequest from "../models/CollectionRequest";
import Category from "../models/Category";
import Area from "../models/Area";
import User from "../models/User";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";
import { generateRequestNumber } from "../utils/generateRequestNumber";
import { createNotification } from "../utils/createNotification";

const router = Router();

// Customer: Create request
router.post("/", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const { wasteItems, pickupAddress, areaId, preferredDate, preferredTimeSlot, additionalInstructions } = req.body;

    const area = await Area.findById(areaId);
    if (!area || !area.isActive) return res.status(400).json({ error: "Invalid or inactive service area" });

    let estimatedFee = 0;
    const processedItems = [];

    for (const item of wasteItems) {
      const category = await Category.findById(item.categoryId);
      if (!category || !category.isActive) return res.status(400).json({ error: `Invalid category: ${item.categoryId}` });

      const itemFee = item.estimatedWeight * category.pricePerKg;
      estimatedFee += itemFee;

      processedItems.push({
        category: category._id,
        categoryName: category.name,
        estimatedWeight: item.estimatedWeight,
        pricePerKg: category.pricePerKg,
        description: item.description,
        image: item.image,
      });
    }

    const request = await CollectionRequest.create({
      requestNumber: generateRequestNumber(),
      customer: req.userId,
      wasteItems: processedItems,
      pickupAddress,
      area: area._id,
      areaName: area.name,
      preferredDate,
      preferredTimeSlot,
      additionalInstructions,
      estimatedFee,
      status: "REQUESTED",
      paymentStatus: "UNPAID",
    });

    const admins = await User.find({ role: "admin" });
    for (const admin of admins) {
      await createNotification(admin._id.toString(), "New Collection Request", `New request ${request.requestNumber} submitted`, "NEW_REQUEST", request._id.toString());
    }

    res.status(201).json({ message: "Request submitted successfully", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Customer: Get my requests
router.get("/my", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const { status, search, sort = "-createdAt", page = "1", limit = "10" } = req.query;
    const query: any = { customer: req.userId };
    if (status) query.status = status;
    if (search) query.requestNumber = { $regex: search, $options: "i" };

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total = await CollectionRequest.countDocuments(query);
    const requests = await CollectionRequest.find(query)
      .populate("operator", "name email phone")
      .sort(sort as string)
      .skip(skip)
      .limit(parseInt(limit as string));

    res.json({ requests, total, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Customer: Get request details
router.get("/my/:id", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const request = await CollectionRequest.findOne({ _id: req.params.id, customer: req.userId })
      .populate("operator", "name email phone")
      .populate("area", "name city");
    if (!request) return res.status(404).json({ error: "Request not found" });
    res.json(request);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Customer: Cancel request
router.patch("/my/:id/cancel", authenticate, authorize("customer"), async (req: AuthRequest, res: Response) => {
  try {
    const request = await CollectionRequest.findOne({ _id: req.params.id, customer: req.userId });
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({ error: "Cannot cancel request at this stage" });
    }
    request.status = "CANCELLED";
    await request.save();
    res.json({ message: "Request cancelled", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get all requests
router.get("/admin/all", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { status, paymentStatus, search, customerName, sort = "-createdAt", page = "1", limit = "10" } = req.query;
    const query: any = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (search) query.requestNumber = { $regex: search, $options: "i" };

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    let pipeline: any[] = [{ $match: query }];
    if (customerName) {
      pipeline.push(
        { $lookup: { from: "users", localField: "customer", foreignField: "_id", as: "customerInfo" } },
        { $unwind: "$customerInfo" },
        { $match: { "customerInfo.name": { $regex: customerName, $options: "i" } } }
      );
    }

    const total = await CollectionRequest.countDocuments(query);
    const requests = await CollectionRequest.find(query)
      .populate("customer", "name email phone")
      .populate("operator", "name email phone")
      .sort(sort as string)
      .skip(skip)
      .limit(parseInt(limit as string));

    res.json({ requests, total, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get request details
router.get("/admin/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const request = await CollectionRequest.findById(req.params.id)
      .populate("customer", "name email phone image")
      .populate("operator", "name email phone image");
    if (!request) return res.status(404).json({ error: "Request not found" });
    res.json(request);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Approve and assign operator
router.patch("/admin/:id/approve", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { operatorId } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (request.status !== "REQUESTED") return res.status(400).json({ error: "Request cannot be approved at this stage" });

    const operator = await User.findOne({ _id: operatorId, role: "operator", isActive: true });
    if (!operator) return res.status(400).json({ error: "Invalid or inactive operator" });

    request.status = "APPROVED";
    request.operator = operator._id as any;
    await request.save();

    await createNotification(request.customer.toString(), "Request Approved", `Your request ${request.requestNumber} has been approved`, "REQUEST_APPROVED", request._id.toString());
    await createNotification(operatorId, "New Assignment", `You have been assigned request ${request.requestNumber}`, "OPERATOR_ASSIGNED", request._id.toString());

    res.json({ message: "Request approved and operator assigned", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Reject request
router.patch("/admin/:id/reject", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { rejectionReason } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (!["REQUESTED", "APPROVED"].includes(request.status)) return res.status(400).json({ error: "Cannot reject at this stage" });

    request.status = "REJECTED";
    request.rejectionReason = rejectionReason;
    await request.save();

    await createNotification(request.customer.toString(), "Request Rejected", `Your request ${request.requestNumber} has been rejected: ${rejectionReason}`, "REQUEST_REJECTED", request._id.toString());

    res.json({ message: "Request rejected", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Reassign operator
router.patch("/admin/:id/reassign", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { operatorId } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (!["APPROVED", "SCHEDULED"].includes(request.status)) return res.status(400).json({ error: "Cannot reassign at this stage" });

    const operator = await User.findOne({ _id: operatorId, role: "operator", isActive: true });
    if (!operator) return res.status(400).json({ error: "Invalid operator" });

    request.operator = operator._id as any;
    await request.save();

    await createNotification(operatorId, "New Assignment", `You have been assigned request ${request.requestNumber}`, "OPERATOR_ASSIGNED", request._id.toString());

    res.json({ message: "Operator reassigned", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator: Get assigned requests
router.get("/operator/assigned", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const { status, sort = "-createdAt", page = "1", limit = "10" } = req.query;
    const query: any = { operator: req.userId };
    if (status) query.status = status;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total = await CollectionRequest.countDocuments(query);
    const requests = await CollectionRequest.find(query)
      .populate("customer", "name email phone")
      .sort(sort as string)
      .skip(skip)
      .limit(parseInt(limit as string));

    res.json({ requests, total, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator: Get request details
router.get("/operator/:id", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.userId })
      .populate("customer", "name email phone image");
    if (!request) return res.status(404).json({ error: "Request not found or not assigned to you" });
    res.json(request);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator: Schedule pickup
router.patch("/operator/:id/schedule", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const { scheduledDate, scheduledTimeSlot } = req.body;
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.userId });
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (request.status !== "APPROVED") return res.status(400).json({ error: "Request must be approved first" });

    request.scheduledDate = scheduledDate;
    request.scheduledTimeSlot = scheduledTimeSlot;
    request.status = "SCHEDULED";
    await request.save();

    await createNotification(request.customer.toString(), "Pickup Scheduled", `Your pickup for ${request.requestNumber} is scheduled for ${new Date(scheduledDate).toLocaleDateString()}`, "PICKUP_SCHEDULED", request._id.toString());

    res.json({ message: "Pickup scheduled", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator: Record collection
router.patch("/operator/:id/collect", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const { actualWeights, collectionProofImage, collectionNotes } = req.body;
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.userId });
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (request.status !== "SCHEDULED") return res.status(400).json({ error: "Request must be scheduled first" });

    for (const aw of actualWeights) {
      const item = request.wasteItems.find((wi) => wi.category.toString() === aw.categoryId);
      if (item) item.actualWeight = aw.actualWeight;
    }

    request.collectionDate = new Date();
    request.collectionProofImage = collectionProofImage;
    request.collectionNotes = collectionNotes;
    request.status = "COLLECTED";

    // Calculate final fee
    let finalFee = 0;
    for (const item of request.wasteItems) {
      finalFee += (item.actualWeight || 0) * item.pricePerKg;
    }
    request.finalFee = finalFee;
    request.status = "AWAITING_PAYMENT";

    // Initialize recycling info
    request.recyclingInfo = request.wasteItems.map((item) => ({
      category: item.category,
      categoryName: item.categoryName,
      actualWeight: item.actualWeight || 0,
      recyclableWeight: 0,
      nonRecyclableWeight: 0,
      status: "PENDING" as const,
    }));

    await request.save();

    await createNotification(request.customer.toString(), "Waste Collected", `Your waste for request ${request.requestNumber} has been collected. Final fee: $${finalFee.toFixed(2)}`, "WASTE_COLLECTED", request._id.toString());

    res.json({ message: "Collection recorded, awaiting payment", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator: Record recycling
router.patch("/operator/:id/recycling", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const { recyclingData } = req.body;
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.userId });
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (request.status !== "PAID") return res.status(400).json({ error: "Payment must be completed first" });

    for (const data of recyclingData) {
      const info = request.recyclingInfo.find((ri) => ri.category.toString() === data.categoryId);
      if (info) {
        if (data.recyclableWeight + data.nonRecyclableWeight !== info.actualWeight) {
          return res.status(400).json({ error: `Recyclable + Non-recyclable must equal actual weight for ${info.categoryName}` });
        }
        info.recyclableWeight = data.recyclableWeight;
        info.nonRecyclableWeight = data.nonRecyclableWeight;
        info.recyclingCenter = data.recyclingCenter;
        info.processingNotes = data.processingNotes;
        info.status = "PROCESSED";
      }
    }

    await request.save();

    const allProcessed = request.recyclingInfo.every((ri) => ri.status === "PROCESSED");
    if (allProcessed) {
      res.json({ message: "All waste processed. You can now mark as completed.", request, canComplete: true });
    } else {
      res.json({ message: "Recycling data saved", request, canComplete: false });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Operator: Complete request
router.patch("/operator/:id/complete", authenticate, authorize("operator"), async (req: AuthRequest, res: Response) => {
  try {
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.userId });
    if (!request) return res.status(404).json({ error: "Request not found" });
    if (request.status !== "PAID") return res.status(400).json({ error: "Payment must be completed first" });

    const allProcessed = request.recyclingInfo.every((ri) => ri.status === "PROCESSED");
    if (!allProcessed) return res.status(400).json({ error: "All waste categories must be processed first" });

    request.status = "COMPLETED";
    await request.save();

    await createNotification(request.customer.toString(), "Collection Completed", `Your request ${request.requestNumber} has been fully processed and completed`, "RECYCLING_COMPLETED", request._id.toString());

    res.json({ message: "Request completed", request });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
