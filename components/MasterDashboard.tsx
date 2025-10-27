// app/dashboard/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchEnquiries } from "../app/features/enquiry/enquiryThunks"
import { fetchDesignJobs } from "../app/features/design/designThunks"
import { fetchPrintJobs } from "../app/features/print/printThunks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Calendar, User, Package, Printer, PaintBucket, Eye, RefreshCw } from "lucide-react"
import { format, isValid, parseISO } from "date-fns"

interface DashboardProps {
  onNavigate: (page: string, id?: string) => void
}

type DataType = "enquiries" | "designs" | "prints"
type StatusFilter = "all" | "pending" | "in_progress" | "completed" | "approved" | "rejected"

export function MasterDasboard({ onNavigate }: DashboardProps) {
  const dispatch = useAppDispatch()
  const { enquiries, status: enquiryStatus } = useAppSelector((state) => state.enquiries)
  const { designs, status: designStatus } = useAppSelector((state) => state.designs)
  const { jobs, status: printStatus } = useAppSelector((state) => state.print)

  const [activeTab, setActiveTab] = useState<DataType>("enquiries")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [dateFilter, setDateFilter] = useState<"today" | "week" | "month" | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Load all data
  const loadAllData = async () => {
    setIsLoading(true)
    try {
      await Promise.all([
        dispatch(fetchEnquiries()),
        dispatch(fetchDesignJobs()),
        dispatch(fetchPrintJobs({}))
      ])
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  // Filter data based on selections
  const filterData = () => {
    let filteredData: any[] = []

    switch (activeTab) {
      case "enquiries":
        filteredData = [...enquiries]
        break
      case "designs":
        filteredData = [...designs]
        break
      case "prints":
        filteredData = [...jobs]
        break
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(item => {
        if (activeTab === "enquiries") {
          return item.status === statusFilter
        } else if (activeTab === "designs") {
          return item.status === statusFilter
        } else if (activeTab === "prints") {
          return item.status === statusFilter
        }
        return true
      })
    }

    // Apply date filter
    const now = new Date()
    filteredData = filteredData.filter(item => {
      const itemDate = new Date(item.createdAt || item.date || now)
      
      switch (dateFilter) {
        case "today":
          return itemDate.toDateString() === now.toDateString()
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          return itemDate >= weekAgo
        case "month":
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          return itemDate >= monthAgo
        default:
          return true
      }
    })

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filteredData = filteredData.filter(item => {
        if (activeTab === "enquiries") {
          return (
            item.customerName?.toLowerCase().includes(query) ||
            item.itemType?.toLowerCase().includes(query) ||
            item._id?.toLowerCase().includes(query)
          )
        } else if (activeTab === "designs") {
          return (
            item.enquiry?.customerName?.toLowerCase().includes(query) ||
            item.enquiry?.itemType?.toLowerCase().includes(query) ||
            item._id?.toLowerCase().includes(query)
          )
        } else if (activeTab === "prints") {
          return (
            item.jobMeta?.customerName?.toLowerCase().includes(query) ||
            item.jobMeta?.itemType?.toLowerCase().includes(query) ||
            item._id?.toLowerCase().includes(query)
          )
        }
        return false
      })
    }

    return filteredData
  }

  const filteredData = filterData()

  // Get status counts for each tab
  const getStatusCounts = (type: DataType) => {
    let data: any[] = []
    
    switch (type) {
      case "enquiries": data = enquiries; break
      case "designs": data = designs; break
      case "prints": data = jobs; break
    }

    return {
      all: data.length,
      pending: data.filter(item => item.status === "pending").length,
      in_progress: data.filter(item => item.status === "in_progress" || item.status === "in_printing").length,
      completed: data.filter(item => item.status === "completed" || item.status === "approved").length,
      rejected: data.filter(item => item.status === "rejected" || item.status === "redo_required").length
    }
  }

  const statusCounts = getStatusCounts(activeTab)

  // Safe date formatting
  const formatDate = (dateString: string | undefined | null): string => {
    if (!dateString) return "N/A"
    
    try {
      const date = parseISO(dateString)
      if (!isValid(date)) return "Invalid date"
      return format(date, "dd/MM/yyyy HH:mm")
    } catch {
      return "Invalid date"
    }
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "destructive",
      in_progress: "default",
      in_printing: "default",
      shared_for_approval: "secondary",
      approved: "secondary",
      completed: "secondary",
      ready_for_printing: "secondary",
      rejected: "destructive",
      redo_required: "destructive",
      paused: "outline"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status.replace(/_/g, " ").toUpperCase()}
      </Badge>
    )
  }

  // Handle view details
  const handleViewDetails = (item: any) => {
    switch (activeTab) {
      case "enquiries":
        onNavigate("enquiry", item._id)
        break
      case "designs":
        onNavigate("design-job", item._id)
        break
      case "prints":
        onNavigate("assign-operator", item._id)
        break
    }
  }

  // Get icon for each tab
  const getTabIcon = (type: DataType) => {
    switch (type) {
      case "enquiries": return <User className="h-4 w-4" />
      case "designs": return <PaintBucket className="h-4 w-4" />
      case "prints": return <Printer className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Master Dashboard</h1>
          <p className="text-muted-foreground">View all enquiries, designs, and prints in one place</p>
        </div>
        <Button onClick={loadAllData} variant="outline" disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl flex items-center gap-2">
              <User className="h-5 w-5 text-blue-500" />
              {enquiries.length}
            </CardTitle>
            <CardDescription>Total Enquiries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm">
              <span>Pending: {enquiries.filter(e => e.status === "pending").length}</span>
              <span>In Progress: {enquiries.filter(e => e.status === "in_progress").length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl flex items-center gap-2">
              <PaintBucket className="h-5 w-5 text-green-500" />
              {designs.length}
            </CardTitle>
            <CardDescription>Design Jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm">
              <span>Pending: {designs.filter(d => d.status === "pending").length}</span>
              <span>In Progress: {designs.filter(d => d.status === "in_progress").length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Printer className="h-5 w-5 text-orange-500" />
              {jobs?.length || 0}
            </CardTitle>
            <CardDescription>Print Jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm">
              <span>New: {jobs?.filter(p => p.status === "new").length || 0} </span>
              <span>Printing: {jobs?.filter(p => p.status === "in_printing").length || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Package className="h-5 w-5 text-purple-500" />
              {jobs?.filter(p => p.status === "completed").length || 0}
            </CardTitle>
            <CardDescription>Completed Jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              Ready for dispatch: {jobs?.filter(p => p.status === "completed").length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <CardTitle>All Records</CardTitle>
            
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by customer, item, or ID..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <Select value={statusFilter} onValueChange={(value: StatusFilter) => setStatusFilter(value)}>
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status ({statusCounts.all})</SelectItem>
                  <SelectItem value="pending">Pending ({statusCounts.pending})</SelectItem>
                  <SelectItem value="in_progress">In Progress ({statusCounts.in_progress})</SelectItem>
                  <SelectItem value="completed">Completed ({statusCounts.completed})</SelectItem>
                  <SelectItem value="rejected">Rejected ({statusCounts.rejected})</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateFilter} onValueChange={(value: any) => setDateFilter(value)}>
                <SelectTrigger className="w-full sm:w-32">
                  <Calendar className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={(value: DataType) => setActiveTab(value)} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="enquiries" className="flex items-center gap-2">
                {getTabIcon("enquiries")}
                Enquiries ({enquiries.length})
              </TabsTrigger>
              <TabsTrigger value="designs" className="flex items-center gap-2">
                {getTabIcon("designs")}
                Designs ({designs.length})
              </TabsTrigger>
              <TabsTrigger value="prints" className="flex items-center gap-2">
                {getTabIcon("prints")}
                Prints ({jobs?.length || 0})
              </TabsTrigger>
            </TabsList>

            {/* Enquiries Tab */}
            <TabsContent value="enquiries" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Item Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((enquiry) => (
                    <TableRow key={enquiry._id}>
                      <TableCell className="font-medium">{enquiry._id.slice(-8)}</TableCell>
                      <TableCell>{enquiry.customerName}</TableCell>
                      <TableCell>{enquiry.itemType}</TableCell>
                      <TableCell>{enquiry.quantity}</TableCell>
                      <TableCell>{formatDate(enquiry.deliveryDate)}</TableCell>
                      <TableCell>{getStatusBadge(enquiry.status)}</TableCell>
                      <TableCell>{formatDate(enquiry.createdAt)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(enquiry)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-4 text-muted-foreground">
                        No enquiries found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Designs Tab */}
            <TabsContent value="designs" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Design ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Item Type</TableHead>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((design) => (
                    <TableRow key={design._id}>
                      <TableCell className="font-medium">{design._id.slice(-8)}</TableCell>
                      <TableCell>{design.enquiry?.customerName}</TableCell>
                      <TableCell>{design.enquiry?.itemType}</TableCell>
                      <TableCell>{design.enquiry?._id?.slice(-8)}</TableCell>
                      <TableCell>{formatDate(design.enquiry?.deliveryDate)}</TableCell>
                      <TableCell>{getStatusBadge(design.status)}</TableCell>
                      <TableCell>{formatDate(design.createdAt)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(design)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-4 text-muted-foreground">
                        No design jobs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Prints Tab */}
            <TabsContent value="prints" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Print ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Item Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((print) => (
                    <TableRow key={print._id}>
                      <TableCell className="font-medium">{print._id.slice(-8)}</TableCell>
                      <TableCell>{print.jobMeta?.customerName}</TableCell>
                      <TableCell>{print.jobMeta?.itemType}</TableCell>
                      <TableCell>{print.jobMeta?.quantity}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-secondary rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${print.progress || 0}%` }}
                            />
                          </div>
                          <span className="text-sm">{print.progress || 0}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(print.jobMeta?.deliveryDate)}</TableCell>
                      <TableCell>{getStatusBadge(print.status)}</TableCell>
                      <TableCell>{formatDate(print.createdAt)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(print)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-4 text-muted-foreground">
                        No print jobs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}