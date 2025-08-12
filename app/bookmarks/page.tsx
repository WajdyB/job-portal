import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { BookmarksList } from "@/components/bookmarks/bookmarks-list"

export default async function BookmarksPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Bookmarks</h1>
          <p className="text-muted-foreground">Your saved job opportunities</p>
        </div>
        <BookmarksList userId={session.user.id} />
      </div>
    </DashboardLayout>
  )
}
