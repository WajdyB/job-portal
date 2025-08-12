import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { status } = await request.json()

    // Check if user can update this application
    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: {
        job: {
          include: {
            company: true,
          },
        },
      },
    })

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    // Only employers can update application status, and only for their own jobs
    if (session.user.role === "EMPLOYER") {
      const employerProfile = await prisma.employerProfile.findUnique({
        where: { userId: session.user.id },
      })
      if (!employerProfile || employerProfile.companyId !== application.job.companyId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
    } else if (session.user.role === "ADMIN") {
      // Admins can update any application
    } else {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const updatedApplication = await prisma.application.update({
      where: { id: params.id },
      data: { status },
      include: {
        job: {
          include: {
            company: {
              select: {
                name: true,
                logoUrl: true,
              },
            },
          },
        },
        user: {
          select: {
            name: true,
            email: true,
            role: true,
          },
        },
      },
    })

    return NextResponse.json(updatedApplication)
  } catch (error) {
    console.error("Error updating application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only job seekers can delete their own applications
    if (session.user.role !== "JOB_SEEKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const application = await prisma.application.findUnique({
      where: { id: params.id },
    })

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    if (application.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await prisma.application.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Application deleted successfully" })
  } catch (error) {
    console.error("Error deleting application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
