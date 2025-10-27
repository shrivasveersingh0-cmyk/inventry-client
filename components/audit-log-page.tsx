"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, Download } from "lucide-react"

interface AuditLogPageProps {
  onBack: () => void
}

export function AuditLogPage({ onBack }: AuditLogPageProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const [filterAction, setFilterAction] = useState("all")

  const auditLogs = [
    {
      id: 1,
      action: "CREATE_ENQUIRY",
      user: "John Receptionist",
      role: "receptionist",
      timestamp: "2024-01-15 10:30:00",
      affectedRecord: "ENQ004",
      details: "Created new enquiry for Tech Corp business cards",
      ipAddress: "192.168.1.100",
    },
    {
      id: 2,
      action: "UPLOAD_DESIGN",
      user: "Alice Designer",
      role: "designer",
      timestamp: "2024-01-15 09:45:00",
      affectedRecord: "DJ002",
      details: "Uploaded design draft for brochure project",
      ipAddress: "192.168.1.101",
    },
    {
      id: 3,
      action: "UPDATE_INVENTORY",
      user: "Store Manager",
      role: "store_manager",
      timestamp: "2024-01-15 09:15:00",
      affectedRecord: "INV002",
      details: "Reduced Black Ink Cartridge stock by 2 units",
      ipAddress: "192.168.1.102",
    },
    {
      id: 4,
      action: "COMPLETE_PRINT",
      user: "Bob Operator",
      role: "operator",
      timestamp: "2024-01-15 08:30:00",
      affectedRecord: "PJ001",
      details: "Marked print job as completed and uploaded sample",
      ipAddress: "192.168.1.103",
    },
    {
      id: 5,
      action: "LOGIN",
      user: "Admin User",
      role: "admin",
      timestamp: "2024-01-15 08:00:00",
      affectedRecord: "USER001",
      details: "User logged into the system",
      ipAddress: "192.168.1.104",
    },
  ]

  const getActionBadge = (action: string) => {
    const actionColors = {
      CREATE_ENQUIRY: "default",
      UPLOAD_DESIGN: "secondary",
      UPDATE_INVENTORY: "default",
      COMPLETE_PRINT: "secondary",
      LOGIN: "outline",
      LOGOUT: "outline",
      DELETE: "destructive",
      UPDATE: "default",
    } as const

    return (
      <Badge variant={actionColors[action as keyof typeof actionColors] || "default"}>{action.replace("_", " ")}</Badge>
    )
  }

  const getRoleBadge = (role: string) => {
    const roleColors = {
      admin: "destructive",
      store_manager: "default",
      designer: "secondary",
      operator: "secondary",
      receptionist: "outline",
    } as const

    return (
      <Badge variant={roleColors[role as keyof typeof roleColors] || "default"}>
        {role.replace("_", " ").toUpperCase()}
      </Badge>
    )
  }

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.affectedRecord.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === "all" || log.role === filterRole
    const matchesAction = filterAction === "all" || log.action === filterAction
    return matchesSearch && matchesRole && matchesAction
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Audit Log</h1>
          <p className="text-muted-foreground">Track all system activities and user actions</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Audit Logs</CardTitle>
          <CardDescription>Search and filter system activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="filterRole">Filter by Role</Label>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger>
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="store_manager">Store Manager</SelectItem>
                  <SelectItem value="designer">Designer</SelectItem>
                  <SelectItem value="operator">Operator</SelectItem>
                  <SelectItem value="receptionist">Receptionist</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="filterAction">Filter by Action</Label>
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger>
                  <SelectValue placeholder="All actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="CREATE_ENQUIRY">Create Enquiry</SelectItem>
                  <SelectItem value="UPLOAD_DESIGN">Upload Design</SelectItem>
                  <SelectItem value="UPDATE_INVENTORY">Update Inventory</SelectItem>
                  <SelectItem value="COMPLETE_PRINT">Complete Print</SelectItem>
                  <SelectItem value="LOGIN">Login</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" className="w-full bg-transparent">
                <Download className="h-4 w-4 mr-2" />
                Export Logs
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Activity Log</CardTitle>
          <CardDescription>
            Showing {filteredLogs.length} of {auditLogs.length} log entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Affected Record</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-sm">{log.timestamp}</TableCell>
                  <TableCell>{getActionBadge(log.action)}</TableCell>
                  <TableCell className="font-medium">{log.user}</TableCell>
                  <TableCell>{getRoleBadge(log.role)}</TableCell>
                  <TableCell className="font-mono">{log.affectedRecord}</TableCell>
                  <TableCell className="max-w-xs truncate" title={log.details}>
                    {log.details}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{log.ipAddress}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
