import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobSeekerDashboard } from "@/components/dashboard/job-seeker-dashboard"

export default async function JobSeekerDashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  if (session.user.role !== "JOB_SEEKER") {
    redirect("/dashboard")
  }

  // Fetch job seeker data
  const jobSeekerProfile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.user.id },
  })

  // Fetch application statistics
  const applicationStats = await prisma.application.groupBy({
    by: ['status'],
    where: { userId: session.user.id },
    _count: { id: true },
  })

  // Fetch recent applications
  const recentApplications = await prisma.application.findMany({
    where: { userId: session.user.id },
    include: {
      job: { 
        select: { 
          title: true, 
          company: { select: { name: true } } 
        } 
      },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  })

  // Fetch bookmarked jobs
  const bookmarkedJobs = await prisma.bookmark.findMany({
    where: { userId: session.user.id },
    include: {
      job: { 
        select: { 
          title: true, 
          company: { select: { name: true } } 
        } 
      },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  })

  return (
    <DashboardLayout>
      <JobSeekerDashboard
        profile={jobSeekerProfile}
        applicationStats={applicationStats}
        recentApplications={recentApplications}
        bookmarkedJobs={bookmarkedJobs}
      />
    </DashboardLayout>
  )
}
