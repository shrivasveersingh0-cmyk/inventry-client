"use client"

import { useState, useEffect } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchDesignJobs  } from "../app/features/design/designThunks"
import {  assignPrintJob } from "../app/features/print/printThunks"
import { fetchOperators } from "../app/features/auth/authThunks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, User, Calendar, Mail, Phone, Building, Clock, CheckCircle, AlertCircle, FileText, MessageCircle, Search, Filter, Users, Store, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface AssignOperatorPageProps {
  onBack: () => void
}

export function AssignOperatorPage({ onBack }: AssignOperatorPageProps) {
  const dispatch = useAppDispatch()
  const { designs, status: designStatus, error: designError } = useAppSelector((state) => state.designs)
  const { operators, status: operatorStatus } = useAppSelector((state) => state.auth)
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null)
  const [selectedOperator, setSelectedOperator] = useState<string>("")
  const [note, setNote] = useState("")
  const [isAssigning, setIsAssigning] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredDesigns, setFilteredDesigns] = useState(designs)
  const { toast } = useToast()

  useEffect(() => {
    dispatch(fetchDesignJobs("ready_for_printing"))
    dispatch(fetchOperators())
  }, [dispatch])

  useEffect(() => {
    let result = designs
    
    if (searchTerm) {
      result = result.filter(design => 
        design.enquiry?.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        design.enquiry?.itemType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        design._id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    setFilteredDesigns(result)
  }, [designs, searchTerm])

  const handleAssignOperator = async (designId: string) => {
    if (!selectedOperator) {
      toast({
        title: "Error",
        description: "Please select an operator or vendor first",
        variant: "destructive",
      })
      return
    }

    setIsAssigning(true)
    try {
      await dispatch(assignPrintJob({
        designId,
        operatorId: selectedOperator,
        note
      })).unwrap()

      toast({
        title: "Success",
        description: "Print job assigned successfully",
      })
      
      // Reset selections
      setSelectedDesign(null)
      setSelectedOperator("")
      setNote("")
      
      // Refresh the designs list
      dispatch(fetchDesignJobs("ready_for_printing"))
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to assign print job",
        variant: "destructive",
      })
    } finally {
      setIsAssigning(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "destructive",
      in_progress: "default",
      shared_for_approval: "secondary",
      approved: "secondary",
      ready_for_printing: "success",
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  if (designStatus === "loading") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Assign Print Job</h1>
            <p className="text-muted-foreground">Assign operators or vendors to ready designs</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>  
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-64 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (designError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Assign Print Job</h1>
            <p className="text-muted-foreground">Assign operators or vendors to ready designs</p>
          </div>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-6">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-500">{designError}</p>
              <Button onClick={() => dispatch(fetchDesignJobs("ready_for_printing"))} className="mt-4">
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const selectedDesignData = designs.find(d => d._id === selectedDesign)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Assign Print Job</h1>
          <p className="text-muted-foreground">Assign operators or vendors to ready designs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Ready for Printing</CardTitle>
                  <CardDescription>{filteredDesigns.length} design jobs ready for assignment</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search designs..." 
                      className="pl-8 w-48" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredDesigns.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No ready design jobs found</p>
                  {searchTerm && (
                    <Button variant="outline" onClick={() => setSearchTerm("")} className="mt-2">
                      Clear search
                    </Button>
                  )}
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Job ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Designer</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDesigns.map((design) => (
                        <TableRow 
                          key={design._id} 
                          className={`cursor-pointer transition-colors ${
                            selectedDesign === design._id ? 'bg-primary/5' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedDesign(design._id)}
                        >
                          <TableCell className="font-medium">
                            <div className="font-mono text-xs bg-blue-50 px-2 py-1 rounded">
                              {design._id.slice(-6)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{design.enquiry?.customerName}</div>
                            <div className="text-xs text-muted-foreground">{design.enquiry?.itemType}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {design.enquiry?.itemType}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {design.designer ? (
                              <Badge variant="outline">
                                {design.designer.username}
                              </Badge>
                            ) : (
                              <Badge variant="outline">Not assigned</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {design.enquiry?.deliveryDate ? formatDate(design.enquiry.deliveryDate) : 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold">
                            {formatCurrency(design.enquiry?.value || 0)}
                          </TableCell>
                          <TableCell>{getStatusBadge(design.status)}</TableCell>
                          <TableCell>
                            <Button 
                              variant={selectedDesign === design._id ? "default" : "outline"} 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedDesign(design._id)
                              }}
                            >
                              {selectedDesign === design._id ? "Selected" : "Select"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {selectedDesignData ? (
            <>
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle>Job Details</CardTitle>
                    <Badge variant="secondary" className="capitalize">
                      {selectedDesignData.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <CardDescription>ID: {selectedDesignData._id.slice(-8)}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Customer</Label>
                      <p className="font-medium">{selectedDesignData.enquiry?.customerName}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Item Type</Label>
                      <p className="capitalize">{selectedDesignData.enquiry?.itemType}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Size</Label>
                      <p>{selectedDesignData.enquiry?.size || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Quantity</Label>
                      <p>{selectedDesignData.enquiry?.quantity}</p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Deadline</Label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedDesignData.enquiry?.deliveryDate ? formatDate(selectedDesignData.enquiry.deliveryDate) : 'N/A'}</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Total Amount</Label>
                    <p className="font-semibold text-green-600">{formatCurrency(selectedDesignData.enquiry?.value || 0)}</p>
                  </div>

                  {selectedDesignData.enquiry?.description && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                      <p className="text-sm">{selectedDesignData.enquiry.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Assign Print Job</CardTitle>
                  <CardDescription>Select operator or vendor for this job</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs defaultValue="operator" className="w-full">
                    <TabsList className="grid grid-cols-2">
                      <TabsTrigger value="operator" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Operator
                      </TabsTrigger>
                      <TabsTrigger value="vendor" className="flex items-center gap-2">
                        <Store className="h-4 w-4" />
                        Vendor
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="operator" className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Select Operator</Label>
                        <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose operator" />
                          </SelectTrigger>
                          <SelectContent>
                            {operators.filter(op => !op.isVendor).map(operator => (
                              <SelectItem key={operator._id} value={operator._id}>
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4" />
                                  {operator.username} - {operator.email}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </TabsContent>

                    <TabsContent value="vendor" className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Select Vendor</Label>
                        <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose vendor" />
                          </SelectTrigger>
                          <SelectContent>
                            {operators.filter(op => op.isVendor).map(vendor => (
                              <SelectItem key={vendor._id} value={vendor._id}>
                                <div className="flex items-center gap-2">
                                  <Store className="h-4 w-4" />
                                  {vendor.username} - {vendor.email}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="space-y-2">
                    <Label>Instructions (Optional)</Label>
                    <Textarea
                      placeholder="Add special instructions for this print job..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={() => handleAssignOperator(selectedDesign)}
                    disabled={isAssigning || !selectedOperator}
                    size="lg"
                  >
                    {isAssigning ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Assigning...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Assign Print Job
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Select a Job</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Select a design job from the list to assign it</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}