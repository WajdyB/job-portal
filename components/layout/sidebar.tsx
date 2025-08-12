"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  Home,
  Search,
  Briefcase,
  FileText,
  Bookmark,
  Users,
  Building,
  BarChart3,
  Settings,
  MessageSquare,
} from "lucide-react"

const jobSeekerItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "Find Jobs",
    url: "/jobs",
    icon: Search,
  },
  {
    title: "My Applications",
    url: "/applications",
    icon: FileText,
  },
  {
    title: "Bookmarks",
    url: "/bookmarks",
    icon: Bookmark,
  },
  {
    title: "Messages",
    url: "/messages",
    icon: MessageSquare,
  },
  {
    title: "Profile",
    url: "/profile",
    icon: Settings,
  },
]

const employerItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "My Jobs",
    url: "/employer/jobs",
    icon: Briefcase,
  },
  {
    title: "Applicants",
    url: "/employer/applications",
    icon: Users,
  },
  {
    title: "Company Profile",
    url: "/employer/profile",
    icon: Building,
  },
  {
    title: "Messages",
    url: "/messages",
    icon: MessageSquare,
  },
]

const adminItems = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: Home,
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: Users,
  },
  {
    title: "Jobs",
    url: "/admin/jobs",
    icon: Briefcase,
  },
  {
    title: "Analytics",
    url: "/admin/analytics",
    icon: BarChart3,
  },
]

export function Sidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  if (!session) return null

  const getMenuItems = () => {
    switch (session.user.role) {
      case "EMPLOYER":
        return employerItems
      case "ADMIN":
        return adminItems
      default:
        return jobSeekerItems
    }
  }

  const menuItems = getMenuItems()

  return (
    <SidebarComponent>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </SidebarComponent>
  )
}
