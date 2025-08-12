import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Get user's role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    let recipients: any[] = []

    if (user.role === "JOB_SEEKER") {
      // Job seekers can message employers
      recipients = await prisma.employerProfile.findMany({
        select: {
          id: true,
          company: {
            select: {
              name: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        where: {
          user: {
            id: { not: userId }, // Exclude self
          },
        },
      })

      // Transform to match Recipient interface
      recipients = recipients.map(profile => ({
        id: profile.user.id,
        name: profile.user.name,
        email: profile.user.email,
        role: "EMPLOYER",
        companyName: profile.company.name,
      }))
    } else if (user.role === "EMPLOYER") {
      // Employers can message any job seeker (not just applicants)
      const employerProfile = await prisma.employerProfile.findUnique({
        where: { userId },
      })

      if (employerProfile) {
        // Get all job seekers with profiles
        const jobSeekers = await prisma.jobSeekerProfile.findMany({
          select: {
            id: true,
            location: true,
            skills: true,
            experience: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          where: {
            user: {
              id: { not: userId }, // Exclude self
            },
          },
        })

        // Also get applicants to show them first
        const applicants = await prisma.application.findMany({
          where: {
            job: { companyId: employerProfile.companyId },
          },
          select: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          distinct: ["userId"],
        })

        const applicantIds = new Set(applicants.map(app => app.user.id))

        // Transform to match Recipient interface, marking applicants
        recipients = jobSeekers.map(profile => ({
          id: profile.user.id,
          name: profile.user.name,
          email: profile.user.email,
          role: "JOB_SEEKER",
          isApplicant: applicantIds.has(profile.user.id),
          location: profile.location,
          skills: profile.skills,
          experience: profile.experience,
        }))

        // Sort: applicants first, then by name
        recipients.sort((a, b) => {
          if (a.isApplicant && !b.isApplicant) return -1
          if (!a.isApplicant && b.isApplicant) return 1
          return a.name.localeCompare(b.name)
        })
      }
    } else if (user.role === "ADMIN") {
      // Admins can message everyone
      const allUsers = await prisma.user.findMany({
        where: {
          id: { not: userId }, // Exclude self
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      })

      recipients = allUsers.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }))
    }

    return NextResponse.json(recipients)
  } catch (error) {
    console.error("Error fetching recipients:", error)
    return NextResponse.json(
      { error: "Failed to fetch recipients" },
      { status: 500 }
    )
  }
}
