export interface User {
  _id: string
  username: string
  email: string
  mobile: string
  role: "receptionist" | "designer" | "operator" | "store_manager" | "admin"
}

export interface Enquiry {
  id: string
  customer: string
  phone: string
  email?: string
  type: string
  description: string
  size?: string
  quantity: number
  urgency: "low" | "medium" | "high" | "urgent"
  deliveryDate?: string
  notes?: string
  status: "pending" | "in_progress" | "completed" | "cancelled"
  createdAt: string
  updatedAt: string
}

export interface DesignJob {
  id: string
  enquiryId: string
  designerId?: string
  status: "pending" | "in_progress" | "shared_approval" | "approved" | "ready_printing"
  designFiles: string[]
  comments: Comment[]
  createdAt: string
  updatedAt: string
}

export interface PrintJob {
  id: string
  enquiryId: string
  designJobId: string
  operatorId?: string
  status: "new" | "printing" | "completed" | "rejected"
  progress: number
  quantity: number
  printSamples: string[]
  createdAt: string
  updatedAt: string
}

export interface InventoryItem {
  id: string
  name: string
  type: "paper" | "ink" | "template" | "finishing" | "other"
  stock: number
  unit: string
  minStock: number
  cost: number
  supplier?: string
  lastUpdated: string
}

export interface Notification {
  id: string
  type: "enquiry" | "design" | "print" | "inventory" | "approval" | "system"
  title: string
  message: string
  priority: "low" | "medium" | "high"
  read: boolean
  userId?: string
  createdAt: string
}

export interface AuditLog {
  id: string
  action: string
  userId: string
  userRole: string
  affectedRecord: string
  details: string
  ipAddress: string
  timestamp: string
}

export interface Comment {
  id: string
  userId: string
  userName: string
  message: string
  createdAt: string
}
