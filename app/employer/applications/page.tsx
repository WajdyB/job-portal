import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ApplicationsManagement } from "@/components/employer/applications-management"

export default async function EmployerApplicationsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  if (session.user.role !== "EMPLOYER") {
    redirect("/dashboard")
  }

  // Fetch employer profile
  const employerProfile = await prisma.employerProfile.findUnique({
    where: { userId: session.user.id },
  })

  if (!employerProfile) {
    redirect("/profile")
  }

  // Fetch all applications for this employer's jobs
  const applications = await prisma.application.findMany({
    where: {
      job: { companyId: employerProfile.companyId },
    },
    include: {
      job: { select: { title: true, location: true } },
      user: { 
        select: { 
          name: true, 
          email: true,
          jobSeekerProfile: { select: { location: true, skills: true } }
        } 
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground">
            Review and manage job applications from candidates
          </p>
        </div>
        <ApplicationsManagement applications={applications} />
      </div>
    </DashboardLayout>
  )
}
