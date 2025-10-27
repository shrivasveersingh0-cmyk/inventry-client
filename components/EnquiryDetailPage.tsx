"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Download, Calendar, User, Phone, FileText, Clock, Edit, Receipt } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchEnquiryById } from "../app/features/enquiry/enquiryThunks"
import { useToast } from "@/hooks/use-toast"
import { setOnlyId, clearSelectedEnquiry } from "../app/features/enquiry/enquirySlice"
import { useEffect, useState } from "react"
import { format } from "date-fns"
import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import { ChallanGenerator } from "./ChallanGenerator" 

interface EnquiryDetailPageProps {
  enquiryId: string
  onNavigate: (page: string, enquiryId?: string) => void
  onBack: () => void
}

export function EnquiryDetailPage({ enquiryId, onNavigate, onBack }: EnquiryDetailPageProps) {
  const dispatch = useAppDispatch()
  const { toast } = useToast()
  const { selectedEnquiry, status, error } = useAppSelector((state) => state.enquiries)
  const [challanPdfUrl, setChallanPdfUrl] = useState<string | null>(null)
  const [showChallanPreview, setShowChallanPreview] = useState(false)

  useEffect(() => {
    if (enquiryId) {
      dispatch(fetchEnquiryById(enquiryId))
    }

    // Cleanup function to clear selected enquiry when component unmounts
    return () => {
      dispatch(clearSelectedEnquiry())
    }
  }, [dispatch, enquiryId])

  // Challan generate karne ke liye data prepare karein
  const getChallanData = () => {
    if (!selectedEnquiry) return null

    const challanItem = {
      id: selectedEnquiry._id,
      date: format(new Date(selectedEnquiry.createdAt), "dd/MM/yyyy"),
      jobType: selectedEnquiry.itemType?.replace("_", " ") || "Print Job",
      description: selectedEnquiry.notes || "Printing work",
      quantity: selectedEnquiry.quantity || 1,
      amount: selectedEnquiry.value || 0,
      depositAmount: selectedEnquiry.depositAmount || 0,
      status: selectedEnquiry.status
    }

    return {
      clientId: selectedEnquiry.enquiryId,
      clientName: selectedEnquiry.customerName,
      clientPhone: selectedEnquiry.phone,
      enquiries: [challanItem]
    }
  }

  const handleGenerateChallan = () => {
    setShowChallanPreview(true)
  }

  const handlePrintChallan = (challanId: string) => {
    toast({
      title: "Challan Printed",
      description: `Challan ${challanId} successfully printed`,
    })
  }

  const handleDownloadChallan = (challanId: string) => {
    toast({
      title: "Challan Downloaded",
      description: `Challan ${challanId} downloaded successfully`,
    })
  }

  const handleBackToDetails = () => {
    setShowChallanPreview(false)
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      new: "default",
      pending: "destructive",
      in_design: "default",
      ready_for_printing: "secondary",
      in_printing: "default",
      completed: "secondary",
      cancelled: "outline",
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const variants = {
      urgent: "destructive",
      high: "destructive",
      medium: "default",
      low: "secondary",
    } as const

    return <Badge variant={variants[priority as keyof typeof variants] || "default"}>{priority.toUpperCase()}</Badge>
  }

  const handleEditEnquiry = () => {
    if (selectedEnquiry) {
      dispatch(setOnlyId(selectedEnquiry._id))
      onNavigate("edit-enquiry-form")
    }
  }

  const BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""
  

  const handleDownloadFile = (fileUrl: string) => {
    const fullUrl = `${BASE_URL}${fileUrl}`
    const link = document.createElement('a')
    link.href = fullUrl
    link.target = '_blank'
    link.download = fileUrl.split('/').pop() || 'download'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleBack = () => {
    dispatch(clearSelectedEnquiry())
    onBack()
  }

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading enquiry details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to List
          </Button>
          <h1 className="text-3xl font-bold">Enquiry Details</h1>
        </div>
        <div className="text-center py-8">
          <p className="text-red-500">Error loading enquiry: {error}</p>
        </div>
      </div>
    )
  }

  if (!selectedEnquiry) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to List
          </Button>
          <h1 className="text-3xl font-bold">Enquiry Details</h1>
        </div>
        <div className="text-center py-8">
          <p>Enquiry not found</p>
        </div>
      </div>
    )
  }

  // Agar challan preview show ho raha hai
  if (showChallanPreview) {
    const challanData = getChallanData()
    
    if (!challanData) {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={handleBackToDetails} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Details
            </Button>
            <h1 className="text-3xl font-bold">Generate Challan</h1>
          </div>
          <div className="text-center py-8">
            <p>Error loading challan data</p>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBackToDetails} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Details
          </Button>
          <h1 className="text-3xl font-bold">Generate Challan</h1>
        </div>
        
        <ChallanGenerator
          clientId={challanData.clientId}
          clientName={challanData.clientName}
          clientPhone={challanData.clientPhone}
          enquiries={challanData.enquiries}
          onPrint={handlePrintChallan}
          onDownload={handleDownloadChallan}
        />
      </div>
    )
  }

  // Normal enquiry details view
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to List
        </Button>
        <h1 className="text-3xl font-bold">Enquiry Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Information */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{selectedEnquiry.customerName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Contact</p>
              <p className="font-medium flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {selectedEnquiry.phone}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Raised By</p>
              <p className="font-medium">
                {selectedEnquiry.raisedBy?.username} ({selectedEnquiry.raisedBy?.role})
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Order Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Order Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Enquiry ID</p>
                <p className="font-medium">{selectedEnquiry.enquiryId}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <div className="mt-1">{getStatusBadge(selectedEnquiry.status)}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Item Type</p>
                <p className="font-medium">{selectedEnquiry.itemType?.replace("_", " ") || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Priority</p>
                <div className="mt-1">{getPriorityBadge(selectedEnquiry.urgency)}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Size</p>
                <p className="font-medium">{selectedEnquiry.size}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Quantity</p>
                <p className="font-medium">{selectedEnquiry.quantity}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="font-medium">{selectedEnquiry.value}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Source</p>
                <p className="font-medium">{selectedEnquiry.source}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Mode</p>
                <p className="font-medium">{selectedEnquiry.paymentMode}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Deposit</p>
                <p className="font-medium">{selectedEnquiry.depositAmount}</p>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Notes</p>
              <p className="font-medium">{selectedEnquiry.notes || "No notes provided"}</p>
            </div>
          </CardContent>
        </Card>

        {/* Timeline and Files */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Timeline & Files
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Created At</p>
                <p className="font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {format(new Date(selectedEnquiry.createdAt), "PPP pp")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Delivery Date</p>
                <p className="font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(selectedEnquiry.deliveryDate), "PPP")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Updated</p>
                <p className="font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {format(new Date(selectedEnquiry.updatedAt), "PPP pp")}
                </p>
              </div>
            </div>

            {selectedEnquiry.fileUrl && selectedEnquiry.fileUrl.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Attached Files</p>
                <div className="flex flex-wrap gap-4">
                  {selectedEnquiry.fileUrl.map((file, index) => {
                    const fullUrl = `${BASE_URL}${file}`
                    const fileName = file.split("/").pop() || `File ${index + 1}`
                    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(file)

                    return (
                      <div key={index} className="flex flex-col items-center gap-2">
                        {isImage ? (
                          <img
                            src={fullUrl}
                            alt={fileName}
                            className="w-32 h-32 object-cover rounded-lg border cursor-pointer hover:scale-105 transition"
                            onClick={() => window.open(fullUrl, "_blank")}
                          />
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleDownloadFile(file)}
                          >
                            <Download className="h-4 w-4" />
                            {fileName}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs"
                          onClick={() => handleDownloadFile(file)}
                        >
                          Download
                        </Button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={handleBack}>
          Back to List
        </Button>
        <Button 
          onClick={handleGenerateChallan} 
          className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
        >
          <Receipt className="h-4 w-4" />
          Generate Challan
        </Button>
        <Button onClick={handleEditEnquiry} className="flex items-center gap-2">
          <Edit className="h-4 w-4" />
          Edit Enquiry
        </Button>
      </div>
    </div>
  )
}