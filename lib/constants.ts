export const JOB_TYPES = [
  { value: "business_cards", label: "Business Cards" },
  { value: "brochures", label: "Brochures" },
  { value: "banners", label: "Banners" },
  { value: "flyers", label: "Flyers" },
  { value: "posters", label: "Posters" },
  { value: "letterheads", label: "Letterheads" },
  { value: "catalogs", label: "Catalogs" },
  { value: "invitations", label: "Invitations" },
  { value: "other", label: "Other" },
]

export const URGENCY_LEVELS = [
  { value: "low", label: "Low", color: "green" },
  { value: "medium", label: "Medium", color: "yellow" },
  { value: "high", label: "High", color: "orange" },
  { value: "urgent", label: "Urgent", color: "red" },
]

export const INVENTORY_TYPES = [
  { value: "paper", label: "Paper" },
  { value: "ink", label: "Ink" },
  { value: "template", label: "Template" },
  { value: "finishing", label: "Finishing" },
  { value: "other", label: "Other" },
]

export const USER_ROLES = [
  { value: "receptionist", label: "Receptionist/Employee" },
  { value: "designer", label: "Designer" },
  { value: "operator", label: "Operator" },
  { value: "store_manager", label: "Store Manager" },
  { value: "admin", label: "Admin/Owner" },
]

export const ENQUIRY_STATUS = [
  { value: "pending", label: "Pending", color: "red" },
  { value: "in_progress", label: "In Progress", color: "blue" },
  { value: "completed", label: "Completed", color: "green" },
  { value: "cancelled", label: "Cancelled", color: "gray" },
]

export const DESIGN_STATUS = [
  { value: "pending", label: "Pending", color: "red" },
  { value: "in_progress", label: "In Progress", color: "blue" },
  { value: "shared_approval", label: "Shared for Approval", color: "yellow" },
  { value: "approved", label: "Approved", color: "green" },
  { value: "ready_printing", label: "Ready for Printing", color: "purple" },
]

export const PRINT_STATUS = [
  { value: "new", label: "New", color: "red" },
  { value: "printing", label: "Printing", color: "blue" },
  { value: "completed", label: "Completed", color: "green" },
  { value: "rejected", label: "Rejected", color: "red" },
]
