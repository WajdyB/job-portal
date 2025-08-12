import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const jobs = await prisma.job.findMany({
      where: { status: "ACTIVE" },
      include: {
        company: {
          select: {
            name: true,
            logoUrl: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(jobs)
  } catch (error) {
    console.error("Error fetching jobs:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { title, description, requirements, location, type, category, salaryMin, salaryMax, isRemote } =
      await request.json()

    // Get employer profile
    const employerProfile = await prisma.employerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!employerProfile) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 })
    }

    const job = await prisma.job.create({
      data: {
        title,
        description,
        requirements,
        location,
        type,
        category,
        salaryMin: salaryMin ? Number.parseInt(salaryMin) : null,
        salaryMax: salaryMax ? Number.parseInt(salaryMax) : null,
        isRemote,
        companyId: employerProfile.companyId,
      },
      include: {
        company: {
          select: {
            name: true,
            logoUrl: true,
          },
        },
      },
    })

    return NextResponse.json(job, { status: 201 })
  } catch (error) {
    console.error("Error creating job:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
