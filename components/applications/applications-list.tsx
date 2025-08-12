"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Clock, Building, MapPin, DollarSign, FileText, Trash2 } from "lucide-react"
import Link from "next/link"

interface Application {
  id: string
  job: {
    id: string
    title: string
    location: string
    salaryMin?: number
    salaryMax?: number
    company: {
      name: string
      logoUrl?: string
    }
  }
  coverLetter?: string
  status: "PENDING" | "SHORTLISTED" | "REJECTED" | "ACCEPTED"
  createdAt: string
}

interface ApplicationsListProps {
  userId: string
}

export function ApplicationsList({ userId }: ApplicationsListProps) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)

  useEffect(() => {
    fetchApplications()
  }, [userId])

  const fetchApplications = async () => {
    try {
      const response = await fetch(`/api/applications?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setApplications(data)
      }
    } catch (error) {
      console.error("Error fetching applications:", error)
    } finally {
      setLoading(false)
    }
  }

  const deleteApplication = async (applicationId: string) => {
    if (!confirm("Are you sure you want to withdraw this application?")) return

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setApplications(applications.filter(app => app.id !== applicationId))
      }
    } catch (error) {
      console.error("Error deleting application:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "SHORTLISTED":
        return "bg-green-100 text-green-800"
      case "REJECTED":
        return "bg-red-100 text-red-800"
      case "ACCEPTED":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-secondary text-secondary-foreground"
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

  if (applications.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
          <p className="text-muted-foreground mb-4">
            Start applying to jobs to see your applications here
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
      {applications.map((application) => (
        <Card key={application.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  <Link href={`/jobs/${application.job.id}`} className="hover:text-primary">
                    {application.job.title}
                  </Link>
                </CardTitle>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Building className="mr-1 h-4 w-4" />
                  {application.job.company.name}
                </div>
              </div>
              <Badge className={getStatusColor(application.status)}>
                {application.status.replace("_", " ")}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <MapPin className="mr-1 h-4 w-4" />
                {application.job.location}
              </div>
              <div className="flex items-center">
                <DollarSign className="mr-1 h-4 w-4" />
                {formatSalary(application.job.salaryMin, application.job.salaryMax)}
              </div>
              <div className="flex items-center">
                <Clock className="mr-1 h-4 w-4" />
                Applied {formatDate(application.createdAt)}
              </div>
            </div>

            {application.coverLetter && (
              <div className="pt-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <FileText className="mr-1 h-4 w-4" />
                      View Cover Letter
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Cover Letter</DialogTitle>
                      <DialogDescription>
                        Your cover letter for {application.job.title} at {application.job.company.name}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <p className="whitespace-pre-wrap">{application.coverLetter}</p>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button asChild size="sm">
                <Link href={`/jobs/${application.job.id}`}>View Job</Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => deleteApplication(application.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="mr-1 h-4 w-4" />
                Withdraw
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
