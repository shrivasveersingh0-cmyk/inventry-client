"use client"

import { useAppSelector } from "@/hooks/hooks"
import { LoginPage } from "@/components/login-page"
import { MainLayout } from "@/components/main-layout"

export default function Home() {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth)

  if (!isAuthenticated || !user) {
    return <LoginPage onLogin={() => {}} />
  }

  return <MainLayout user={user} onLogout={() => {}} />
}
