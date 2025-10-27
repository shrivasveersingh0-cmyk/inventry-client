"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  Home,
  FileText,
  Printer,
  Package,
  BarChart3,
  Bell,
  Users,
  User,
  Palette,
  Search,
  LayoutDashboard,
  ClipboardList,
  Shuffle,
  Warehouse,
  FileBarChart,
  UserCog,
  Cog,
} from "lucide-react"

interface AppSidebarProps {
  user: {
    id: string
    name: string
    email: string
    role: string
  }
  currentPage: string
  onNavigate: (page: string) => void
}

export function AppSidebar({ user, currentPage, onNavigate }: AppSidebarProps) {
  const getMenuItems = () => {
    const commonItems = [
      { title: "Dashboard", icon: Home, page: "dashboard" },
      { title: "Notifications", icon: Bell, page: "notifications" },
    ]

    const roleSpecificItems = {
      receptionist: [
        { title: "New Enquiry", icon: ClipboardList, page: "enquiry-form" },
        { title: "Assign Operator", icon: Shuffle, page: "assign-operator" },
        { title: "Master Dashboard", icon: LayoutDashboard, page: "master-dashboard" },
      ],
      designer: [{ title: "Design Jobs", icon: Palette, page: "design-job" }],
      operator: [{ title: "Print Jobs", icon: Printer, page: "print-job" }],
      store_manager: [{ title: "Inventory", icon: Warehouse, page: "inventory" }],
      admin: [
        { title: "New Enquiry", icon: ClipboardList, page: "enquiry-form" },
        { title: "Inventory", icon: Warehouse, page: "inventory" },
        { title: "Reports", icon: BarChart3, page: "reports" },
        { title: "Assign Operator", icon: Shuffle, page: "assign-operator" },
        { title: "Master Dashboard", icon: LayoutDashboard, page: "master-dashboard" },
        { title: "User Management", icon: UserCog, page: "user-management" },
      ],
    }

    return [...commonItems, ...(roleSpecificItems[user.role as keyof typeof roleSpecificItems] || [])]
  }

  return (
    <Sidebar className="border-r">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Printer className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-lg">Print Manager</h2>
            <p className="text-sm text-muted-foreground capitalize">{user.role.replace("_", " ")}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {getMenuItems().map((item) => (
                <SidebarMenuItem key={item.page}>
                  <SidebarMenuButton onClick={() => onNavigate(item.page)} isActive={currentPage === item.page}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted">
          <div className="p-2 bg-blue-600 rounded-full">
            <User className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}