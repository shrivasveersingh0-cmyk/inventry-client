// components/edit-enquiry-form.tsx
"use client"

import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { updateEnquiry, fetchEnquiryById } from "../app/features/enquiry/enquiryThunks"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Upload, FileText, Trash } from "lucide-react"
import { useToast } from "@/hooks/use-toast"


// import {toast} from "react-toastify"
interface EditEnquiryFormProps {
  onBack: () => void
  onNavigate?: (page: string) => void
}
export function EditEnquiryForm({ onBack, onNavigate }: EditEnquiryFormProps                ) {
  const dispatch = useAppDispatch()
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()
  const enquiry = useAppSelector((state) => state.enquiries.OnlyId)
  const enquiryId = enquiry
   

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    email: "",
    itemType: "",
    description: "",
    size: "",
    quantity: "",
    urgency: "",
    deliveryDate: "",
    notes: "",
  })
console.log("FormData after set:", formData);

  const [files, setFiles] = useState<File[]>([])
  const [existingFiles, setExistingFiles] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

 useEffect(() => {
  if (enquiryId) {
    const loadEnquiryData = async () => {
      try {
        const response = await dispatch(fetchEnquiryById(enquiryId)).unwrap()
        console.log(response, "response");
        
        const enquiry = response.enquiry  // <-- yaha se actual enquiry milega

        console.log(enquiry, "enquiry")

        setFormData({
          customerName: enquiry.customerName,
          phone: enquiry.phone,
          email: enquiry.email,
          itemType: enquiry.itemType,
          description: enquiry.description,
          size: enquiry.size,
          quantity: enquiry.quantity.toString(),
          urgency: enquiry.urgency,
          deliveryDate: enquiry.deliveryDate ? enquiry.deliveryDate.split("T")[0] : "",
          notes: enquiry.notes,
        })

        setExistingFiles(enquiry.fileUrl || [])
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load enquiry data",
          variant: "destructive",
        })
        router.back()
      } finally {
        setIsLoading(false)
      }
    }
    loadEnquiryData()
  } else {
    toast({
      title: "Error",
      description: "No enquiry ID provided",
      variant: "destructive",
    })
    router.back()
  }
}, [enquiryId, dispatch, router, toast])


  console.log("FormData after set:", formData);


  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleRemoveExistingFile = (index: number) => {
    setExistingFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const data = new FormData()

      // Append text fields
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value)
      })

      // Append new files
      files.forEach((file) => {
        data.append("files", file)
      })

      // Append existing files that haven't been removed
      existingFiles.forEach((fileUrl) => {
        data.append("existingFiles", fileUrl)
      })

      await dispatch(updateEnquiry({ 
        id: enquiryId!, 
        updates: data 
      })).unwrap()
      
      toast({
        title: "Success",
        description: "Enquiry updated successfully",
      })
      onBack()
       if (onNavigate) {
      onNavigate("dashboard")
    }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update enquiry",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading enquiry data...</div>
  }
 


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Enquiry</h1>
          <p className="text-muted-foreground">Update the printing job enquiry</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enquiry Details</CardTitle>
          <CardDescription>Update the details for this printing job</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <div className="space-y-2">
                <Label htmlFor="itemType">Job Type *</Label>
                <Select 
                  value={formData.itemType} 
                  onValueChange={(value) => handleInputChange("itemType", value)}
                  required
                >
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
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => handleInputChange("quantity", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="urgency">Urgency Level</Label>
                <Select 
                  value={formData.urgency} 
                  onValueChange={(value) => handleInputChange("urgency", value)}
                >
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

            <div className="space-y-2">
              <Label>Design Files</Label>
              
              {existingFiles.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium mb-2">Existing Files:</h4>
                  <div className="space-y-2">
                    {existingFiles.map((fileUrl, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 mr-2" />
                          <span className="text-sm truncate max-w-xs">
                            {fileUrl.split('/').pop()}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveExistingFile(index)}
                        >
                          <Trash className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-sm text-gray-600 mb-2">
                  Drag and drop additional design files here, or click to browse
                </p>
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
                      Add Files
                    </span>
                  </Button>
                </label>
                
                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="text-sm font-medium">New Files to Upload:</h4>
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 mr-2" />
                          <span className="text-sm truncate max-w-xs">
                            {file.name}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFile(index)}
                        >
                          <Trash className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ))}
                  </div>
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

            <div className="flex justify-end gap-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => router.back()}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "Updating..." : "Update Enquiry"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}