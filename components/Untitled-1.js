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

  const BASE_URL = "http://localhost:5000"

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

  // Challan Generation Functions
  const generateChallan = () => {
  if (!selectedEnquiry) {
    toast({
      title: "Error",
      description: "No enquiry selected",
      variant: "destructive",
    })
    return
  }

  try {
    const doc = new jsPDF()

    // ==============================
    // Company Header
    // ==============================
    // In future, you can set background color here
    // Example: doc.setFillColor(59, 130, 246); doc.rect(0, 0, 210, 45, 'F');
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(20)
    doc.text('CHALLAN / INVOICE', 105, 20, { align: 'center' })
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    doc.text('Professional Printing Services', 105, 28, { align: 'center' })
    doc.text('123 Business Street, City - 123456', 105, 34, { align: 'center' })

    // ==============================
    // Challan Number and Date
    // ==============================
    const challanNumber = `CH-${selectedEnquiry.enquiryId}-${Date.now().toString().slice(-4)}`
    const currentDate = new Date().toLocaleDateString('en-IN')

    doc.setFontSize(10)
    doc.text(`Challan No: ${challanNumber}`, 15, 55)
    doc.text(`Date: ${currentDate}`, 15, 62)
    doc.text(`Enquiry ID: ${selectedEnquiry.enquiryId}`, 150, 55)
    doc.text(`Status: ${selectedEnquiry.status.toUpperCase()}`, 150, 62)

    // Line separator
    doc.setDrawColor(200, 200, 200)
    doc.line(15, 70, 195, 70)

    // ==============================
    // Customer Information Table
    // ==============================
    const customerInfo = [
      ['Customer Name:', selectedEnquiry.customerName],
      ['Contact No:', selectedEnquiry.phone],
      ['Raised By:', `${selectedEnquiry.raisedBy?.username || 'N/A'} (${selectedEnquiry.raisedBy?.role || 'N/A'})`],
    ]

    ;(doc as any).autoTable({
      startY: 75,
      head: [['Customer Information', '']],
      body: customerInfo,
      theme: 'grid',
      headStyles: {
        // Future: Add color like fillColor: [75,85,99], textColor: 255
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 10,
        cellPadding: 3
      },
      margin: { left: 15, right: 15 }
    })

    // ==============================
    // Order Details Table
    // ==============================
    const orderDetails = [
      ['Item Type:', selectedEnquiry.itemType?.replace('_', ' ').toUpperCase() || 'N/A'],
      ['Size:', selectedEnquiry.size || 'N/A'],
      ['Quantity:', selectedEnquiry.quantity?.toString() || 'N/A'],
      ['Estimated Cost:', `Rs. ${selectedEnquiry.value || '0'}`],
      ['Priority:', selectedEnquiry.urgency?.toUpperCase() || 'N/A'],
      ['Source:', selectedEnquiry.source || 'N/A'],
      ['Delivery Date:', selectedEnquiry.deliveryDate ? format(new Date(selectedEnquiry.deliveryDate), 'dd/MM/yyyy') : 'N/A'],
    ]

    ;(doc as any).autoTable({
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Order Details', '']],
      body: orderDetails,
      theme: 'grid',
      headStyles: {
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 10,
        cellPadding: 3
      },
      margin: { left: 15, right: 15 }
    })

    // ==============================
    // Notes Section (Optional)
    // ==============================
    if (selectedEnquiry.notes) {
      ;(doc as any).autoTable({
        startY: (doc as any).lastAutoTable.finalY + 10,
        head: [['Additional Notes & Specifications']],
        body: [[selectedEnquiry.notes]],
        theme: 'grid',
        headStyles: {
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 9,
          cellPadding: 4,
          cellWidth: 'wrap'
        },
        margin: { left: 15, right: 15 }
      })
    }

    // ==============================
    // Terms & Conditions
    // ==============================
    const termsY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 15 : 170
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Terms & Conditions:', 15, termsY)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    const terms = [
      '1. All designs and artwork are subject to customer approval before printing.',
      '2. Payment must be made within 15 days from the date of invoice.',
      '3. Late payments will attract interest @18% per annum.',
      '4. Goods once printed cannot be returned or exchanged.',
      '5. Company is not responsible for errors in customer-provided content.',
      '6. Delivery dates are estimates and may vary based on workload.',
    ]

    let currentY = termsY + 6
    terms.forEach(term => {
      if (currentY < 270) {
        doc.text(term, 18, currentY)
        currentY += 4
      }
    })

    // ==============================
    // Payment Summary
    // ==============================
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Payment Summary:', 120, termsY)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    let paymentY = termsY + 6

    const subtotal = selectedEnquiry.value ? parseFloat(selectedEnquiry.value) : 0
    const gst = subtotal * 0.18
    const total = subtotal + gst

    doc.text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, 123, paymentY)
    paymentY += 5
    doc.text(`GST (18%): Rs. ${gst.toFixed(2)}`, 123, paymentY)
    paymentY += 5
    doc.setFont('helvetica', 'bold')
    doc.text(`Total Amount: Rs. ${total.toFixed(2)}`, 123, paymentY)

    // ==============================
    // Footer
    // ==============================
    const footerY = 280
    doc.setDrawColor(200, 200, 200)
    doc.line(15, footerY, 195, footerY)
    doc.setFontSize(7)
    doc.setTextColor(128, 128, 128)
    doc.setFont('helvetica', 'normal')
    doc.text('This is a computer generated challan. No signature required.', 105, footerY + 5, { align: 'center' })
    doc.text('Thank you for your business!', 105, footerY + 10, { align: 'center' })

    // ==============================
    // Generate PDF Preview
    // ==============================
    const pdfBlob = doc.output('blob')
    const pdfUrl = URL.createObjectURL(pdfBlob)
    setChallanPdfUrl(pdfUrl)
    setShowChallanPreview(true)

    toast({
      title: "Success",
      description: "Challan generated successfully",
    })
  } catch (error) {
    console.error('Error generating challan:', error)
    toast({
      title: "Error",
      description: "Failed to generate challan",
      variant: "destructive",
    })
  }
}


  const downloadChallan = () => {
    if (challanPdfUrl && selectedEnquiry) {
      const link = document.createElement('a')
      link.href = challanPdfUrl
      link.download = `Challan-${selectedEnquiry.enquiryId}-${Date.now()}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast({
        title: "Success",
        description: "Challan downloaded successfully",
      })
    }
  }

  const closeChallanPreview = () => {
    setShowChallanPreview(false)
    if (challanPdfUrl) {
      URL.revokeObjectURL(challanPdfUrl)
      setChallanPdfUrl(null)
    }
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
                <p className="text-sm text-muted-foreground">Value</p>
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
          onClick={generateChallan} 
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

      {/* Challan Preview Modal */}
      {showChallanPreview && challanPdfUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-bold">Challan Preview</h2>
              <div className="flex gap-2">
                <Button
                  onClick={downloadChallan}
                  className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={closeChallanPreview}
                >
                  Close
                </Button>
              </div>
            </div>
            <div className="flex-1">
              <iframe
                src={challanPdfUrl}
                className="w-full h-full"
                title="Challan Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}