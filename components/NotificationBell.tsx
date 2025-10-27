"use client"

import React, { useEffect, useRef } from "react"
import { useAppDispatch, useAppSelector } from "@/hooks/hooks"
import { Bell } from "lucide-react"
import { motion } from "framer-motion"
import { fetchNotifications, fetchAllNotifications } from "../app/features/notification/notificationThunks"

const NotificationBell: React.FC = () => {
  const dispatch = useAppDispatch()
  const { notifications } = useAppSelector((state) => state.notification)
  const { user, isAuthenticated } = useAppSelector((state) => state.auth)

  const prevCount = useRef<number>(0)

  // ✅ Fetch notifications on mount + every 5 minutes
  useEffect(() => {
    if (!isAuthenticated || !user) return

    const fetchData = () => {
      if (user.role === "admin" || user.role === "receptionist") {
        dispatch(fetchAllNotifications())
      } else {
        dispatch(fetchNotifications())
      }
    }

    fetchData() // run immediately

    const interval = setInterval(fetchData, 5 * 60 * 1000) // 5 minutes
    return () => clearInterval(interval)
  }, [dispatch, user, isAuthenticated])

  // ✅ Animation trigger jab nayi notification aaye
  const isNew = notifications.length > prevCount.current
  useEffect(() => {
    prevCount.current = notifications.length
  }, [notifications.length])

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="relative inline-block">
      <Bell className="w-8 h-8 text-gray-700" />
      {notifications.length > 0 && (
        <motion.span
          key={notifications.length} // force re-render for animation
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 10,
          }}
          className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center"
        >
          {unreadCount}
        </motion.span>
      )}
    </div>
  )
}

export default NotificationBell
