export interface User {
  id: string;
  name: string;
  email: string;
  role: "customer" | "operator" | "admin";
  phone?: string;
  image?: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  examples: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Area {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface WasteItem {
  category: string;
  categoryName: string;
  estimatedWeight: number;
  actualWeight?: number;
  pricePerKg: number;
  description?: string;
  image?: string;
}

export interface RecyclingInfo {
  category: string;
  categoryName: string;
  actualWeight: number;
  recyclableWeight: number;
  nonRecyclableWeight: number;
  recyclingCenter?: string;
  processingNotes?: string;
  status: "PENDING" | "PROCESSED";
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customer: User | string;
  operator?: User | string;
  wasteItems: WasteItem[];
  pickupAddress: string;
  area: Area | string;
  areaName: string;
  preferredDate: string;
  preferredTimeSlot: string;
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  collectionDate?: string;
  collectionProofImage?: string;
  collectionNotes?: string;
  additionalInstructions?: string;
  estimatedFee: number;
  finalFee?: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  recyclingInfo: RecyclingInfo[];
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus =
  | "REQUESTED" | "APPROVED" | "REJECTED" | "SCHEDULED"
  | "COLLECTED" | "AWAITING_PAYMENT" | "PAID" | "COMPLETED" | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export interface Payment {
  _id: string;
  collectionRequest: CollectionRequest | string;
  requestNumber: string;
  customer: User | string;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  user: string;
  title: string;
  message: string;
  type: string;
  relatedRequest?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollected: number;
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  pages: number;
  [key: string]: T[] | number;
}
