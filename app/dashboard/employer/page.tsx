import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { EmployerDashboard } from "@/components/dashboard/employer-dashboard"

export default async function EmployerDashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  if (session.user.role !== "EMPLOYER") {
    redirect("/dashboard")
  }

  // Fetch employer data
  const employerProfile = await prisma.employerProfile.findUnique({
    where: { userId: session.user.id },
  })

  if (!employerProfile) {
    redirect("/profile")
  }

  // Fetch job statistics
  const jobStats = await prisma.job.groupBy({
    by: ['status'],
    where: { companyId: employerProfile.companyId },
    _count: { id: true },
  })

  // Fetch recent applications
  const recentApplications = await prisma.application.findMany({
    where: {
      job: { companyId: employerProfile.companyId },
    },
    include: {
      job: { select: { title: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  })

  // Fetch active jobs
  const activeJobs = await prisma.job.findMany({
    where: {
      companyId: employerProfile.companyId,
      status: "ACTIVE",
    },
    include: {
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  })

  return (
    <DashboardLayout>
      <EmployerDashboard
        employerProfile={employerProfile}
        jobStats={jobStats}
        recentApplications={recentApplications}
        activeJobs={activeJobs}
      />
    </DashboardLayout>
  )
}
