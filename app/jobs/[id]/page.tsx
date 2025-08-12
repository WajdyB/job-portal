import { notFound } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobDetails } from "@/components/jobs/job-details"

interface JobDetailsPageProps {
  params: { id: string }
}

async function getJobDetails(jobId: string) {
  try {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            description: true,
            website: true,
            location: true,
            logoUrl: true,
            industry: true,
            companySize: true,
          },
        },
        applications: {
          select: {
            id: true,
            userId: true,
            status: true,
            createdAt: true,
          },
        },
      },
    })
    return job
  } catch (error) {
    console.error("Error fetching job details:", error)
    return null
  }
}

async function getRelatedJobs(jobId: string, category: string, location: string) {
  try {
    const relatedJobs = await prisma.job.findMany({
      where: {
        id: { not: jobId },
        status: "ACTIVE",
        OR: [
          { category },
          { location },
        ],
      },
      include: {
        company: {
          select: {
            name: true,
            logoUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    })
    return relatedJobs
  } catch (error) {
    console.error("Error fetching related jobs:", error)
    return []
  }
}

export default async function JobDetailsPage({ params }: JobDetailsPageProps) {
  const session = await getServerSession(authOptions)
  const job = await getJobDetails(params.id)

  if (!job) {
    notFound()
  }

  const relatedJobs = await getRelatedJobs(params.id, job.category, job.location)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <JobDetails 
          job={job} 
          relatedJobs={relatedJobs}
          userId={session?.user?.id}
          userRole={session?.user?.role}
        />
      </div>
    </DashboardLayout>
  )
}
