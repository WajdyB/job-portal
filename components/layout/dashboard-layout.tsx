"use client"

import type React from "react"

import { useSession } from "next-auth/react"
import { Navbar } from "./navbar"
import { Sidebar } from "./sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session } = useSession()

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <SidebarProvider>
        <div className="flex h-[calc(100vh-4rem)]">
          <Sidebar />
          <SidebarInset className="flex-1">
            <main className="p-6">{children}</main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
