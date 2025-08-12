import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const jobId = params.id
    const { status } = await request.json()

    // Verify the employer owns this job
    const employerProfile = await prisma.employerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!employerProfile) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 })
    }

    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        companyId: employerProfile.companyId,
      },
    })

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Update the job status
    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: { status },
    })

    return NextResponse.json(updatedJob)
  } catch (error) {
    console.error("Error updating job:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const jobId = params.id
    const updateData = await request.json()

    // Verify the employer owns this job
    const employerProfile = await prisma.employerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!employerProfile) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 })
    }

    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        companyId: employerProfile.companyId,
      },
    })

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Update the job
    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: {
        title: updateData.title,
        description: updateData.description,
        requirements: updateData.requirements,
        location: updateData.location,
        type: updateData.type,
        category: updateData.category,
        salaryMin: updateData.salaryMin,
        salaryMax: updateData.salaryMax,
        isRemote: updateData.isRemote,
      },
    })

    return NextResponse.json(updatedJob)
  } catch (error) {
    console.error("Error updating job:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const jobId = params.id

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: {
          select: {
            name: true,
            logoUrl: true,
            description: true,
            website: true,
            location: true,
            industry: true,
            companySize: true,
          },
        },
        applications: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                jobSeekerProfile: {
                  select: {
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
        },
      },
    })

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    return NextResponse.json(job)
  } catch (error) {
    console.error("Error fetching job:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
