// components/operator-notification-popup.tsx
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Printer, AlertTriangle } from "lucide-react"

interface OperatorNotificationPopupProps {
  newJobsCount: number
  urgentJobsCount: number
  isOpen: boolean
  onClose: () => void
  onViewNewJobs: () => void
}

export function OperatorNotificationPopup({ 
  newJobsCount, 
  urgentJobsCount, 
  isOpen, 
  onClose, 
  onViewNewJobs 
}: OperatorNotificationPopupProps) {
  if (!isOpen) return null

  const hasUrgentJobs = urgentJobsCount > 0

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center gap-2">
            <Printer className="h-6 w-6 text-blue-500" />
            <CardTitle className="text-xl">New Printing Jobs</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {hasUrgentJobs && (
              <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-md">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <CardDescription className="text-red-700">
                  <Badge variant="destructive" className="mr-2">URGENT</Badge>
                  {urgentJobsCount} job{urgentJobsCount > 1 ? 's' : ''} need immediate attention
                </CardDescription>
              </div>
            )}
            
            <CardDescription className="text-base">
              You have <Badge variant="default" className="mx-1 bg-blue-500">{newJobsCount}</Badge> 
              new printing job{newJobsCount > 1 ? 's' : ''} assigned to you.
            </CardDescription>
            
            {hasUrgentJobs && (
              <CardDescription className="text-sm text-red-600 font-medium">
                ⚠️ Please prioritize urgent jobs with approaching deadlines
              </CardDescription>
            )}
          </div>
          
          <div className="flex gap-2 mt-4">
            <Button onClick={onViewNewJobs} className="flex-1">
              <Printer className="h-4 w-4 mr-2" />
              View New Jobs
            </Button>
            <Button variant="outline" onClick={onClose}>
              Later
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}