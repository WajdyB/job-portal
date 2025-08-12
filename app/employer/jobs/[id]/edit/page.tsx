import { getServerSession } from "next-auth"
import { redirect, notFound } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobEditForm } from "@/components/employer/job-edit-form"

interface JobEditPageProps {
  params: { id: string }
}

export default async function JobEditPage({ params }: JobEditPageProps) {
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

  // Fetch job details
  const job = await prisma.job.findFirst({
    where: {
      id: params.id,
      companyId: employerProfile.companyId,
    },
  })

  if (!job) {
    notFound()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Edit Job</h1>
          <p className="text-muted-foreground">
            Update your job posting: {job.title}
          </p>
        </div>
        <JobEditForm job={job} />
      </div>
    </DashboardLayout>
  )
}
