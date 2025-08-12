"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bookmark, Building, MapPin, DollarSign, Clock, Trash2, ExternalLink } from "lucide-react"
import Link from "next/link"

interface BookmarkItem {
  id: string
  job: {
    id: string
    title: string
    description: string
    location: string
    type: string
    category: string
    salaryMin?: number
    salaryMax?: number
    isRemote: boolean
    createdAt: string
    company: {
      name: string
      logoUrl?: string
    }
  }
  createdAt: string
}

interface BookmarksListProps {
  userId: string
}

export function BookmarksList({ userId }: BookmarksListProps) {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookmarks()
  }, [userId])

  const fetchBookmarks = async () => {
    try {
      const response = await fetch(`/api/bookmarks?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setBookmarks(data)
      }
    } catch (error) {
      console.error("Error fetching bookmarks:", error)
    } finally {
      setLoading(false)
    }
  }

  const removeBookmark = async (bookmarkId: string) => {
    try {
      const response = await fetch(`/api/bookmarks/${bookmarkId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setBookmarks(bookmarks.filter(bookmark => bookmark.id !== bookmarkId))
      }
    } catch (error) {
      console.error("Error removing bookmark:", error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "Salary not specified"
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `From $${min.toLocaleString()}`
    if (max) return `Up to $${max.toLocaleString()}`
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                              <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-muted rounded w-full animate-pulse mb-2" />
                              <div className="h-3 bg-muted rounded w-2/3 animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (bookmarks.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Bookmark className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No bookmarks yet</h3>
          <p className="text-muted-foreground mb-4">
            Save interesting jobs to view them later
          </p>
          <Button asChild>
            <Link href="/jobs">Browse Jobs</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {bookmarks.map((bookmark) => (
        <Card key={bookmark.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  <Link href={`/jobs/${bookmark.job.id}`} className="hover:text-primary">
                    {bookmark.job.title}
                  </Link>
                </CardTitle>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Building className="mr-1 h-4 w-4" />
                  {bookmark.job.company.name}
                </div>
              </div>
              <Badge variant="secondary">{bookmark.job.type.replace("_", " ")}</Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground line-clamp-2">
              {bookmark.job.description}
            </p>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <MapPin className="mr-1 h-4 w-4" />
                {bookmark.job.location}
                {bookmark.job.isRemote && " (Remote)"}
              </div>
              <div className="flex items-center">
                <DollarSign className="mr-1 h-4 w-4" />
                {formatSalary(bookmark.job.salaryMin, bookmark.job.salaryMax)}
              </div>
              <div className="flex items-center">
                <Clock className="mr-1 h-4 w-4" />
                Posted {formatDate(bookmark.job.createdAt)}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button asChild size="sm">
                <Link href={`/jobs/${bookmark.job.id}`}>
                  <ExternalLink className="mr-1 h-4 w-4" />
                  View Job
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeBookmark(bookmark.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="mr-1 h-4 w-4" />
                Remove
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
