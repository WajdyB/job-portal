"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { 
  User, 
  Mail, 
  MapPin, 
  Calendar, 
  FileText, 
  Download, 
  Briefcase,
  GraduationCap,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft,
  MessageSquare
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

interface Job {
  id: string
  title: string
  description: string
  location: string
  type: string
  category: string
  salaryMin?: number
  salaryMax?: number
  isRemote: boolean
  requirements: string[]
}

interface JobSeekerProfile {
  bio?: string
  location?: string
  skills: string[]
  experience?: string
  education?: string
  resumeUrl?: string
}

interface User {
  id: string
  name: string
  email: string
  jobSeekerProfile?: JobSeekerProfile
}

interface Application {
  id: string
  status: string
  coverLetter?: string
  createdAt: string
  job: Job
  user: User
}

interface ApplicationDetailsProps {
  application: Application
}

export function ApplicationDetails({ application }: ApplicationDetailsProps) {
  const { toast } = useToast()
  const router = useRouter()
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const handleMessageCandidate = () => {
    // Navigate to messages page with the candidate pre-selected
    router.push(`/messages?recipient=${application.user.id}`)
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case "FULL_TIME":
        return "bg-blue-100 text-blue-800"
      case "PART_TIME":
        return "bg-purple-100 text-purple-800"
      case "CONTRACT":
        return "bg-orange-100 text-orange-800"
      case "INTERNSHIP":
        return "bg-pink-100 text-pink-800"
      case "FREELANCE":
        return "bg-indigo-100 text-indigo-800"
      default:
        return "bg-secondary text-secondary-foreground"
    }
  }

  const updateApplicationStatus = async (newStatus: string) => {
    setUpdatingStatus(true)
    try {
      const response = await fetch(`/api/applications/${application.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Application status updated to ${newStatus}`,
        })
        // Refresh the page to show updated status
        window.location.reload()
      } else {
        throw new Error("Failed to update application status")
      }
    } catch (error) {
      console.error("Error updating application status:", error)
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      })
    } finally {
      setUpdatingStatus(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "Salary not specified"
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `From $${min.toLocaleString()}`
    if (max) return `Up to $${max.toLocaleString()}`
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/employer/applications">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Applications
          </Link>
        </Button>
        <Badge className={getStatusColor(application.status)}>
          {application.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidate Information */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Candidate Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src="" alt={application.user.name} />
                  <AvatarFallback>
                    {application.user.name.split(" ").map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{application.user.name}</h3>
                  <p className="text-sm text-muted-foreground">{application.user.email}</p>
                </div>
              </div>

              {application.user.jobSeekerProfile?.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {application.user.jobSeekerProfile.location}
                </div>
              )}

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Applied on {formatDate(application.createdAt)}
              </div>

              {application.user.jobSeekerProfile?.resumeUrl && (
                <Button asChild variant="outline" className="w-full">
                  <a href={application.user.jobSeekerProfile.resumeUrl} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-2 h-4 w-4" />
                    Download Resume
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Skills */}
          {application.user.jobSeekerProfile?.skills && application.user.jobSeekerProfile.skills.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {application.user.jobSeekerProfile.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bio */}
          {application.user.jobSeekerProfile?.bio && (
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {application.user.jobSeekerProfile.bio}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Job Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{application.job.title}</h3>
                <div className="flex items-center gap-4 mt-2">
                  <Badge variant="outline" className={getTypeColor(application.job.type)}>
                    {application.job.type.replace("_", " ")}
                  </Badge>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {application.job.location}
                  </div>
                  {application.job.isRemote && (
                    <Badge variant="outline">Remote</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Category:</span>
                  <p className="text-muted-foreground">{application.job.category}</p>
                </div>
                <div>
                  <span className="font-medium">Salary:</span>
                  <p className="text-muted-foreground">{formatSalary(application.job.salaryMin, application.job.salaryMax)}</p>
                </div>
              </div>

              <div>
                <span className="font-medium text-sm">Requirements:</span>
                <ul className="mt-2 space-y-1">
                  {application.job.requirements.map((requirement, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary">•</span>
                      {requirement}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Cover Letter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Cover Letter
              </CardTitle>
            </CardHeader>
            <CardContent>
              {application.coverLetter ? (
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {application.coverLetter}
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground italic">No cover letter provided</p>
              )}
            </CardContent>
          </Card>

          {/* Experience & Education */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {application.user.jobSeekerProfile?.experience && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    Experience
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {application.user.jobSeekerProfile.experience}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {application.user.jobSeekerProfile?.education && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" />
                    Education
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {application.user.jobSeekerProfile.education}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Action Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>Application Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button 
                  onClick={handleMessageCandidate}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  Message Candidate
                </Button>
                {application.status === "PENDING" && (
                  <>
                    <Button 
                      onClick={() => updateApplicationStatus("SHORTLISTED")}
                      disabled={updatingStatus}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Shortlist
                    </Button>
                    <Button 
                      onClick={() => updateApplicationStatus("REJECTED")}
                      disabled={updatingStatus}
                      variant="destructive"
                      className="flex items-center gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                  </>
                )}

                {application.status === "SHORTLISTED" && (
                  <>
                    <Button 
                      onClick={() => updateApplicationStatus("ACCEPTED")}
                      disabled={updatingStatus}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Accept
                    </Button>
                    <Button 
                      onClick={() => updateApplicationStatus("REJECTED")}
                      disabled={updatingStatus}
                      variant="destructive"
                      className="flex items-center gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                  </>
                )}

                {application.status === "REJECTED" && (
                  <Button 
                    onClick={() => updateApplicationStatus("PENDING")}
                    disabled={updatingStatus}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Clock className="h-4 w-4" />
                    Reconsider
                  </Button>
                )}

                {application.status === "ACCEPTED" && (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Application Accepted</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
