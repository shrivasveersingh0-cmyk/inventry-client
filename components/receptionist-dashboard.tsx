"use client"

import { Button } from "@/components/ui/button"
import {  User, Store, Users, CheckCircle, Clock } from "lucide-react"
import {Label } from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,  DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, Edit, Eye, Trash } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { fetchEnquiries, deleteEnquiry, updateEnquiry } from "../app/features/enquiry/enquiryThunks"
import { fetchDesigners } from "../app/features/auth/authThunks"
import { createDesignJob } from "../app/features/design/designThunks"
import { fetchOperators } from "../app/features/auth/authThunks"
import { assignPrintJob } from "../app/features/print/printThunks"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { setOnlyId } from "../app/features/enquiry/enquirySlice"
import { useEffect, useState } from "react"
import { format } from "date-fns"

interface ReceptionistDashboardProps {
  onNavigate: (page: string, enquiryId?: string) => void
}

export function ReceptionistDashboard({ onNavigate }: ReceptionistDashboardProps) {
  const dispatch = useAppDispatch()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDesigner, setSelectedDesigner] = useState<{ [key: string]: string }>({})
  const [selectedOperator, setSelectedOperator] = useState<{ [key: string]: string }>({})
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null)
  const [note, setNote] = useState("")
  const [isAssigning, setIsAssigning] = useState(false)

  const { enquiries, error, status } = useAppSelector((state) => state.enquiries)
  console.log(enquiries, "enquiries");

  const { designers } = useAppSelector((state) => state.auth)
  const { operators, status: operatorStatus } = useAppSelector((state) => state.auth)

  useEffect(() => {
    dispatch(fetchEnquiries())
    dispatch(fetchDesigners())
    dispatch(fetchOperators())
  }, [dispatch])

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

  const filteredEnquiries = enquiries.filter(enquiry =>
    enquiry.enquiryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    enquiry.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: enquiries.length,
    pending: enquiries.filter((e) => e.status === "pending").length,
    inDesign: enquiries.filter((e) => e.status === "in_design").length,
    completed: enquiries.filter((e) => e.status === "completed").length,
    dispatched: enquiries.filter((e) => e.status === "ready_for_dispatch").length,
  }

  const handleViewEnquiry = (id: string) => {
    onNavigate("enquiry-detail", id)
  }

  const handleEditEnquiry = (enquiryId: string) => {
    dispatch(setOnlyId(enquiryId))
    onNavigate("edit-enquiry-form")
  }

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await dispatch(deleteEnquiry(id)).unwrap()
      toast({
        title: "Success",
        description: "Enquiry deleted successfully",
      })
      dispatch(fetchEnquiries())
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete enquiry",
        variant: "destructive",
      })
    }
  }

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await dispatch(updateEnquiry({ id, updates: { status: newStatus } })).unwrap()
      toast({
        title: "Success",
        description: "Enquiry status updated successfully",
      })
      dispatch(fetchEnquiries())
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update enquiry status",
        variant: "destructive",
      })
    }
  }

  const handleAssignDesigner = async (enquiryId: string, designerId: string) => {
    try {
      await dispatch(createDesignJob({ enquiryId, designerId })).unwrap()
      toast({
        title: "Success",
        description: "Designer assigned and design job created successfully",
      })
      dispatch(fetchEnquiries())
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to assign designer",
        variant: "destructive",
      })
    }
  }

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
        
        dispatch(fetchEnquiries())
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

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading...</p>
      </div>
    )
  }

  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-red-500">Error: {error}</div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Receptionist Dashboard</h1>
          <p className="text-muted-foreground">Manage enquiries and customer requests</p>
        </div>
        <Button onClick={() => onNavigate("enquiry-form")} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Raise New Enquiry
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{stats.total}</CardTitle>
            <CardDescription>Total Enquiries</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{stats.pending}</CardTitle>
            <CardDescription>Pending</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{stats.inDesign}</CardTitle>
            <CardDescription>In Design</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{stats.completed}</CardTitle>
            <CardDescription>Completed</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl">{stats.dispatched}</CardTitle>
            <CardDescription>Dispatched</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Enquiry Management</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ID or Name..."
                  className="pl-8 w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="in_design">In Design</TabsTrigger>
              <TabsTrigger value="ready_for_printing">Ready for Printing</TabsTrigger>
              <TabsTrigger value="in_printing">In Printing</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="Dispatched">Dispatched</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Assign</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries.map((enquiry) => (
                    <TableRow key={enquiry._id}>
                      <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
                      <TableCell>{enquiry.customerName}</TableCell>
                      <TableCell>{enquiry.itemType?.replace("_", " ") || "N/A"}</TableCell>
                      <TableCell>{getStatusBadge(enquiry.status)}</TableCell>
                      <TableCell>{getPriorityBadge(enquiry.urgency)}</TableCell>
                      <TableCell>{format(new Date(enquiry.createdAt), "dd/MM/yyyy")}</TableCell>
                      <TableCell>
                        {!enquiry.assignedDesigner ? (
                          <div className="flex items-center gap-2">
                            <select
                              className="border rounded px-2 py-1 text-sm"
                              value={selectedDesigner[enquiry._id] || ""}
                              onChange={(e) =>
                                setSelectedDesigner((prev) => ({
                                  ...prev,
                                  [enquiry._id]: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select Designer</option>
                              {designers.map((designer) => (
                                <option key={designer._id} value={designer._id}>
                                  {designer.username}
                                </option>
                              ))}
                            </select>

                            <Button
                              variant="outline"
                              size="sm"
                              disabled={!selectedDesigner[enquiry._id]}
                              onClick={() =>
                                handleAssignDesigner(enquiry._id, selectedDesigner[enquiry._id])
                              }
                            >
                              Assign
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm font-medium text-green-600">
                            {enquiry.assignedDesigner.username}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewEnquiry(enquiry._id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditEnquiry(enquiry._id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEnquiry(enquiry._id)}
                          >
                            <Trash className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Other tab contents remain the same */}
            <TabsContent value="pending">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries
                    .filter((e) => e.status === "pending")
                    .map((enquiry) => (
                      <TableRow key={enquiry._id}>
                        <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
                        <TableCell>{enquiry.customerName}</TableCell>
                        <TableCell>{enquiry.itemType?.replace("_", " ") || "N/A"}</TableCell>
                        <TableCell>{getPriorityBadge(enquiry.urgency)}</TableCell>
                        <TableCell>{format(new Date(enquiry.createdAt), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewEnquiry(enquiry._id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEnquiry(enquiry._id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="in_design">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries
                    .filter((e) => e.status === "in_design")
                    .map((enquiry) => (
                      <TableRow key={enquiry._id}>
                        <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
                        <TableCell>{enquiry.customerName}</TableCell>
                        <TableCell>{enquiry.itemType?.replace("_", " ") || "N/A"}</TableCell>
                        <TableCell>{getPriorityBadge(enquiry.urgency)}</TableCell>
                        <TableCell>{format(new Date(enquiry.createdAt), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewEnquiry(enquiry._id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEnquiry(enquiry._id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="ready_for_printing" className="space-y-6">
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Enquiry ID</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-center">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredEnquiries
          .filter((e) => e.status === "ready_for_printing")
          .map((enquiry) => (
            <TableRow
              key={enquiry._id}
              className="hover:bg-muted/40 transition-colors"
            >
              <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
              <TableCell>{enquiry.customerName}</TableCell>
              <TableCell>
                {enquiry.itemType?.replace("_", " ") || "N/A"}
              </TableCell>
              <TableCell>{getPriorityBadge(enquiry.urgency)}</TableCell>
              <TableCell>
                {format(new Date(enquiry.createdAt), "dd/MM/yyyy")}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewEnquiry(enquiry._id)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditEnquiry(enquiry._id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>

                  {/* Assign Operator/Vendor */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDesign(enquiry.designId)}
                      >
                        <User className="h-4 w-4 mr-1" />
                        Assign
                      </Button>
                    </DialogTrigger>

                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Assign Print Job</DialogTitle>
                        <DialogDescription>
                          Select an operator or vendor for this design
                        </DialogDescription>
                      </DialogHeader>

                      <Card className="shadow-md border border-border">
                        <CardContent className="space-y-5 pt-4">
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

                            {/* Operator Tab */}
                            <TabsContent value="operator" className="pt-4 space-y-2">
                              <Label>Select Operator</Label>
                              <Select
                                value={selectedOperator}
                                onValueChange={setSelectedOperator}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose operator" />
                                </SelectTrigger>
                                <SelectContent>
                                  {operators
                                    .filter((op) => !op.isVendor)
                                    .map((operator) => (
                                      <SelectItem
                                        key={operator._id}
                                        value={operator._id}
                                      >
                                        <div className="flex items-center gap-2">
                                          <User className="h-4 w-4" />
                                          {operator.username} - {operator.email}
                                        </div>
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </TabsContent>

                            {/* Vendor Tab */}
                            <TabsContent value="vendor" className="pt-4 space-y-2">
                              <Label>Select Vendor</Label>
                              <Select
                                value={selectedOperator}
                                onValueChange={setSelectedOperator}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose vendor" />
                                </SelectTrigger>
                                <SelectContent>
                                  {operators
                                    .filter((op) => op.isVendor)
                                    .map((vendor) => (
                                      <SelectItem
                                        key={vendor._id}
                                        value={vendor._id}
                                      >
                                        <div className="flex items-center gap-2">
                                          <Store className="h-4 w-4" />
                                          {vendor.username} - {vendor.email}
                                        </div>
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </TabsContent>
                          </Tabs>

                          <div className="space-y-2">
                            <Label>Instructions (Optional)</Label>
                            <Textarea
                              placeholder="Add any special printing instructions..."
                              value={note}
                              onChange={(e) => setNote(e.target.value)}
                              rows={3}
                            />
                          </div>

                          <Button
                            className="w-full"
                            onClick={() => handleAssignOperator(enquiry.designId)}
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
                    </DialogContent>
                  </Dialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  </motion.div>
</TabsContent>


            <TabsContent value="in_printing">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries
                    .filter((e) => e.status === "in_printing")
                    .map((enquiry) => (
                      <TableRow key={enquiry._id}>
                        <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
                        <TableCell>{enquiry.customerName}</TableCell>
                        <TableCell>{enquiry.itemType?.replace("_", " ") || "N/A"}</TableCell>
                        <TableCell>{getPriorityBadge(enquiry.urgency)}</TableCell>
                        <TableCell>{format(new Date(enquiry.createdAt), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewEnquiry(enquiry._id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="completed">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Completed Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries
                    .filter((e) => e.status === "completed")
                    .map((enquiry) => (
                      <TableRow key={enquiry._id}>
                        <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
                        <TableCell>{enquiry.customerName}</TableCell>
                        <TableCell>{enquiry.itemType?.replace("_", " ") || "N/A"}</TableCell>
                        <TableCell>{format(new Date(enquiry.updatedAt), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewEnquiry(enquiry._id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusUpdate(enquiry._id, "ready_for_dispatch")}
                            >
                              Mark as Dispatch
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="Dispatched">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Enquiry ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Completed Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnquiries
                    .filter((e) => e.status === "ready_for_dispatch")
                    .map((enquiry) => (
                      <TableRow key={enquiry._id}>
                        <TableCell className="font-medium">{enquiry.enquiryId}</TableCell>
                        <TableCell>{enquiry.customerName}</TableCell>
                        <TableCell>{enquiry.itemType?.replace("_", " ") || "N/A"}</TableCell>
                        <TableCell>{format(new Date(enquiry.updatedAt), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewEnquiry(enquiry._id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {/* <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusUpdate(enquiry._id, "ready_for_dispatch")}
                            >
                               Mark as Dispatch 
                            </Button> */}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}