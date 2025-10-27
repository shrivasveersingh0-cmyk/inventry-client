"use client"

import { useState, useEffect } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchDesignJobById, uploadDraft, updateDesignStatus, addCommentToDesign } from "../app/features/design/designThunks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Upload, Send, Check, MessageCircle, Download, Eye, FileText } from "lucide-react"
import { Input } from "@/components/ui/input"
import { toast } from 'react-toastify';
import { format } from "date-fns"

interface DesignJobPageProps {
  onBack: () => void
  jobId: string
}

export function DesignJobPage({ onBack, jobId }: DesignJobPageProps) {
  const dispatch = useAppDispatch()
  const { selectedDesign, status, error } = useAppSelector((state) => state.designs)
  console.log(selectedDesign, "selectedDesign");

  const [comment, setComment] = useState("")
  const [isUploading, setIsUploading] = useState(false)


  useEffect(() => {
    if (jobId) {
      dispatch(fetchDesignJobById(jobId))
    }
  }, [dispatch, jobId])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    setIsUploading(true)

    try {
      await dispatch(uploadDraft({ id: jobId, file })).unwrap()
      toast({
        title: "Success",
        description: "Design file uploaded successfully",
      })
      dispatch(fetchDesignJobById(jobId))
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload design file",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      e.target.value = "" // Reset file input
    }
  }

  const handleSendForApproval = async () => {
    try {
      await dispatch(updateDesignStatus({ id: jobId, status: "shared_for_approval" })).unwrap()
      toast({
        title: "Success",
        description: "Design sent for client approval",
      })
      dispatch(fetchDesignJobById(jobId))
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send for approval",
        variant: "destructive",
      })
    }
  }

  const handleMarkApproved = async () => {
    try {
      await dispatch(updateDesignStatus({ id: jobId, status: "approved" })).unwrap()
      toast({
        title: "Success",
        description: "Design marked as approved",
      })
      dispatch(fetchDesignJobById(jobId))
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark as approved",
        variant: "destructive",
      })
    }
  }

  const handleMarkReady = async () => {
    try {
      await dispatch(updateDesignStatus({ id: jobId, status: "ready_for_printing" })).unwrap()
      toast({
        title: "Success",
        description: "Design marked as ready for production",
      })
      dispatch(fetchDesignJobById(jobId))
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark as ready",
        variant: "destructive",
      })
    }
  }

  const handleAddComment = async () => {
    if (!comment.trim()) return

    try {
      await dispatch(addCommentToDesign({ id: jobId, comment })).unwrap()
      setComment("")
      toast({
        title: "Success",
        description: "Comment added successfully",
      })
      dispatch(fetchDesignJobById(jobId))
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      })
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground">Loading design job details...</p>
        </div>
      </div>
    )
  }

  if (error || !selectedDesign) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Design Job Details</h1>
            <p className="text-muted-foreground">Error loading design job</p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-6">
              <p className="text-red-500">{error || "Design job not found"}</p>
              <Button onClick={onBack} className="mt-4">
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Design Job Details</h1>
          <p className="text-muted-foreground">Manage design projects and client feedback</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Job Details - {selectedDesign._id}</CardTitle>
                  <CardDescription>Enquiry: {selectedDesign.enquiryId}</CardDescription>
                </div>
                {getStatusBadge(selectedDesign.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Customer</Label>
                  <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.customerName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Type</Label>
                  <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.itemType}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Size</Label>
                  <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.size}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Quantity</Label>
                  <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.quantity}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Deadline</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedDesign.enquiry?.deliveryDate ? formatDate(selectedDesign.enquiry.deliveryDate) : 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Priority</Label>
                  <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.priority || 'Standard'}</p>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.description || 'No description provided'}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Total Amount</Label>
                <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.value || 'No value provided'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Original Client Files Section */}
          <Card>
            <CardHeader>
              <CardTitle>Original Client Files</CardTitle>
              <CardDescription>Files provided by the client for this design job</CardDescription>
            </CardHeader>


            <CardContent>
              {selectedDesign.enquiry?.fileUrl && selectedDesign.enquiry.fileUrl.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedDesign.enquiry.fileUrl.map((fileUrl, index) => {
                    const fileName = fileUrl.split("/").pop() || `client-file-${index + 1}`
                    const fullUrl = `${API_BASE_URL}${fileUrl}`
                    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName)

                    return (
                      <div
                        key={index}
                        className="flex flex-col items-center gap-3 border rounded-lg p-3 shadow-sm"
                      >
                        {/* Agar image hai to preview dikhao */}
                        {isImage ? (
                          <img
                            src={fullUrl}
                            alt={fileName}
                            className="w-full max-h-48 object-contain rounded-lg cursor-pointer hover:scale-105 transition"
                            onClick={() => window.open(fullUrl, "_blank")}
                          />
                        ) : (
                          /* Agar image nahi hai to icon + name */
                          <div className="flex items-center gap-2 w-full">
                            <div className="p-2 bg-blue-100 rounded">
                              <FileText className="h-4 w-4 text-blue-600" />
                            </div>
                            <span className="text-sm font-medium truncate">{fileName}</span>
                          </div>
                        )}

                        {/* View & Download buttons */}
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <a href={fullUrl} target="_blank" rel="noopener noreferrer">
                              <Eye className="h-4 w-4" />
                            </a>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement("a")
                              link.href = fullUrl
                              link.download = fileName
                              link.click()
                            }}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No client files provided
                </p>
              )}
            </CardContent>


          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Design Files</CardTitle>
              <CardDescription>Design drafts created by the design team</CardDescription>
            </CardHeader>
           <CardContent>
  <div className="space-y-4">
    {selectedDesign.draftUrls && selectedDesign.draftUrls.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {selectedDesign.draftUrls.map((file, index) => {
          const fileName = file.url.split("/").pop() || `draft-${index + 1}`
          const fullUrl = `${API_BASE_URL}${file.url}`
          const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName)

          return (
            <div
              key={file._id || index}
              className="flex flex-col items-center gap-3 border rounded-lg p-3 shadow-sm"
            >
              {/* Agar image hai to preview dikhao */}
              {isImage ? (
                <img
                  src={fullUrl}
                  alt={fileName}
                  className="w-full max-h-48 object-contain rounded-lg cursor-pointer hover:scale-105 transition"
                  onClick={() => window.open(fullUrl, "_blank")}
                />
              ) : (
                <div className="flex items-center gap-2 w-full">
                  <div className="p-2 bg-blue-100 rounded">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium truncate">{fileName}</span>
                </div>
              )}

              {/* View & Download buttons */}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <a href={fullUrl} target="_blank" rel="noopener noreferrer">
                    <Eye className="h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const link = document.createElement("a")
                    link.href = fullUrl
                    link.download = fileName
                    link.click()
                  }}
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    ) : (
      <p className="text-muted-foreground text-center py-4">
        No design files uploaded yet
      </p>
    )}

    {/* Upload section unchanged */}
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
      <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
      <p className="text-sm text-gray-600 mb-2">Upload new design version</p>

      {/* Hidden file input */}
      <input
        type="file"
        id="design-upload"
        className="hidden"
        onChange={handleFileUpload}
        accept=".jpg,.jpeg,.png,.pdf,.ai,.psd,.eps"
        disabled={isUploading}
      />

      {/* Button that manually triggers input */}
      <Button
        disabled={isUploading}
        onClick={() => document.getElementById("design-upload")?.click()}
      >
        {isUploading ? "Uploading..." : (
          <>
            <Upload className="h-4 w-4 mr-2" />
            Choose Files
          </>
        )}
      </Button>
    </div>
  </div>
</CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments & Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedDesign.comments && selectedDesign.comments.length > 0 ? (
                  selectedDesign.comments.map((comment) => (
                    <div key={comment._id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="p-2 bg-blue-600 rounded-full h-8 w-8 flex items-center justify-center">
                        <MessageCircle className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{comment.by?.username || 'Unknown User'}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.date).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{comment.message}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">No comments yet</p>
                )}

                <div className="space-y-3">
                  <Textarea
                    placeholder="Add a comment or feedback..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                  />
                  <Button onClick={handleAddComment} disabled={!comment.trim()}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Add Comment
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedDesign.status === "pending" && (
                <Button className="w-full" onClick={handleSendForApproval}>
                  <Send className="h-4 w-4 mr-2" />
                  Send for Approval
                </Button>
              )}
              {selectedDesign.status === "in_progress" && (
                <Button className="w-full" onClick={handleSendForApproval}>
                  <Send className="h-4 w-4 mr-2" />
                  Send for Client Approval
                </Button>
              )}

              {selectedDesign.status === "shared_for_approval" && (
                <Button className="w-full" onClick={handleMarkApproved}>
                  <Check className="h-4 w-4 mr-2" />
                  Mark as Approved
                </Button>
              )}

              {selectedDesign.status === "approved" && (
                <Button className="w-full" onClick={handleMarkReady}>
                  <Check className="h-4 w-4 mr-2" />
                  Mark as Ready for Production
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Project Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-medium">Job Created</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(selectedDesign.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {selectedDesign.statusHistory && selectedDesign.statusHistory.map((historyItem, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className={`w-3 h-3 ${historyItem.status === "pending" ? "bg-red-500" :
                      historyItem.status === "in_progress" ? "bg-blue-500" :
                        historyItem.status === "shared_for_approval" ? "bg-yellow-500" :
                          historyItem.status === "approved" ? "bg-green-500" :
                            historyItem.status === "ready_for_printing" ? "bg-purple-500" : "bg-gray-300"
                      } rounded-full`}></div>
                    <div>
                      <p className="text-sm font-medium">{historyItem.status.replace("_", " ").toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(historyItem.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}

                {["pending", "shared_for_approval", "approved", "ready_for_printing"].includes(selectedDesign.status) && (
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 ${selectedDesign.status === "pending" ? "bg-red-500" :
                      selectedDesign.status === "shared_for_approval" ? "bg-yellow-500" :
                        selectedDesign.status === "approved" ? "bg-green-500" :
                          selectedDesign.status === "ready_for_printing" ? "bg-purple-500" : "bg-gray-300"
                      } rounded-full`}></div>
                    <div>
                      <p className="text-sm font-medium">{selectedDesign.status.replace("_", " ").toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">Current Status</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <Label className="text-sm font-medium">Name</Label>
                <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.customerName}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Contact</Label>
                <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.phone}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Email</Label>
                <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.email}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Company</Label>
                <p className="text-sm text-muted-foreground">{selectedDesign.enquiry?.companyName || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}