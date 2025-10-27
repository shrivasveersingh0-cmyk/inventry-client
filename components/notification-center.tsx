"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Bell, Check, Archive, Trash2, User, Package, Calendar, FileText } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { 
  fetchNotifications, 
  markNotificationAsRead, 
  deleteNotification ,
  fetchAllNotifications
} from "../app/features/notification/notificationThunks"
import { useToast } from "@/hooks/use-toast"

interface NotificationCenterProps {
   onNavigate: (page: string, id?: string, type?: string) => void
}

export function NotificationCenter({ onNavigate }: NotificationCenterProps) {
  const dispatch = useAppDispatch()
  const { notifications, status, error } = useAppSelector((state) => state.notification)
  const { toast } = useToast()
  const { user, isAuthenticated } = useAppSelector((state) => state.auth)

  console.log(notifications, "notifications");

  // Fetch notifications on component mount
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    if (user.role === "admin" || user.role === "receptionist") {
      dispatch(fetchAllNotifications());
    } else {
      dispatch(fetchNotifications());
    }
  }, [dispatch, user, isAuthenticated]);

  const handleViewDetails = (notification: any) => {
    const { type, relatedId } = notification;
    
    if (!relatedId) {
      toast({
        title: "Error",
        description: "No related data found for this notification",
        variant: "destructive"
      });
      return;
    }

    switch (type) {
      case "Enquiry":
        onNavigate("enquiry-detail", relatedId._id, "enquiry");
        break;
      case "DesignJob":
        onNavigate("design-job", relatedId._id, "design");
        break;
      case "PrintJob":
        onNavigate("assign-operator", relatedId._id, "print");
        break;
      default:
        toast({
          title: "Info",
          description: "No specific page for this notification type",
        });
    }
  }

  const handleMarkAsRead = async (id: string) => {
    try {
      const result = await dispatch(markNotificationAsRead(id)).unwrap()
      if (result.success) {
        toast({
          title: "Success",
          description: "Notification marked as read",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark notification as read",
        variant: "destructive"
      })
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.isRead)
      for (const notification of unreadNotifications) {
        await dispatch(markNotificationAsRead(notification._id)).unwrap()
      }
      toast({
        title: "Success",
        description: "All notifications marked as read",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark notifications as read",
        variant: "destructive"
      })
    }
  }

  const handleDeleteNotification = async (id: string) => {
    try {
      const result = await dispatch(deleteNotification(id)).unwrap()
      if (result.success) {
        toast({
          title: "Success",
          description: "Notification deleted",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete notification",
        variant: "destructive"
      })
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "Enquiry":
        return "📝"
      case "DesignJob":
        return "🎨"
      case "PrintJob":
        return "🖨️"
      default:
        return "🔔"
    }
  }

  const getPriorityFromType = (type: string) => {
    switch (type) {
      case "Enquiry":
        return "high"
      case "DesignJob":
        return "medium"
      case "PrintJob":
        return "low"
      default:
        return "medium"
    }
  }

  const getPriorityBadge = (priority: string) => {
    const variants = {
      high: "destructive",
      medium: "default",
      low: "secondary",
    } as const

    return (
      <Badge variant={variants[priority as keyof typeof variants] || "default"} className="text-xs">
        {priority.toUpperCase()}
      </Badge>
    )
  }

  const formatTime = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return "Just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`
    
    return date.toLocaleDateString()
  }

  const renderNotificationDetails = (notification: any) => {
    const { type, relatedId } = notification;
    
    if (!relatedId) {
      return <p className="text-sm text-muted-foreground">No additional details available</p>;
    }

    switch (type) {
      case "Enquiry":
        return (
          <div className="space-y-2 mt-2">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-3 w-3" />
              <span className="font-medium">Customer:</span>
              <span>{relatedId.customerName}</span>
            </div>
            {/* <div className="flex items-center gap-2 text-sm">
              <Package className="h-3 w-3" />
              <span className="font-medium">Item:</span>
              <span>{relatedId.itemType} ({relatedId.size})</span>
            </div> */}
            {/* <div className="flex items-center gap-2 text-sm">
              <FileText className="h-3 w-3" />
              <span className="font-medium">Quantity:</span>
              <span>{relatedId.quantity}</span>
            </div> */}
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-3 w-3" />
              <span className="font-medium">Delivery:</span>
              <span>{new Date(relatedId.deliveryDate).toLocaleDateString()}</span>
            </div>
            {/* {relatedId.value && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Value:</span>
                <span>₹{relatedId.value}</span>
              </div>
            )} */}
          </div>
        );

      case "DesignJob":
        return (
          <div className="space-y-2 mt-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">Status:</span>
              <Badge variant={relatedId.status === "ready_for_printing" ? "default" : "secondary"}>
                {relatedId.status.replace(/_/g, ' ')}
              </Badge>
            </div>
            {/* {relatedId.draftUrls && relatedId.draftUrls.length > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Drafts:</span>
                <span>{relatedId.draftUrls.length} file(s)</span>
              </div>
            )} */}
            {relatedId.sharedAt && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Shared:</span>
                <span>{formatTime(relatedId.sharedAt)}</span>
              </div>
            )}
            {relatedId.approvedAt && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Approved:</span>
                <span>{formatTime(relatedId.approvedAt)}</span>
              </div>
            )}
          </div>
        );

      case "PrintJob":
        return (
          <div className="space-y-2 mt-2">
            {relatedId.jobMeta && (
              <>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-3 w-3" />
                  <span className="font-medium">Customer:</span>
                  <span>{relatedId.jobMeta.customerName}</span>
                </div>
                {/* <div className="flex items-center gap-2 text-sm">
                  <Package className="h-3 w-3" />
                  <span className="font-medium">Item:</span>
                  <span>{relatedId.jobMeta.itemType} ({relatedId.jobMeta.size})</span>
                </div> */}
                {/* <div className="flex items-center gap-2 text-sm">
                  <FileText className="h-3 w-3" />
                  <span className="font-medium">Quantity:</span>
                  <span>{relatedId.jobMeta.quantity}</span>
                </div> */}
              </>
            )}
            {/* <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">Progress:</span>
              <Badge variant={relatedId.progress === 100 ? "default" : "secondary"}>
                {relatedId.progress}%
              </Badge>
            </div> */}
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">Status:</span>
              <Badge variant={relatedId.status === "completed" ? "default" : "secondary"}>
                {relatedId.status}
              </Badge>
            </div>
            {relatedId.completedAt && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Completed:</span>
                <span>{formatTime(relatedId.completedAt)}</span>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  }

  if (status === "loading") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Notification Center</h1>
            <p className="text-muted-foreground">Stay updated with all system activities</p>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <span className="ml-2">Loading notifications...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Notification Center</h1>
            <p className="text-muted-foreground">Stay updated with all system activities</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-red-500 mb-4">⚠️</div>
            <h3 className="text-lg font-medium mb-2">Error loading notifications</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => dispatch(fetchNotifications())}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Notification Center</h1>
          <p className="text-muted-foreground">Stay updated with all system activities</p>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          <span className="font-medium">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            <Check className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => {
          const priority = getPriorityFromType(notification.type)
          return (
            <Card key={notification._id} className={`${!notification.isRead ? "border-blue-200 bg-blue-50" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="text-2xl">{getNotificationIcon(notification.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-medium ${!notification.isRead ? "text-blue-900" : ""}`}>
                          {notification.type.replace(/_/g, ' ').toUpperCase()}
                        </h3>
                        {getPriorityBadge(priority)}
                        {!notification.isRead && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                      
                      {/* Render notification-specific details */}
                      {renderNotificationDetails(notification)}
                      
                      <p className="text-xs text-muted-foreground mt-2">{formatTime(notification.createdAt)}</p>
                      
                      {/* View Details Button */}
                      {notification.relatedId && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-3"
                          onClick={() => handleViewDetails(notification)}
                        >
                          View Details
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!notification.isRead && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleMarkAsRead(notification._id)}
                        title="Mark as read"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteNotification(notification._id)}
                      title="Delete notification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {notifications.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Bell className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">No notifications</h3>
            <p className="text-muted-foreground">You're all caught up! New notifications will appear here.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}