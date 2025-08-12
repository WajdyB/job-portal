"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Building, 
  Briefcase, 
  Users, 
  FileText, 
  Plus, 
  Eye, 
  Clock, 
  TrendingUp,
  MapPin,
  DollarSign
} from "lucide-react"
import Link from "next/link"

interface EmployerProfile {
  id: string
  company: {
    name: string
    logoUrl?: string
    industry?: string
    location?: string
  } | null
}

interface JobStat {
  status: string
  _count: { id: number }
}

interface RecentApplication {
  id: string
  status: string
  createdAt: string
  job: {
    title: string
  }
  user: {
    name: string
    email: string
  }
}

interface ActiveJob {
  id: string
  title: string
  location: string
  type: string
  salaryMin?: number
  salaryMax?: number
  createdAt: string
  _count: {
    applications: number
  }
}

interface EmployerDashboardProps {
  employerProfile: EmployerProfile
  jobStats: JobStat[]
  recentApplications: RecentApplication[]
  activeJobs: ActiveJob[]
}

export function EmployerDashboard({
  employerProfile,
  jobStats,
  recentApplications,
  activeJobs,
}: EmployerDashboardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800"
      case "CLOSED":
        return "bg-red-100 text-red-800"
      case "DRAFT":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-secondary text-secondary-foreground"
    }
  }

  const getApplicationStatusColor = (status: string) => {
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

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "Salary not specified"
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `From $${min.toLocaleString()}`
    if (max) return `Up to $${max.toLocaleString()}`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  const totalJobs = jobStats.reduce((sum, stat) => sum + stat._count.id, 0)
  const activeJobsCount = jobStats.find(stat => stat.status === "ACTIVE")?._count.id || 0
  const totalApplications = recentApplications.length

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={employerProfile.company?.logoUrl || ""} alt={employerProfile.company?.name || ""} />
          <AvatarFallback>
            <Building className="h-8 w-8" />
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold">Welcome back!</h1>
          <p className="text-muted-foreground">
            Manage your job postings and applications at {employerProfile.company?.name || "your company"}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        <Button asChild size="lg">
          <Link href="/employer/jobs/new">
            <Plus className="mr-2 h-4 w-4" />
            Post New Job
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/employer/jobs">
            <Briefcase className="mr-2 h-4 w-4" />
            Manage Jobs
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/employer/applications">
            <FileText className="mr-2 h-4 w-4" />
            View Applications
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/employer/profile">
            <Building className="mr-2 h-4 w-4" />
            Company Profile
          </Link>
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJobs}</div>
            <p className="text-xs text-muted-foreground">
              All time job postings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeJobsCount}</div>
            <p className="text-xs text-muted-foreground">
              Currently accepting applications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalApplications}</div>
            <p className="text-xs text-muted-foreground">
              Across all job postings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Company</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employerProfile.company?.industry || "N/A"}</div>
            <p className="text-xs text-muted-foreground">
              Industry
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Recent Applications
            </CardTitle>
            <CardDescription>
              Latest job applications from candidates
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentApplications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No applications yet</p>
                <p className="text-sm">Applications will appear here once candidates apply</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentApplications.map((application) => (
                  <div key={application.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{application.user.name}</h4>
                        <Badge className={getApplicationStatusColor(application.status)}>
                          {application.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Applied for {application.job.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {timeAgo(application.createdAt)}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/employer/applications/${application.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                ))}
                <div className="text-center pt-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/employer/applications">View All Applications</Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Jobs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Active Jobs
            </CardTitle>
            <CardDescription>
              Jobs currently accepting applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeJobs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active jobs</p>
                <p className="text-sm">Post a job to start receiving applications</p>
                <Button asChild className="mt-4">
                  <Link href="/employer/jobs/new">Post Your First Job</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeJobs.map((job) => (
                  <div key={job.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm line-clamp-1">{job.title}</h4>
                      <Badge variant="secondary">{job.type.replace("_", " ")}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        {job._count.applications} applications
                      </div>
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/employer/jobs/${job.id}`}>
                            <Eye className="h-3 w-3" />
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/employer/jobs/${job.id}/edit`}>
                            Edit
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="text-center pt-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/employer/jobs">Manage All Jobs</Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
