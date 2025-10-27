"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { BarChart3, Users, FileText, Package, TrendingUp, TrendingDown, Search, Filter, Download, Eye, IndianRupee, Calendar, Phone, Mail } from "lucide-react"
import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchEnquiries } from "../app/features/enquiry/enquiryThunks"
import { format } from "date-fns"

interface AdminDashboardProps {
  onNavigate: (page: string) => void
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const dispatch = useAppDispatch()
  const { enquiries, error, status } = useAppSelector((state) => state.enquiries)
  console.log(enquiries, "enquiries");
  
  const [filteredEnquiries, setFilteredEnquiries] = useState(enquiries)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    dispatch(fetchEnquiries())
  }, [dispatch])

  useEffect(() => {
    let result = enquiries
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(enquiry => 
        enquiry.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.enquiryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.phone.includes(searchTerm)
      )
    }
    
    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter(enquiry => enquiry.status === statusFilter)
    }
    
    setFilteredEnquiries(result)
  }, [enquiries, searchTerm, statusFilter])

  // Calculate statistics from real data
  const totalEnquiries = enquiries.length
  const completedJobs = enquiries.filter(e => e.status === "completed").length
  const pendingJobs = enquiries.filter(e => e.status === "pending").length
  const inProgressJobs = enquiries.filter(e => e.status === "in_progress").length

  // Calculate actual revenue from enquiry value
  const totalRevenue = enquiries.reduce((total, enquiry) => {
    return total + (enquiry.value || 0)
  }, 0)

  const stats = [
    { 
      title: "Total Enquiries", 
      value: totalEnquiries.toString(), 
      change: "+12%", 
      trend: "up",
      icon: <FileText className="h-5 w-5 text-blue-600" />
    },
    { 
      title: "Completed Jobs", 
      value: completedJobs.toString(), 
      change: "+8%", 
      trend: "up",
      icon: <Package className="h-5 w-5 text-green-600" />
    },
    { 
      title: "Pending Jobs", 
      value: pendingJobs.toString(), 
      change: "+2", 
      trend: "up",
      icon: <Calendar className="h-5 w-5 text-orange-600" />
    },
    { 
      title: "Total Revenue", 
      value: `₹${totalRevenue.toLocaleString('en-IN')}`, 
      change: "+15%", 
      trend: "up",
      icon: <IndianRupee className="h-5 w-5 text-purple-600" />
    },
  ]

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "destructive",
      in_progress: "default",
      completed: "secondary",
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy")
    } catch (error) {
      return "Invalid date"
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-600 bg-red-100'
      case 'medium': return 'text-orange-600 bg-orange-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Complete overview of your printing business</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onNavigate("reports")}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Reports
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-full bg-muted">
                  {stat.icon}
                </div>
                <div
                  className={`flex items-center gap-1 text-sm ${
                    stat.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {stat.trend === "up" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {stat.change}
                </div>
              </div>
              <CardTitle className="text-2xl mt-2">{stat.value}</CardTitle>
              <CardDescription className="text-sm">{stat.title}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recent Enquiries</CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search customers..." 
                    className="pl-8 w-48" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="font-semibold">Enquiry ID</TableHead>
                    <TableHead className="font-semibold">Customer</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold text-right">Value</TableHead>
                    <TableHead className="font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries.length > 0 ? (
                    filteredEnquiries.map((enquiry) => (
                      <TableRow key={enquiry._id} className="hover:bg-muted/50">
                        <TableCell className="font-medium text-sm">
                          <div className="font-mono text-xs bg-blue-50 px-2 py-1 rounded">
                            {enquiry.enquiryId}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{enquiry.customerName}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {enquiry.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {enquiry.itemType}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(enquiry.status)}</TableCell>
                        <TableCell className="text-sm">{formatDate(enquiry.createdAt)}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(enquiry.value || 0)}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onNavigate(`enquiry/${enquiry._id}`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="text-muted-foreground">
                          {status === 'loading' ? 'Loading enquiries...' : 'No enquiries found'}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" onClick={() => onNavigate("enquiry-form")}>
                <FileText className="h-4 w-4 mr-2" />
                New Enquiry
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => onNavigate("inventory")}
              >
                <Package className="h-4 w-4 mr-2" />
                Manage Inventory
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate("user-management")}>
                <Users className="h-4 w-4 mr-2" />
                Manage Users
              </Button>
              {/* <Button variant="outline" className="w-full justify-start">
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button> */}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm">Completion Rate</span>
                <span className="text-sm font-medium text-green-600">
                  {totalEnquiries > 0 ? Math.round((completedJobs / totalEnquiries) * 100) : 0}%
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm">Pending Approval</span>
                <span className="text-sm font-medium text-orange-600">{pendingJobs}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm">In Progress</span>
                <span className="text-sm font-medium text-blue-600">{inProgressJobs}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm">Avg. Order Value</span>
                <span className="text-sm font-medium">
                  {totalEnquiries > 0 ? formatCurrency(totalRevenue / totalEnquiries) : formatCurrency(0)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {enquiries.slice(0, 3).map((enquiry) => (
                <div key={enquiry._id} className="flex items-center gap-3 p-2 rounded-lg bg-muted">
                  <div className="p-2 rounded-full bg-blue-100">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{enquiry.customerName}</div>
                    <div className="text-xs text-muted-foreground">
                      {enquiry.itemType} • {formatDate(enquiry.createdAt)}
                    </div>
                  </div>
                  <Badge variant={enquiry.status === "completed" ? "secondary" : "default"}>
                    {enquiry.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}