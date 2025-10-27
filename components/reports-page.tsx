"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Download, BarChart3, FileText } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { clearReport } from "../app/features/report/reportSlice"
import { generateReport } from "../app/features/report/reportThunks"
import { format } from "date-fns"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

interface ReportsPageProps {
  onBack: () => void
}

export function ReportsPage({ onBack }: ReportsPageProps) {
  const dispatch = useAppDispatch()
  const { data: reportData, status, error } = useAppSelector((state) => state.report)
  console.log(reportData, "reportData");
  
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [reportType, setReportType] = useState<"job_summary" | "revenue" | "performance" | "inventory">("job_summary")

  useEffect(() => {
    // Clear report data when component unmounts
    return () => {
      dispatch(clearReport())
    }
  }, [dispatch])

  const handleGenerateReport = () => {
    const filters = {
      dateFrom,
      dateTo,
      reportType
    }
    dispatch(generateReport(filters))
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Calculate summary statistics from report data
  const totalJobs = reportData?.totalJobs || 0
  const completedJobs = reportData?.completedJobs || 0
  const successRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0
  const totalRevenue = reportData?.totalRevenue || 0

  // Prepare data for charts
  const jobStatusData = [
    { name: 'Completed', value: completedJobs, color: '#10b981' },
    { name: 'Pending', value: totalJobs - completedJobs, color: '#f59e0b' }
  ]

  const performanceData = reportData?.topDesigners?.map((designer: any) => ({
    name: designer._id?.username || 'Unknown',
    jobs: designer.completed
  })) || []

  const operatorData = reportData?.topOperators?.map((operator: any) => ({
    name: operator._id?.username || 'Unknown',
    jobs: operator.printed
  })) || []

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate and download business reports</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Filters</CardTitle>
          <CardDescription>Configure your report parameters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateFrom">From Date</Label>
              <Input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateTo">To Date</Label>
              <Input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select 
                value={reportType} 
                onValueChange={(value: "job_summary" | "revenue" | "performance" | "inventory") => setReportType(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="job_summary">Job Summary</SelectItem>
                  <SelectItem value="revenue">Revenue Report</SelectItem>
                  <SelectItem value="performance">Performance Report</SelectItem>
                  <SelectItem value="inventory">Inventory Usage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                className="w-full" 
                onClick={handleGenerateReport}
                disabled={status === "loading"}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                {status === "loading" ? "Generating..." : "Generate Report"}
              </Button>
            </div>
          </div>
          {error && (
            <div className="mt-4 p-3 bg-destructive/10 text-destructive rounded-md">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {reportData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{totalJobs}</CardTitle>
                <CardDescription>Total Jobs</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{completedJobs}</CardTitle>
                <CardDescription>Completed</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{successRate}%</CardTitle>
                <CardDescription>Success Rate</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{formatCurrency(totalRevenue)}</CardTitle>
                <CardDescription>Total Revenue</CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Status Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Job Completion Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={jobStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {jobStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Revenue Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{ name: 'Total Revenue', revenue: totalRevenue }]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis tickFormatter={(value) => `₹${value}`} />
                      <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                      <Bar dataKey="revenue" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>
                  {reportType === "job_summary" && "Job Completion Summary"}
                  {reportType === "revenue" && "Revenue Report"}
                  {reportType === "performance" && "Performance Report"}
                  {reportType === "inventory" && "Inventory Usage Report"}
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Excel
                  </Button>
                  <Button variant="outline" size="sm">
                    <FileText className="h-4 w-4 mr-2" />
                    Export PDF
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {reportType === "job_summary" && (
                <div className="text-center py-8 text-muted-foreground">
                  Job summary data is included in the statistics above. For detailed breakdown, select a different report type.
                </div>
              )}

              {reportType === "revenue" && (
                <div className="text-center py-8 text-muted-foreground">
                  Total revenue: {formatCurrency(totalRevenue)}
                </div>
              )}

              {reportType === "performance" && (
                <div className="space-y-8">
                  {/* Designer Performance Chart */}
                  <div>
                    <h3 className="font-semibold mb-4 text-center">Top Designers Performance</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={performanceData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="jobs" fill="#8884d8" name="Jobs Completed" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Operator Performance Chart */}
                  <div>
                    <h3 className="font-semibold mb-4 text-center">Top Operators Performance</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={operatorData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="jobs" fill="#00C49F" name="Jobs Printed" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Detailed Performance Table */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-4">Top Designers</h3>
                      <div className="space-y-4">
                        {reportData.topDesigners && reportData.topDesigners.length > 0 ? (
                          reportData.topDesigners.map((designer: any) => (
                            <div key={designer._id?._id || designer._id} className="flex justify-between items-center">
                              <span>{designer._id?.username || "Unknown Designer"}</span>
                              <span className="font-medium">{designer.completed} jobs completed</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-muted-foreground">No designer data available</div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-4">Top Operators</h3>
                      <div className="space-y-4">
                        {reportData.topOperators && reportData.topOperators.length > 0 ? (
                          reportData.topOperators.map((operator: any) => (
                            <div key={operator._id?._id || operator._id} className="flex justify-between items-center">
                              <span>{operator._id?.username || "Unknown Operator"}</span>
                              <span className="font-medium">{operator.printed} jobs printed</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-muted-foreground">No operator data available</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {reportType === "inventory" && (
                <div className="text-center py-8 text-muted-foreground">
                  Inventory report feature coming soon
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!reportData && status === "idle" && (
        <Card>
          <CardContent className="flex items-center justify-center h-40">
            <p className="text-muted-foreground">Select filters and generate a report to view data</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}