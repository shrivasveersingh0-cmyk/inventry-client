"use client"

import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchDesignJobs, uploadDraft, updateDesignStatus } from "../app/features/design/designThunks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Check, Send, RotateCcw, Eye } from "lucide-react"
import { format, isValid } from "date-fns"
import { NotificationPopup } from "@/components/notification-popup" // Adjust path as needed

interface DesignerDashboardProps {
  onNavigate: (page: string, id?: string) => void
}

export function DesignerDashboard({ onNavigate }: DesignerDashboardProps) {
  const dispatch = useAppDispatch()
  const { designs, status, error } = useAppSelector((state) => state.designs)
  const [showNotification, setShowNotification] = useState(false)
  const [hasShownInitialNotification, setHasShownInitialNotification] = useState(false)

  console.log(designs, "designs")

  useEffect(() => {
    dispatch(fetchDesignJobs())
  }, [dispatch])

  // Calculate pending designs count
  const pendingCount = designs.filter((d) => d.status === "pending").length

  // Show notification when page loads/refreshes and there are pending designs
  useEffect(() => {
    // Check if we're in a browser environment and if this is the initial load
    if (typeof window !== 'undefined' && !hasShownInitialNotification) {
      const timer = setTimeout(() => {
        if (pendingCount > 0) {
          setShowNotification(true)
          setHasShownInitialNotification(true)
        }
      }, 1000) // Show after 1 second delay for better UX
      
      return () => clearTimeout(timer)
    }
  }, [pendingCount, hasShownInitialNotification])

  // Also show notification when pending count changes from 0 to more than 0
  useEffect(() => {
    if (pendingCount > 0 && hasShownInitialNotification) {
      // You can choose to show notification on new pending designs or not
      // setShowNotification(true)
    }
  }, [pendingCount, hasShownInitialNotification])

  const handleUploadDraft = async (jobId: string) => {
    const fileInput = document.createElement("input")
    fileInput.type = "file"
    fileInput.onchange = async (e: any) => {
      const file = e.target.files[0]
      if (file) {
        await dispatch(uploadDraft({ id: jobId, file }))
      }
      dispatch(fetchDesignJobs())
    }
    fileInput.click()
  }

  const handleUpdateStatus = async (jobId: string, newStatus: string) => {
    await dispatch(updateDesignStatus({ id: jobId, status: newStatus }))
    dispatch(fetchDesignJobs())
  }

  const handleViewJob = (jobId: string) => {
    console.log("handleViewJob -> jobId:", jobId)
    onNavigate("design-job", jobId)
  }

  const handleCloseNotification = () => {
    setShowNotification(false)
  }

  const handleViewPending = () => {
    setShowNotification(false)
    // Scroll to or focus on pending tab
    const pendingTab = document.querySelector('[value="pending"]') as HTMLElement
    if (pendingTab) {
      pendingTab.click()
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "destructive",
      in_progress: "default",
      shared_for_approval: "secondary",
      approved: "secondary",
      ready_for_printing: "secondary",
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    )
  }

  // Safe date formatting function
  const formatDate = (dateString: string | undefined | null): string => {
    if (!dateString) return "N/A"
    
    const date = new Date(dateString)
    if (!isValid(date)) return "Invalid date"
    
    return format(date, "dd/MM/yyyy")
  }

  return (
    <div className="space-y-6">
      {/* Notification Popup */}
      <NotificationPopup 
        pendingCount={pendingCount}
        isOpen={showNotification}
        onClose={handleCloseNotification}
        onViewPending={handleViewPending}
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Designer Dashboard</h1>
          <p className="text-muted-foreground">Manage design projects and approvals</p>
        </div>
        
        {/* Pending Designs Badge in Header */}
        {pendingCount > 0 && (
          <Badge variant="destructive" className="text-sm px-3 py-1">
            {pendingCount} Pending Design{pendingCount > 1 ? 's' : ''}
          </Badge>
        )}
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className={pendingCount > 0 ? "ring-2 ring-red-500" : ""}>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">
              {pendingCount}
            </CardTitle>
            <CardDescription>Pending Designs</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">
              {designs.filter((d) => d.status === "in_progress").length}
            </CardTitle>
            <CardDescription>In Progress</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">
              {designs.filter((d) => d.status === "shared_for_approval").length}
            </CardTitle>
            <CardDescription>Awaiting Approval</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">
              {designs.filter((d) => d.status === "approved").length}
            </CardTitle>
            <CardDescription>Approved</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Tabs with jobs */}
      <Card>
        <CardHeader>
          <CardTitle>Design Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending" className="w-full">
            <TabsList>
              <TabsTrigger value="pending" className="relative">
                Pending
                {pendingCount > 0 && (
                  <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center">
                    {pendingCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="in_progress">In Progress</TabsTrigger>
              <TabsTrigger value="shared_for_approval">Shared for Approval</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="ready_for_printing">Ready for Printing</TabsTrigger>
            </TabsList>

            {["pending", "in_progress", "shared_for_approval", "approved", "ready_for_printing"].map((tab) => (
              <TabsContent key={tab} value={tab} className="mt-4">
                {status === "loading" ? (
                  <p className="text-muted-foreground text-center py-6">Loading...</p>
                ) : error ? (
                  <p className="text-red-500 text-center py-6">{error}</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Job ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Item</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {designs.filter((d) => d.status === tab).map((job) => (
                        <TableRow key={job._id}>
                          <TableCell className="font-medium">{job._id.slice(-6)}</TableCell>
                          <TableCell>{job.enquiry?.customerName}</TableCell>
                          <TableCell>{job.enquiry?.itemType}</TableCell>
                          <TableCell>{formatDate(job.enquiry?.deliveryDate)}</TableCell>
                          <TableCell>{getStatusBadge(job.status)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {tab === "pending" && (
                                <Button size="sm" onClick={() => handleUpdateStatus(job._id, "in_progress")}>
                                  Accept
                                </Button>
                              )}
                              {tab === "in_progress" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleUploadDraft(job._id)}
                                  >
                                    <Upload className="h-4 w-4 mr-1" /> Upload
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleUpdateStatus(job._id, "shared_for_approval")}
                                  >
                                    <Send className="h-4 w-4 mr-1" /> Send
                                  </Button>
                                </>
                              )}
                              {tab === "approved" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateStatus(job._id, "ready_for_printing")}
                                >
                                  <Check className="h-4 w-4 mr-1" /> Ready
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewJob(job._id)}
                              >
                                <Eye className="h-4 w-4 mr-1" /> View
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}