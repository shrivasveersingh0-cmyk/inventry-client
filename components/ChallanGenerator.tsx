"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Download, FileText, Printer, Copy, IndianRupee } from "lucide-react"

interface ChallanItem {
  id: string
  date: string
  jobType: string
  description: string
  quantity: number
  amount: number
  depositAmount: number // New field for deposit amount
  status: string
}

interface ChallanGeneratorProps {
  clientId: string
  clientName: string
  clientPhone: string
  enquiries: ChallanItem[]
  onPrint?: (challanId: string) => void
  onDownload?: (challanId: string) => void
}

export function ChallanGenerator({ 
  clientId, 
  clientName, 
  clientPhone, 
  enquiries, 
  onPrint, 
  onDownload 
}: ChallanGeneratorProps) {
  const totalAmount = enquiries.reduce((sum, item) => sum + item.amount, 0)
  const totalDepositAmount = enquiries.reduce((sum, item) => sum + (item.depositAmount || 0), 0)
  const pendingAmount = totalAmount - totalDepositAmount

  const generateChallan = (challanId: string) => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const challanHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Challan - ${challanId}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
          .company-info { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          .client-info { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
          .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .table th, .table td { border: 1px solid #000; padding: 10px; text-align: left; }
          .table th { background-color: #f0f0f0; font-weight: bold; }
          .summary { margin-top: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; background-color: #f8f9fa; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
          .signature { margin-top: 60px; display: flex; justify-content: space-between; }
          .amount-highlight { font-weight: bold; color: #dc2626; }
          .amount-paid { font-weight: bold; color: #16a34a; }
          .amount-pending { font-weight: bold; color: #ea580c; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 style="color: #1e40af; margin-bottom: 5px;">PRINTKAARI</h1>
          <h2 style="margin: 0; color: #333;">CHALLAN / RECEIPT</h2>
          <p style="margin: 5px 0; font-size: 14px;">Challan No: <strong>${challanId}</strong> | Date: ${new Date().toLocaleDateString('en-IN')}</p>
        </div>
        
        <div class="company-info">
          <h3 style="margin: 0 0 10px 0; color: #1e40af;">Printkaari</h3>
          <p style="margin: 2px 0; font-size: 13px;">CHandrika Housing Society, 121/31 Prathvi Complex</p>
          <p style="margin: 2px 0; font-size: 13px;">Bawadiya Kalana, Bhopal,  Madhya Pradesh - 462039</p>
          <p style="margin: 2px 0; font-size: 13px;">Phone: 07554912222 | Email: printkaari@gmail.com</p>
        </div>

        <div class="client-info">
          <h3 style="margin: 0 0 10px 0; color: #333;">Client Details:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 5px; border: none;"><strong>Client ID:</strong> ${clientId}</td>
              <td style="padding: 5px; border: none;"><strong>Name:</strong> ${clientName}</td>
            </tr>
            <tr>
              <td style="padding: 5px; border: none;"><strong>Phone:</strong> ${clientPhone}</td>
              <td style="padding: 5px; border: none;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</td>
            </tr>
          </table>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Job Type</th>
              <th>Quantity</th>
              <th>Total Amount (₹)</th>
              <th>Deposit Amount (₹)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${enquiries.map((item, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${item.jobType}</td>
                <td>${item.quantity}</td>
                <td>₹${item.amount.toFixed(2)}</td>
                <td>₹${(item.depositAmount || 0).toFixed(2)}</td>
                <td>${item.status.toUpperCase()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="summary">
          <h3 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 5px;">Payment Summary:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border: none; text-align: right;"><strong>Total Amount:</strong></td>
              <td style="padding: 8px; border: none; width: 150px;" class="amount-highlight">₹${totalAmount.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: none; text-align: right;"><strong>Total Deposit Received:</strong></td>
              <td style="padding: 8px; border: none;" class="amount-paid">₹${totalDepositAmount.toFixed(2)}</td>
            </tr>
            <tr style="border-top: 2px solid #000;">
              <td style="padding: 8px; border: none; text-align: right;"><strong>Pending Amount:</strong></td>
              <td style="padding: 8px; border: none;" class="amount-pending">₹${pendingAmount.toFixed(2)}</td>
            </tr>
          </table>
        </div>

        <div class="signature">
          <div style="text-align: center;">
            <p style="margin-bottom: 40px;">___________________</p>
            <p><strong>Client Signature</strong></p>
            <p style="font-size: 12px; margin-top: 5px;">Name: ${clientName}</p>
          </div>
          <div style="text-align: center;">
            <p style="margin-bottom: 40px;">___________________</p>
            <p><strong>Authorized Signature</strong></p>
            <p style="font-size: 12px; margin-top: 5px;">For Printkaari</p>
          </div>
        </div>

        <div class="footer">
          <p><strong>Thank you for your business!</strong></p>
          <p>Generated on: ${new Date().toLocaleString('en-IN')}</p>
        </div>
      </body>
      </html>
    `

    printWindow.document.write(challanHTML)
    printWindow.document.close()
    
    // Auto print
    setTimeout(() => {
      printWindow.print()
    }, 500)
    
    if (onPrint) {
      onPrint(challanId)
    }
  }

  const downloadChallan = (challanId: string) => {
    generateChallan(challanId)
    if (onDownload) {
      onDownload(challanId)
    }
  }

  const copyChallanNumber = () => {
    const challanId = `CH${Date.now()}`
    navigator.clipboard.writeText(challanId)
    alert("Challan number copied to clipboard!")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Generate Challan
        </CardTitle>
        <CardDescription>
          Create and print challan for client enquiries with deposit details
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Challan Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-blue-50 p-4 rounded-lg border">
            <p className="text-sm text-blue-600 font-medium">Total Enquiries</p>
            <p className="text-2xl font-bold text-blue-700">{enquiries.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border">
            <p className="text-sm text-green-600 font-medium">Total Amount</p>
            <p className="text-2xl font-bold text-green-700 flex items-center gap-1">
              <IndianRupee className="h-5 w-5" />
              {totalAmount.toFixed(2)}
            </p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border">
            <p className="text-sm text-purple-600 font-medium">Deposit Received</p>
            <p className="text-2xl font-bold text-purple-700 flex items-center gap-1">
              <IndianRupee className="h-5 w-5" />
              {totalDepositAmount.toFixed(2)}
            </p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg border">
            <p className="text-sm text-orange-600 font-medium">Pending Amount</p>
            <p className="text-2xl font-bold text-orange-700 flex items-center gap-1">
              <IndianRupee className="h-5 w-5" />
              {pendingAmount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Enquiries List */}
        {enquiries.length > 0 ? (
          <div className="space-y-3">
            <h4 className="font-semibold text-lg">Enquiries for Challan:</h4>
            {enquiries.map((enquiry, index) => (
              <div key={enquiry.id} className="flex justify-between items-start p-4 border rounded-lg bg-white shadow-sm">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-lg">{enquiry.jobType}</span>
                    <Badge variant={
                      enquiry.status === 'paid' ? 'default' : 
                      enquiry.status === 'partially_paid' ? 'secondary' : 'destructive'
                    }>
                      {enquiry.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{enquiry.description}</p>
                  <div className="flex gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <strong>Qty:</strong> {enquiry.quantity}
                    </span>
                    <span className="flex items-center gap-1 text-green-600">
                      <IndianRupee className="h-3 w-3" />
                      <strong>Total:</strong> {enquiry.amount.toFixed(2)}
                    </span>
                    <span className="flex items-center gap-1 text-purple-600">
                      <IndianRupee className="h-3 w-3" />
                      <strong>Deposit:</strong> {(enquiry.depositAmount || 0).toFixed(2)}
                    </span>
                    <span className="flex items-center gap-1 text-orange-600">
                      <IndianRupee className="h-3 w-3" />
                      <strong>Pending:</strong> {(enquiry.amount - (enquiry.depositAmount || 0)).toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="text-right text-sm text-gray-500">
                  {enquiry.date}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
            <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">No enquiries available for challan generation</p>
            <p className="text-sm text-gray-400 mt-2">Create some enquiries first to generate challan</p>
          </div>
        )}

        {/* Action Buttons */}
        {enquiries.length > 0 && (
          <div className="flex gap-3 pt-6 border-t">
            <Button
              onClick={() => generateChallan(`CH${Date.now()}`)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" />
              Print Challan
            </Button>
            {/* <Button
              variant="outline"
              onClick={() => downloadChallan(`CH${Date.now()}`)}
              className="flex items-center gap-2 border-green-200 text-green-700 hover:bg-green-50"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </Button> */}
            <Button
              variant="secondary"
              onClick={copyChallanNumber}
              className="flex items-center gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy Challan No
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}