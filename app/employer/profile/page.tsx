import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { CompanyProfile } from "@/components/employer/company-profile"

export default async function EmployerProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  if (session.user.role !== "EMPLOYER") {
    redirect("/dashboard")
  }

  // Fetch employer profile with company data
  const employerProfile = await prisma.employerProfile.findUnique({
    where: { userId: session.user.id },
    include: { company: true }
  })

  if (!employerProfile) {
    redirect("/profile")
  }

  // Fetch user data
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true },
  })

  // Fetch company statistics
  const jobStats = await prisma.job.groupBy({
    by: ['status'],
    where: { companyId: employerProfile.companyId },
    _count: { id: true },
  })

  const totalApplications = await prisma.application.count({
    where: {
      job: { companyId: employerProfile.companyId },
    },
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Company Profile</h1>
          <p className="text-muted-foreground">
            Manage your company information and branding
          </p>
        </div>
        <CompanyProfile 
          profile={employerProfile}
          user={user}
          jobStats={jobStats}
          totalApplications={totalApplications}
          userId={session.user.id}
        />
      </div>
    </DashboardLayout>
  )
}
