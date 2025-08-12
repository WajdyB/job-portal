import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobPostingForm } from "@/components/employer/job-posting-form"

export default async function NewJobPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  if (session.user.role !== "EMPLOYER") {
    redirect("/dashboard")
  }

  // Check if employer profile exists
  const employerProfile = await prisma.employerProfile.findUnique({
    where: { userId: session.user.id },
  })

  if (!employerProfile) {
    redirect("/profile")
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Post a New Job</h1>
          <p className="text-muted-foreground">
            Create a compelling job listing to attract top talent
          </p>
        </div>
        <JobPostingForm companyId={employerProfile.companyId} />
      </div>
    </DashboardLayout>
  )
}
