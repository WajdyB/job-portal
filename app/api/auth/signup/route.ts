import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json()

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password (in production, you'd properly hash this)
    // For demo purposes, we're storing plain text
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        role,
        // Note: In a real app, you'd store the hashed password
        // For this demo, we're using a simple auth system
      },
    })

    // Create profile based on role
    if (role === "JOB_SEEKER") {
      await prisma.jobSeekerProfile.create({
        data: {
          userId: user.id,
        },
      })
    } else if (role === "EMPLOYER") {
      // Create a default company for the employer
      const company = await prisma.company.create({
        data: {
          name: "Company Name", // Default value
        },
      })
      
      await prisma.employerProfile.create({
        data: {
          userId: user.id,
          companyId: company.id,
          position: "HR Manager",
          isPrimary: true,
        },
      })
    }

    return NextResponse.json({ message: "User created successfully" }, { status: 201 })
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
