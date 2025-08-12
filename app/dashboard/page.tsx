import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  // Redirect to role-specific dashboard
  switch (session.user.role) {
    case "EMPLOYER":
      redirect("/dashboard/employer")
    case "ADMIN":
      redirect("/dashboard/admin")
    default:
      redirect("/dashboard/job-seeker")
  }
}
