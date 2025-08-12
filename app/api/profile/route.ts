import { type NextRequest, NextResponse } from "next/server"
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

    if (!userId || userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error("Error fetching profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId || userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, ...profileData } = body

    // Update user basic info
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email,
      },
    })

    // Update role-specific profile
    if (session.user.role === "JOB_SEEKER") {
      if (profileData.bio || profileData.skills || profileData.experience || profileData.education || profileData.location || profileData.phone || profileData.resumeUrl || profileData.website) {
        await prisma.jobSeekerProfile.upsert({
          where: { userId },
          update: {
            bio: profileData.bio,
            skills: profileData.skills,
            experience: profileData.experience,
            education: profileData.education,
            location: profileData.location,
            phone: profileData.phone,
            resumeUrl: profileData.resumeUrl,
            website: profileData.website,
          },
          create: {
            userId,
            bio: profileData.bio,
            skills: profileData.skills || [],
            experience: profileData.experience,
            education: profileData.education,
            location: profileData.location,
            phone: profileData.phone,
            resumeUrl: profileData.resumeUrl,
            website: profileData.website,
          },
        })
      }
    } else if (session.user.role === "EMPLOYER") {
      // For employers, we need to update the company profile
      const employerProfile = await prisma.employerProfile.findUnique({
        where: { userId },
        include: { company: true }
      })
      
      if (employerProfile && (profileData.companyName || profileData.description || profileData.website || profileData.location || profileData.phone || profileData.logoUrl || profileData.industry || profileData.companySize || profileData.foundedYear !== undefined)) {
        await prisma.company.update({
          where: { id: employerProfile.companyId },
          data: {
            name: profileData.companyName,
            description: profileData.description,
            website: profileData.website,
            location: profileData.location,
            phone: profileData.phone,
            logoUrl: profileData.logoUrl,
            industry: profileData.industry,
            companySize: profileData.companySize,
            foundedYear: profileData.foundedYear,
          },
        })
      }
    }

    // Fetch updated user with profile
    const updatedUserWithProfile = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    })

    return NextResponse.json(updatedUserWithProfile)
  } catch (error) {
    console.error("Error updating profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
