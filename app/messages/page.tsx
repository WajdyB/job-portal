import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { MessagesInterface } from "@/components/messages/messages-interface"

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: { recipient?: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground">Connect with employers and job seekers</p>
        </div>
        <MessagesInterface 
          userId={session.user.id} 
          initialRecipientId={searchParams.recipient}
        />
      </div>
    </DashboardLayout>
  )
}
