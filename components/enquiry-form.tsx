"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppDispatch } from "@/hooks/hooks"
import { useClientSession } from "@/hooks/useClientSession"
import { createEnquiry } from "../app/features/enquiry/enquiryThunks"
import { ChallanGenerator } from "./ChallanGenerator"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Upload, FileText, Plus, User, Phone, Mail, Copy, FileDigit } from "lucide-react"
import { useToast } from "@/hooks/use-toast"


interface EnquiryFormProps {
  onBack: () => void
}

interface EnquiryItem {
  id: string
  date: string
  jobType: string
  description: string
  quantity: number
  amount: number
  status: string
}

export function EnquiryForm({ onBack }: EnquiryFormProps) {
  const dispatch = useAppDispatch()
  const { clientId, clientData, updateClientData, startNewEnquiry } = useClientSession()
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    email: "",
    jobType: "",
    description: "",
    size: "",
    quantity: "",
    urgency: "",
    deliveryDate: "",
    notes: "",
    value: "",
    source: "",
    paymentMode: "",
    depositAmount: "",
  })

  const [customSource, setCustomSource] = useState("")
  const [showCustomSource, setShowCustomSource] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [isNewClient, setIsNewClient] = useState(true)
  const [activeTab, setActiveTab] = useState("enquiry")
  const [clientEnquiries, setClientEnquiries] = useState<EnquiryItem[]>([])

  // Client data auto-fill effect
  useEffect(() => {
    if (clientData && isNewClient) {
      setFormData(prev => ({
        ...prev,
        customerName: clientData.customerName || "",
        phone: clientData.phone || "",
        email: clientData.email || ""
      }))
    }
  }, [clientData, isNewClient])

  // Load client enquiries from localStorage
  useEffect(() => {
    if (clientId) {
      const storedEnquiries = localStorage.getItem(`enquiries_${clientId}`)
      if (storedEnquiries) {
        setClientEnquiries(JSON.parse(storedEnquiries))
      }
    }
  }, [clientId])

  const handleInputChange = (field: string, value: string) => {
    if (field === "source") {
      if (value === "other") {
        setShowCustomSource(true)
        setFormData((prev) => ({ ...prev, source: "other" }))
      } else {
        setShowCustomSource(false)
        setFormData((prev) => ({ ...prev, source: value }))
      }
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const saveEnquiryToLocal = (enquiryData: any) => {
    const newEnquiry: EnquiryItem = {
      id: `ENQ${Date.now()}`,
      date: new Date().toLocaleDateString(),
      jobType: enquiryData.jobType,
      description: enquiryData.description,
      quantity: parseInt(enquiryData.quantity) || 0,
      amount: parseFloat(enquiryData.value) || 0,
      depositAmount: parseFloat(enquiryData.depositAmount) || 0,
      status: parseFloat(enquiryData.depositAmount) > 0 ? 'partially Paid' : 'pending'
    }

    const updatedEnquiries = [...clientEnquiries, newEnquiry]
    setClientEnquiries(updatedEnquiries)
    localStorage.setItem(`enquiries_${clientId}`, JSON.stringify(updatedEnquiries))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = new FormData();

      // Client ID add karo
      data.append("clientId", clientId);

      // ✅ Append text fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "source" && value === "other") {
          data.append("source", customSource);
        } else {
          data.append(key, value);
        }
      });

      // ✅ Append files
      files.forEach((file) => {
        data.append("files", file);
      });

      // Client data update karo
      updateClientData(formData);

      // Local storage mein save karo
      saveEnquiryToLocal(formData);

      await dispatch(createEnquiry(data)).unwrap();

      toast({
      title: "Success",
      description: "Enquiry submitted successfully",
    })
      // onBack();
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      alert("Something went wrong while submitting enquiry.");
    }
  };

  const handleAddAnotherEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append("clientId", clientId);

      Object.entries(formData).forEach(([key, value]) => {
        if (key === "source" && value === "other") {
          data.append("source", customSource);
        } else {
          data.append(key, value);
        }
      });

      files.forEach((file) => {
        data.append("files", file);
      });

      updateClientData(formData);
      saveEnquiryToLocal(formData);
      
      await dispatch(createEnquiry(data)).unwrap();

      // Form reset karo for next enquiry, but client details retain rahe
      setFormData(prev => ({
        ...prev,
        jobType: "",
        description: "",
        size: "",
        quantity: "",
        urgency: "",
        deliveryDate: "",
        notes: "",
        value: "",
        source: "",
        paymentMode: "",
        depositAmount: "",
      }))
      setFiles([])
      setCustomSource("")
      setShowCustomSource(false)

      alert("Enquiry submitted! You can add another enquiry for the same client.");
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      alert("Something went wrong while submitting enquiry.");
    }
  };

  const copyClientId = () => {
    navigator.clipboard.writeText(clientId);
    alert("Client ID copied to clipboard!");
  };

  const startNewClient = () => {
    localStorage.removeItem('currentClientId');
    localStorage.removeItem('clientData');
    localStorage.removeItem(`enquiries_${clientId}`);
    setIsNewClient(true);
    setClientEnquiries([]);
    setFormData({
      customerName: "",
      phone: "",
      email: "",
      jobType: "",
      description: "",
      size: "",
      quantity: "",
      urgency: "",
      deliveryDate: "",
      notes: "",
      value: "",
      source: "",
      paymentMode: "",
      depositAmount: "",
    });
    window.location.reload();
  };

  const handlePrintChallan = (challanId: string) => {
    console.log("Printing challan:", challanId);
    // Yahan aap actual print logic implement kar sakte hain
  }

  const handleDownloadChallan = (challanId: string) => {
    console.log("Downloading challan:", challanId);
    // Yahan aap PDF download logic implement kar sakte hain
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">New Enquiry</h1>
          <p className="text-muted-foreground">Create a new printing job enquiry</p>
        </div>

        {/* Client Info Badge */}
        {clientData && (
          <div className="flex items-center gap-3 bg-blue-50 px-4 py-2 rounded-lg border">
            <div className="text-right">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="cursor-pointer" onClick={copyClientId}>
                  ID: {clientId} <Copy className="h-3 w-3 ml-1" />
                </Badge>
                <span className="text-xs text-gray-500">
                  {clientEnquiries.length} enquiry(s)
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                {clientData.customerName && (
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" /> {clientData.customerName}
                  </span>
                )}
                {clientData.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {clientData.phone}
                  </span>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={startNewClient}>
              New Client
            </Button>
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="enquiry" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Enquiry
          </TabsTrigger>
          <TabsTrigger value="challan" className="flex items-center gap-2">
            <FileDigit className="h-4 w-4" />
            Generate Challan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="enquiry">
          <Card>
            <CardHeader>
              <CardTitle>Enquiry Details</CardTitle>
              <CardDescription>
                {clientData ?
                  `Adding enquiry for existing client (${clientData.customerName})` :
                  "Fill in the details for the new printing job"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Client Information Section */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Client Information {clientData && <Badge variant="secondary">Existing Client</Badge>}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customerName">Customer Name *</Label>
                      <Input
                        id="customerName"
                        value={formData.customerName}
                        onChange={(e) => handleInputChange("customerName", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                            {/* Rest of the form remains same */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <Label htmlFor="source">Source *</Label>
                                <Select value={formData.source} onValueChange={(value) => handleInputChange("source", value)}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select source" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="walk_in">Walk In</SelectItem>
                                    <SelectItem value="india_mart">India Mart</SelectItem>
                                    <SelectItem value="google">Google</SelectItem>
                                    <SelectItem value="just_dial">Just Dial</SelectItem>
                                    <SelectItem value="reference">Reference</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                
                              {/* Custom Source Input */}
                              {showCustomSource && (
                                <div className="space-y-2 md:col-span-2">
                                  <Label htmlFor="customSource">Custom Source *</Label>
                                  <Input
                                    id="customSource"
                                    placeholder="Please specify the source"
                                    value={customSource}
                                    onChange={(e) => setCustomSource(e.target.value)}
                                    required
                                  />
                                </div>
                              )}
                
                              <div className="space-y-2">
                                <Label htmlFor="jobType">Job Type *</Label>
                                <Select value={formData.jobType} onValueChange={(value) => handleInputChange("jobType", value)}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select job type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="business_cards">Business Cards</SelectItem>
                                    <SelectItem value="brochures">Brochures</SelectItem>
                                    <SelectItem value="banners">Banners</SelectItem>
                                    <SelectItem value="flyers">Flyers</SelectItem>
                                    <SelectItem value="posters">Posters</SelectItem>
                                    <SelectItem value="letterheads">Letterheads</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                
                              <div className="space-y-2">
                                <Label htmlFor="size">Size/Dimensions</Label>
                                <Input
                                  id="size"
                                  placeholder="e.g., A4, 3.5x2 inches"
                                  value={formData.size}
                                  onChange={(e) => handleInputChange("size", e.target.value)}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity *</Label>
                                <Input
                                  id="quantity"
                                  type="number"
                                  value={formData.quantity}
                                  onChange={(e) => handleInputChange("quantity", e.target.value)}
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="urgency">Urgency Level</Label>
                                <Select value={formData.urgency} onValueChange={(value) => handleInputChange("urgency", value)}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select urgency" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="deliveryDate">Delivery Date</Label>
                                <Input
                                  id="deliveryDate"
                                  type="date"
                                  value={formData.deliveryDate}
                                  onChange={(e) => handleInputChange("deliveryDate", e.target.value)}
                                />
                              </div>
                
                              {/* New Payment Fields */}
                              <div className="space-y-2">
                                <Label htmlFor="paymentMode">Payment Mode</Label>
                                <Select value={formData.paymentMode} onValueChange={(value) => handleInputChange("paymentMode", value)}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select payment mode" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="card">Card</SelectItem>
                                    <SelectItem value="upi">UPI</SelectItem>
                                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                    <SelectItem value="cheque">Cheque</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="depositAmount">Deposit Amount (₹)</Label>
                                <Input
                                  id="depositAmount"
                                  type="number"
                                  placeholder="0.00"
                                  value={formData.depositAmount}
                                  onChange={(e) => handleInputChange("depositAmount", e.target.value)}
                                />
                              </div>
                            </div>
                
                            <div className="space-y-2">
                              <Label htmlFor="value">Total Value (₹)</Label>
                              <Input
                                id="value"
                                type="number"
                                placeholder="0.00"
                                value={formData.value}
                                onChange={(e) => handleInputChange("value", e.target.value)}
                              />
                            </div>
                
                            <div className="space-y-2">
                              <Label htmlFor="description">Job Description *</Label>
                              <Textarea
                                id="description"
                                placeholder="Describe the printing job requirements in detail..."
                                value={formData.description}
                                onChange={(e) => handleInputChange("description", e.target.value)}
                                rows={4}
                                required
                              />
                            </div>
                
                            {/* File upload */}
                            <div className="space-y-2">
                              <Label>Design Files</Label>
                              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                <p className="text-sm text-gray-600 mb-2">Drag and drop your design files here, or click to browse</p>
                                <Input
                                  type="file"
                                  multiple
                                  accept=".pdf,.ai,.psd,.jpg,.jpeg,.png"
                                  onChange={handleFileChange}
                                  className="hidden"
                                  id="fileUpload"
                                />
                                <label htmlFor="fileUpload">
                                  <Button variant="outline" type="button" asChild>
                                    <span>
                                      <FileText className="h-4 w-4 mr-2" />
                                      Choose Files
                                    </span>
                                  </Button>
                                </label>
                                {files.length > 0 && (
                                  <p className="text-sm text-green-600 mt-2">{files.length} file(s) selected</p>
                                )}
                                <p className="text-xs text-gray-500 mt-2">
                                  Supported formats: PDF, AI, PSD, JPG, PNG (Max 10MB each)
                                </p>
                              </div>
                            </div>
                
                            <div className="space-y-2">
                              <Label htmlFor="notes">Additional Notes</Label>
                              <Textarea
                                id="notes"
                                placeholder="Any special instructions or requirements..."
                                value={formData.notes}
                                onChange={(e) => handleInputChange("notes", e.target.value)}
                                rows={3}
                              />
                            </div>

                {/* Buttons Section */}
                <div className="flex justify-end gap-4 pt-6 border-t">
                  <Button type="button" variant="outline" onClick={onBack}>
                    Cancel
                  </Button>
                  {clientData && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleAddAnotherEnquiry}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Another Enquiry
                    </Button>
                  )}
                  <Button type="submit">
                    {clientData ? 'Submit Enquiry' : 'Create Enquiry'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="challan">
          <ChallanGenerator
            clientId={clientId}
            clientName={formData.customerName || clientData?.customerName || ""}
            clientPhone={formData.phone || clientData?.phone || ""}
            enquiries={clientEnquiries}
            onPrint={handlePrintChallan}
            onDownload={handleDownloadChallan}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}