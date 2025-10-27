"use client"

import { useState } from "react"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { ReceptionistDashboard } from "@/components/receptionist-dashboard"
import { DesignerDashboard } from "@/components/designer-dashboard"
import { OperatorDashboard } from "@/components/operator-dashboard"
import { StoreManagerDashboard } from "@/components/store-manager-dashboard"
import { AdminDashboard } from "@/components/admin-dashboard"
import { EnquiryForm } from "@/components/enquiry-form"
import { EditEnquiryForm } from "@/components/edit-enquiry-form"
import { EnquiryDetailPage } from "@/components/EnquiryDetailPage" // Add this import
import { InventoryPage } from "@/components/inventory-page"
import { ReportsPage } from "@/components/reports-page"
import { NotificationCenter } from "@/components/notification-center"
import { AuditLogPage } from "@/components/audit-log-page"
import { DesignJobPage } from "@/components/design-job-page"
import { PrintJobPage } from "@/components/print-job-page"
import { UserManagement } from "@/components/user-management"
import { AssignOperatorPage } from "./AssignOperatorPageProps"
import { MasterDasboard } from "@/components/MasterDashboard"
import { logout } from "@/app/features/auth/authSlice"
import { useAppDispatch } from "@/hooks/hooks"

interface MainLayoutProps {
  user: { 
    id: string
    name: string
    email: string
    role: "receptionist" | "designer" | "operator" | "store_manager" | "admin"
  }
  onLogout: () => void
}

export function MainLayout({ user, onLogout }: MainLayoutProps) {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [enquiryId, setEnquiryId] = useState<string | null>(null)

  const dispatch = useAppDispatch()

  const handleLogout = () => {
    dispatch(logout())
    onLogout()
  }

  const handleNavigation = (page: string, id?: string) => {
    console.log("handleNavigation -> page:", page, "id:", id);

    if (id) {
      setEnquiryId(id)
    }
    setCurrentPage(page)
  }

  const handleBackToDashboard = () => {
    setCurrentPage("dashboard")
    setEnquiryId(null)
  }

  const renderContent = () => {
    switch (currentPage) {
      case "dashboard":
        switch (user.role) {
          case "receptionist":
            return <ReceptionistDashboard onNavigate={handleNavigation} />
          case "designer":
            return <DesignerDashboard onNavigate={handleNavigation} />
          case "operator":
            return <OperatorDashboard onNavigate={handleNavigation} />
          case "store_manager":
            return <StoreManagerDashboard onNavigate={handleNavigation} />
          case "admin":
            return <AdminDashboard onNavigate={handleNavigation} />
          default:
            return <ReceptionistDashboard onNavigate={handleNavigation} />
        }
      case "enquiry-form":
        return <EnquiryForm onBack={() => setCurrentPage("dashboard")} />
      case "edit-enquiry-form":
        return <EditEnquiryForm onBack={() => setCurrentPage("dashboard")} onNavigate={handleNavigation} />
      case "enquiry-detail": // Add this case
        return (
          <EnquiryDetailPage 
            enquiryId={enquiryId || ""}
            onNavigate={handleNavigation}
            onBack={handleBackToDashboard}
          />
        )
      case "inventory":
        return <InventoryPage onBack={() => setCurrentPage("dashboard")} />
      case "reports":
        return <ReportsPage onBack={() => setCurrentPage("dashboard")} />
      case "notifications":
        return <NotificationCenter onNavigate={handleNavigation} />
      case "audit-log":
        return <AuditLogPage onBack={() => setCurrentPage("dashboard")} />
      case "design-job":
        return <DesignJobPage onBack={() => setCurrentPage("dashboard")} jobId={enquiryId} />
      case "print-job":
        return <PrintJobPage onBack={() => setCurrentPage("dashboard")} jobId={enquiryId} />
      case "user-management":
        return <UserManagement onBack={() => setCurrentPage("dashboard")} />
      case "assign-operator":
        return <AssignOperatorPage onBack={() => setCurrentPage("dashboard")} />
      case "master-dashboard":
        return <MasterDasboard onNavigate={handleNavigation} />
      default:
        return <ReceptionistDashboard onNavigate={handleNavigation} />
    }
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar user={user} currentPage={currentPage} onNavigate={handleNavigation} />
        <div className="flex-1 flex flex-col">
          <TopBar user={user} onLogout={handleLogout} onNavigate={handleNavigation} />
          <main className="flex-1 p-6 bg-gray-50">{renderContent()}</main>
        </div>
      </div>
    </SidebarProvider>
  )
}