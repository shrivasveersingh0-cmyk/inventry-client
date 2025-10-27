"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Play, Upload, Truck, Eye, RefreshCw, Pause, AlertTriangle } from "lucide-react"
import {
  fetchPrintJobs,
  PrintJob as ApiPrintJob,
  updatePrintStatus,
  updatePrintProgress,
  uploadSample,
  markPrintCompleted
} from "../app/features/print/printThunks"
import { useToast } from "@/hooks/use-toast"
import { useAppDispatch } from "@/hooks/hooks"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { OperatorNotificationPopup } from "@/components/operator-notification-popup" // Adjust path as needed

interface OperatorDashboardProps {
  onNavigate: (page: string, id?: string) => void
}

interface PrintJob extends ApiPrintJob {
  id: string
  enquiry: string
  customer: string
  type: string
  quantity: number
  progress: number
  status: string
}

export function OperatorDashboard({ onNavigate }: OperatorDashboardProps) {
  const dispatch = useAppDispatch()
  const [printJobs, setPrintJobs] = useState<PrintJob[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("new")
  const [progressDialogOpen, setProgressDialogOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState<PrintJob | null>(null)
  const [progressValue, setProgressValue] = useState([0])
  const [sampleFile, setSampleFile] = useState<File | null>(null)
  const [showNotification, setShowNotification] = useState(false)
  const [hasShownInitialNotification, setHasShownInitialNotification] = useState(false)
  const { toast } = useToast()

  // Fetch print jobs from API
  const loadPrintJobs = async () => {
    try {
      setIsLoading(true)
      const response = await dispatch(fetchPrintJobs()).unwrap()
      if (response.success && response.printJobs) {
        // Transform API data to match our UI structure
        const transformedJobs: PrintJob[] = response.printJobs.map(job => ({
          id: job._id,
          enquiry: job.design?._id || "N/A", // Use design ID as enquiry reference
          customer: job.jobMeta.customerName,
          type: job.jobMeta.itemType,
          quantity: job.jobMeta.quantity,
          progress: job.progress,
          status: job.status,
          createdAt: job.createdAt,
          // Add all the original properties
          ...job
        }))
        setPrintJobs(transformedJobs)
      }
    } catch (error) {
      console.error("Failed to fetch print jobs:", error)
      toast({
        title: "Error",
        description: "Failed to load print jobs",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate job counts and urgent jobs
  const jobCounts = {
    new: printJobs.filter(job => job.status === "new").length,
    printing: printJobs.filter(job => job.status === "in_printing").length,
    paused: printJobs.filter(job => job.status === "paused").length,
    completed: printJobs.filter(job => job.status === "completed").length,
    rejected: printJobs.filter(job => job.status === "rejected" || job.status === "redo_required").length
  }

  // Calculate urgent jobs (jobs with approaching deadlines - within 2 days)
  const urgentJobsCount = printJobs.filter(job => {
    if (job.status !== "new") return false
    
    const deliveryDate = new Date(job.jobMeta.deliveryDate)
    const today = new Date()
    const timeDiff = deliveryDate.getTime() - today.getTime()
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24))
    
    return daysDiff <= 2 // Urgent if delivery is within 2 days
  }).length

  // Show notification when page loads/refreshes and there are new jobs
  useEffect(() => {
    if (typeof window !== 'undefined' && !hasShownInitialNotification) {
      const timer = setTimeout(() => {
        if (jobCounts.new > 0) {
          setShowNotification(true)
          setHasShownInitialNotification(true)
        }
      }, 1500) // Show after 1.5 second delay
      
      return () => clearTimeout(timer)
    }
  }, [jobCounts.new, hasShownInitialNotification])

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const response = await dispatch(
        updatePrintStatus({ id, status })
      ).unwrap();

      if (response.success) {
        toast({
          title: "Success",
          description: `Status updated to ${status.replace("_", " ")}`
        });
        loadPrintJobs(); // refresh list
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive"
      });
    }
  };

  const handleUpdateProgress = async () => {
    if (!selectedJob) return;

    try {
      const response = await dispatch(
        updatePrintProgress({
          id: selectedJob.id,
          progress: progressValue[0],
          notes: `Progress updated to ${progressValue[0]}%`
        })
      ).unwrap();

      if (response.success) {
        toast({
          title: "Success",
          description: `Progress updated to ${progressValue[0]}%`
        });
        setProgressDialogOpen(false);
        loadPrintJobs(); // refresh list
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update progress",
        variant: "destructive"
      });
    }
  };

  const handleUploadSample = async (jobId: string) => {
    if (!sampleFile) {
      toast({
        title: "Error",
        description: "Please select a file first",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await dispatch(
        uploadSample({ id: jobId, file: sampleFile })
      ).unwrap();

      if (response.success) {
        toast({
          title: "Success",
          description: "Sample uploaded successfully"
        });
        setSampleFile(null);
        loadPrintJobs(); // refresh list
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload sample",
        variant: "destructive"
      });
    }
  };

  const handleMarkCompleted = async (jobId: string) => {
    try {
      const response = await dispatch(
        markPrintCompleted(jobId)
      ).unwrap();

      if (response.success) {
        toast({
          title: "Success",
          description: "Job marked as completed"
        });
        loadPrintJobs(); // refresh list
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark job as completed",
        variant: "destructive"
      });
    }
  };

  const openProgressDialog = (job: PrintJob) => {
    setSelectedJob(job);
    setProgressValue([job.progress]);
    setProgressDialogOpen(true);
  };

  const handleCloseNotification = () => {
    setShowNotification(false)
  }

  const handleViewNewJobs = () => {
    setShowNotification(false)
    setActiveTab("new")
    // Scroll to new jobs section
    const newJobsSection = document.getElementById('new-jobs-section')
    if (newJobsSection) {
      newJobsSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Check if job is urgent (delivery within 2 days)
  const isJobUrgent = (job: PrintJob) => {
    const deliveryDate = new Date(job.jobMeta.deliveryDate)
    const today = new Date()
    const timeDiff = deliveryDate.getTime() - today.getTime()
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24))
    return daysDiff <= 2
  }

  useEffect(() => {
    loadPrintJobs()
  }, [])

  const handleViewPrintJob = (id: string) => {
    onNavigate("print-job", id)
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      new: "destructive",
      in_printing: "default",
      completed: "secondary",
      rejected: "destructive",
      redo_required: "destructive",
      paused: "outline"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading print jobs...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Notification Popup */}
      <OperatorNotificationPopup 
        newJobsCount={jobCounts.new}
        urgentJobsCount={urgentJobsCount}
        isOpen={showNotification}
        onClose={handleCloseNotification}
        onViewNewJobs={handleViewNewJobs}
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Operator Dashboard</h1>
          <p className="text-muted-foreground">Manage printing jobs and production</p>
        </div>
        
        {/* New Jobs Badge in Header */}
        <div className="flex items-center gap-2">
          {urgentJobsCount > 0 && (
            <Badge variant="destructive" className="text-sm px-3 py-1">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {urgentJobsCount} Urgent
            </Badge>
          )}
          {jobCounts.new > 0 && (
            <Badge variant="default" className="text-sm px-3 py-1 bg-blue-500">
              {jobCounts.new} New Job{jobCounts.new > 1 ? 's' : ''}
            </Badge>
          )}
          <Button onClick={loadPrintJobs} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats cards with highlighting for new jobs */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className={jobCounts.new > 0 ? "ring-2 ring-blue-500 bg-blue-50" : ""}>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{jobCounts.new}</CardTitle>
            <CardDescription>New Jobs</CardDescription>
            {urgentJobsCount > 0 && (
              <Badge variant="destructive" className="absolute top-2 right-2">
                {urgentJobsCount} Urgent
              </Badge>
            )}
          </CardHeader>
        </Card>
        {/* <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{jobCounts.paused}</CardTitle>
            <CardDescription>Pending</CardDescription>
          </CardHeader>
        </Card> */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{jobCounts.printing}</CardTitle>
            <CardDescription>In Printing</CardDescription>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{jobCounts.completed}</CardTitle>
            <CardDescription>Completed</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{jobCounts.rejected}</CardTitle>
            <CardDescription>Rejected/Redo</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card id="new-jobs-section">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Print Jobs
            {jobCounts.new > 0 && (
              <Badge variant="default" className="bg-blue-500">
                {jobCounts.new} New
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="new" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList>
              <TabsTrigger value="new" className="relative">
                New Jobs
                {jobCounts.new > 0 && (
                  <Badge variant="default" className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-blue-500">
                    {jobCounts.new}
                  </Badge>
                )}
              </TabsTrigger>
              {/* <TabsTrigger value="paused">Paused ({jobCounts.paused})</TabsTrigger> */}
              <TabsTrigger value="printing">In Printing ({jobCounts.printing})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({jobCounts.completed})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected/Redo ({jobCounts.rejected})</TabsTrigger>
            </TabsList>

            <TabsContent value="new" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Priority</TableHead>
                    <TableHead>Job ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {printJobs
                    .filter((job) => job.status === "new")
                    .map((job) => {
                      const isUrgent = isJobUrgent(job)
                      return (
                        <TableRow key={job.id} className={isUrgent ? "bg-red-50" : ""}>
                          <TableCell>
                            {isUrgent ? (
                              <Badge variant="destructive" className="flex items-center gap-1 w-min">
                                <AlertTriangle className="h-3 w-3" />
                                URGENT
                              </Badge>
                            ) : (
                              <Badge variant="outline">Normal</Badge>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">{job.id.slice(-6)}</TableCell>
                          <TableCell>{job.customer}</TableCell>
                          <TableCell>{job.type}</TableCell>
                          <TableCell>{job.quantity}</TableCell>
                          <TableCell className={isUrgent ? "text-red-600 font-bold" : ""}>
                            {formatDate(job.jobMeta.deliveryDate)}
                            {isUrgent && " ⚠️"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button onClick={() => handleViewPrintJob(job.id)} variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View Details
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleUpdateStatus(job.id, "in_printing")}
                                className={isUrgent ? "bg-red-600 hover:bg-red-700" : ""}
                              >
                                <Play className="h-4 w-4 mr-1" />
                                {isUrgent ? "Start Urgent" : "Start Printing"}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  {jobCounts.new === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                        No new print jobs
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Rest of the tabs content remains the same */}
            <TabsContent value="printing" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {printJobs
                    .filter((job) => job.status === "in_printing")
                    .map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">{job.id.slice(-6)}</TableCell>
                        <TableCell>{job.customer}</TableCell>
                        <TableCell>{job.type}</TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <Progress value={job.progress} className="w-24" />
                            <span className="text-sm text-muted-foreground">{job.progress}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(job.jobMeta.deliveryDate)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openProgressDialog(job)}
                                >
                                  Update Progress
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Update Progress for {job.id.slice(-6)}</DialogTitle>
                                  <DialogDescription>
                                    Set the current progress percentage for this print job.
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Slider
                                    value={progressValue}
                                    onValueChange={setProgressValue}
                                    max={100}
                                    step={5}
                                  />
                                  <div className="text-center">
                                    <span className="text-lg font-bold">{progressValue[0]}%</span>
                                  </div>
                                  <Button
                                    onClick={handleUpdateProgress}
                                    className="w-full"
                                  >
                                    Update Progress
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatus(job.id, "paused")}
                            >
                              <Pause className="h-4 w-4 mr-1" />
                              Pause
                            </Button>
                            <Button onClick={() => handleViewPrintJob(job.id)} variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  {jobCounts.printing === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                        No jobs in printing
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="completed" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {printJobs
                    .filter((job) => job.status === "completed")
                    .map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">{job.id.slice(-6)}</TableCell>
                        <TableCell>{job.customer}</TableCell>
                        <TableCell>{job.type}</TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <Progress value={job.progress} className="w-24" />
                            <span className="text-sm text-muted-foreground">{job.progress}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(job.jobMeta.deliveryDate)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openProgressDialog(job)}
                                >
                                  Update Progress
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Update Progress for {job.id.slice(-6)}</DialogTitle>
                                  <DialogDescription>
                                    Set the current progress percentage for this print job.
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Slider
                                    value={progressValue}
                                    onValueChange={setProgressValue}
                                    max={100}
                                    step={5}
                                  />
                                  <div className="text-center">
                                    <span className="text-lg font-bold">{progressValue[0]}%</span>
                                  </div>
                                  <Button
                                    onClick={handleUpdateProgress}
                                    className="w-full"
                                  >
                                    Update Progress
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatus(job.id, "paused")}
                            >
                              <Pause className="h-4 w-4 mr-1" />
                              Pause
                            </Button>
                            <Button onClick={() => handleViewPrintJob(job.id)} variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  {jobCounts.printing === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                        No jobs in printing
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>



          </Tabs>
        </CardContent>
      </Card>

      {/* Progress Update Dialog */}
      <Dialog open={progressDialogOpen} onOpenChange={setProgressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Progress for {selectedJob?.id.slice(-6)}</DialogTitle>
            <DialogDescription>
              Set the current progress percentage for this print job.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Slider
              value={progressValue}
              onValueChange={setProgressValue}
              max={100}
              step={5}
            />
            <div className="text-center">
              <span className="text-lg font-bold">{progressValue[0]}%</span>
            </div>
            <Button
              onClick={handleUpdateProgress}
              className="w-full"
            >
              Update Progress
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}