"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { ArrowLeft, Play, Pause, Upload, Truck, Eye, Camera, RefreshCw, Download } from "lucide-react"
import { fetchPrintJobById, updatePrintProgress, uploadSample, updatePrintStatus, markPrintCompleted } from "../app/features/print/printThunks"
import { useToast } from "@/hooks/use-toast"
import { PrintJob as ApiPrintJob } from "@/features/print/printThunks"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"

interface PrintJobPageProps {
  onBack: () => void
  jobId: string
}

// Updated interface to match the actual API response structure
interface PrintJob extends ApiPrintJob {
  _id: string
  jobMeta: {
    customerName: string
    itemType: string
    size: string
    quantity: number
    deliveryDate: string
  }
  design: {
    _id: string
    enquiry?: {
      _id: string
      customerName: string
      itemType: string
      size: string
      quantity: number
      deliveryDate: string
    }
    draftUrls: Array<{
      url: string
      _id: string
      uploadedAt: string
    }>
    status: string
    comments: Array<{
      message: string
      by: string
      _id: string
      date: string
    }>
    createdAt: string
    updatedAt: string
  }
  assignedTo: {
    _id: string
    username: string
    email: string
    role: string
  }
  status: string
  progress: number
  createdAt: string
  updatedAt: string
  notes?: string
  printedSampleUrl?: string
}

export function PrintJobPage({ onBack, jobId }: PrintJobPageProps) {
  const dispatch = useAppDispatch()
  const [printJob, setPrintJob] = useState<PrintJob | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [progress, setProgress] = useState([0])
  const { toast } = useToast()

  // Get base URL from environment variables or use relative path
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""

  // Fetch print job details from API
  const loadPrintJob = async () => {
    try {
      setIsLoading(true)
      const response = await dispatch(fetchPrintJobById(jobId)).unwrap()

      if (response.success && response.job) {
        const job = response.job
        setPrintJob(job)
        setProgress([job.progress || 0])
      }
    } catch (error) {
      console.error("Failed to fetch print job:", error)
      toast({
        title: "Error",
        description: "Failed to load print job details",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadPrintJob()
  }, [jobId])

  const handleUpdateProgress = async () => {
    if (!printJob) return

    try {
      const response = await dispatch(updatePrintProgress({
        id: printJob._id,
        progress: progress[0],
        notes: `Progress updated to ${progress[0]}%`
      })).unwrap()

      if (response.success) {
        toast({
          title: "Success",
          description: `Progress updated to ${progress[0]}%`
        })
        // Refresh the job data
        loadPrintJob()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update progress",
        variant: "destructive"
      })
    }
  }

  const handleUploadSample = async (file: File) => {
    try {
      const response = await dispatch(uploadSample({
        id: jobId,
        file: file
      })).unwrap()

      if (response.success) {
        toast({
          title: "Success",
          description: "Sample uploaded successfully"
        })
        loadPrintJob()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload sample",
        variant: "destructive"
      })
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleUploadSample(file)
    }
  }

  const handleMarkCompleted = async () => {
    try {
      const response = await markPrintCompleted(jobId)
      if (response.success) {
        toast({
          title: "Success",
          description: "Job marked as completed"
        })
        loadPrintJob()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark job as completed",
        variant: "destructive"
      })
    }
  }

  const handleUpdateStatus = async (status: string) => {
    try {
      const response = await dispatch(updatePrintStatus({
        id: jobId,
        status: status
      })).unwrap()

      if (response.success) {
        toast({
          title: "Success",
          description: `Status updated to ${status}`
        })
        loadPrintJob()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive"
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading print job details...</span>
      </div>
    )
  }

  if (!printJob) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Print Job Not Found</h1>
            <p className="text-muted-foreground">The requested print job could not be loaded</p>
          </div>
        </div>
        <Button onClick={loadPrintJob}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      </div>
    )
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Print Job Details</h1>
          <p className="text-muted-foreground">Manage printing progress and quality control</p>
        </div>
        <Button variant="outline" onClick={loadPrintJob}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Print Job - {printJob._id.slice(-6)}</CardTitle>
                  <CardDescription>
                    Enquiry: {printJob.design?.enquiry?._id || "N/A"} | Design: {printJob.design?._id || "N/A"}
                  </CardDescription>
                </div>
                {getStatusBadge(printJob.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium">Customer</span>
                  <p className="text-sm text-muted-foreground">{printJob.jobMeta.customerName}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Type</span>
                  <p className="text-sm text-muted-foreground">{printJob.jobMeta.itemType}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Quantity</span>
                  <p className="text-sm text-muted-foreground">{printJob.jobMeta.quantity}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Size</span>
                  <p className="text-sm text-muted-foreground">{printJob.jobMeta.size}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Operator</span>
                  <p className="text-sm text-muted-foreground">{printJob.assignedTo?.username || "Unassigned"}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Started</span>
                  <p className="text-sm text-muted-foreground">
                    {new Date(printJob.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {printJob.notes && (
                <div className="mt-4">
                  <span className="text-sm font-medium">Notes</span>
                  <p className="text-sm text-muted-foreground">{printJob.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Design Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {printJob.design?.draftUrls?.length ? (
                  printJob.design.draftUrls.map((draft) => {
                    const fullUrl = `${API_BASE_URL}${draft.url}`
                    return (
                      <div key={draft._id} className="flex flex-col items-center gap-2">
                        <img
                          src={fullUrl}
                          alt="Draft Preview"
                          className="w-full h-auto border rounded-lg shadow-sm cursor-pointer hover:scale-105 transition max-h-48 object-contain"
                          onClick={() => window.open(fullUrl, "_blank")}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const link = document.createElement("a")
                            link.href = fullUrl
                            link.download = draft.url.split("/").pop() || "download"
                            link.click()
                          }}
                        >
                          Download
                        </Button>
                      </div>
                    )
                  })
                ) : (
                  <p>No design preview available</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Print Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Current Progress</span>
                  <span className="text-sm text-muted-foreground">{printJob.progress}%</span>
                </div>
                <Progress value={printJob.progress} className="w-full" />
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-sm font-medium mb-2 block">Update Progress</span>
                  <Slider
                    value={progress}
                    onValueChange={setProgress}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
                <Button
                  onClick={handleUpdateProgress}
                  className="w-full"
                  disabled={printJob.status === "completed"}
                >
                  Update Progress to {progress[0]}%
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleUpdateStatus("in_printing")}
                  className="flex-1"
                  disabled={printJob.status === "in_printing" || printJob.status === "completed"}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start/Resume
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleUpdateStatus("paused")}
                  className="flex-1 bg-transparent"
                  disabled={printJob.status !== "in_printing"}
                >
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Print Samples</CardTitle>
              <CardDescription>Upload photos of printed samples for quality control</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {printJob.printedSampleUrl ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border rounded-lg p-2 flex flex-col items-center gap-2">
                      <img
                        src={`${API_BASE_URL}${printJob.printedSampleUrl}`}
                        alt="Printed Sample"
                        className="w-full h-32 object-contain rounded cursor-pointer hover:scale-105 transition"
                        onClick={() =>
                          window.open(`${API_BASE_URL}${printJob.printedSampleUrl}`, "_blank")
                        }
                      />
                      <p className="text-xs text-center">Printed Sample</p>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            window.open(`${API_BASE_URL}${printJob.printedSampleUrl}`, "_blank")
                          }
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const link = document.createElement("a")
                            link.href = `${API_BASE_URL}${printJob.printedSampleUrl}`
                            link.download =
                              printJob.printedSampleUrl.split("/").pop() || "printed-sample"
                            link.click()
                          }}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center">
                    No printed sample uploaded yet
                  </p>
                )}

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Camera className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-sm text-gray-600 mb-2">Upload print sample photo</p>

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="sampleUploadInput"
                    onChange={handleFileUpload}
                  />

                  <Button onClick={() => document.getElementById("sampleUploadInput")?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Sample
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full"
                onClick={handleMarkCompleted}
                disabled={printJob.status === "completed"}
              >
                <Eye className="h-4 w-4 mr-2" />
                Mark as Completed
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                <Truck className="h-4 w-4 mr-2" />
                Send to Dispatch
              </Button>
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => document.getElementById("sampleUploadInput")?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Final Sample
              </Button>
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => handleUpdateStatus("redo_required")}
                disabled={printJob.status === "redo_required"}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Mark for Redo
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Job Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium">Job Created</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(printJob.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {printJob.status !== "new" && (
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium">Printing Started</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(printJob.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${printJob.status === "in_printing" ? "bg-blue-500" :
                    printJob.status === "completed" ? "bg-green-500" : "bg-gray-300"
                    }`}></div>
                  <div>
                    <p className="text-sm font-medium">
                      {printJob.status === "completed" ? "Completed" :
                        printJob.status === "in_printing" ? "In Progress" : "Pending"}
                      {printJob.status === "in_printing" && ` (${printJob.progress}%)`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {printJob.status === "completed" && printJob.updatedAt
                        ? new Date(printJob.updatedAt).toLocaleString()
                        : "Current Status"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Delivery</p>
                    <p className="text-xs text-muted-foreground">
                      {printJob.jobMeta.deliveryDate
                        ? new Date(printJob.jobMeta.deliveryDate).toLocaleDateString()
                        : "Not specified"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quality Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Print Quality</span>
                  <span className="text-sm font-medium">
                    {printJob.status === "completed" ? "Excellent" : "Pending"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Color Accuracy</span>
                  <span className="text-sm font-medium">
                    {printJob.status === "completed" ? "98%" : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Alignment</span>
                  <span className="text-sm font-medium">
                    {printJob.status === "completed" ? "Perfect" : "Pending"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Estimated Completion</span>
                  <span className="text-sm font-medium">
                    {printJob.jobMeta.deliveryDate
                      ? new Date(printJob.jobMeta.deliveryDate).toLocaleDateString()
                      : "Not specified"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}