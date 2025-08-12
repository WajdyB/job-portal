import { getServerSession } from "next-auth"
import { redirect, notFound } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ApplicationDetails } from "@/components/employer/application-details"

interface ApplicationDetailsPageProps {
  params: { id: string }
}

export default async function ApplicationDetailsPage({ params }: ApplicationDetailsPageProps) {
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

  // Fetch application with all related data
  const application = await prisma.application.findFirst({
    where: {
      id: params.id,
      job: { companyId: employerProfile.companyId }, // Ensure employer owns this application
    },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          description: true,
          location: true,
          type: true,
          category: true,
          salaryMin: true,
          salaryMax: true,
          isRemote: true,
          requirements: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          jobSeekerProfile: {
            select: {
              bio: true,
              location: true,
              skills: true,
              experience: true,
              education: true,
              resumeUrl: true,
            },
          },
        },
      },
    },
  })

  if (!application) {
    notFound()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Application Details</h1>
          <p className="text-muted-foreground">
            Review candidate application for {application.job.title}
          </p>
        </div>
        <ApplicationDetails application={application} />
      </div>
    </DashboardLayout>
  )
}
