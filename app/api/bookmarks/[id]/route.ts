import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const bookmark = await prisma.bookmark.findUnique({
      where: { id: params.id },
    })

    if (!bookmark) {
      return NextResponse.json({ error: "Bookmark not found" }, { status: 404 })
    }

    if (bookmark.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await prisma.bookmark.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Bookmark removed successfully" })
  } catch (error) {
    console.error("Error removing bookmark:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
