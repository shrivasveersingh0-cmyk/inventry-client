// components/notification-popup.tsx
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"

interface NotificationPopupProps {
  pendingCount: number
  isOpen: boolean
  onClose: () => void
  onViewPending: () => void
}

export function NotificationPopup({ 
  pendingCount, 
  isOpen, 
  onClose, 
  onViewPending 
}: NotificationPopupProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl">New Design Assignments</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-base mb-4">
            You have <Badge variant="destructive" className="mx-1">{pendingCount}</Badge> 
            pending design{pendingCount > 1 ? 's' : ''} waiting for your attention.
          </CardDescription>
          <div className="flex gap-2">
            <Button onClick={onViewPending} className="flex-1">
              View Pending Designs
            </Button>
            {/* <Button variant="outline" onClick={onClose}>
              Later
            </Button> */}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}