"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { 
  Building, 
  MapPin, 
  DollarSign, 
  Clock, 
  Calendar, 
  Users, 
  Globe, 
  Bookmark, 
  BookmarkCheck, 
  Send, 
  ExternalLink,
  Briefcase,
  GraduationCap,
  Loader2
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface Job {
  id: string
  title: string
  description: string
  requirements: string
  location: string
  type: string
  category: string
  salaryMin?: number
  salaryMax?: number
  isRemote: boolean
  status: string
  createdAt: string
  company: {
    id: string
    name: string
    description?: string
    website?: string
    location?: string
    logoUrl?: string
    industry?: string
    companySize?: string
  }
  applications: Array<{
    id: string
    userId: string
    status: string
    createdAt: string
  }>
}

interface RelatedJob {
  id: string
  title: string
  location: string
  type: string
  salaryMin?: number
  salaryMax?: number
  isRemote: boolean
  createdAt: string
  company: {
    name: string
    logoUrl?: string
  }
}

interface JobDetailsProps {
  job: Job
  relatedJobs: RelatedJob[]
  userId?: string
  userRole?: string
}

export function JobDetails({ job, relatedJobs, userId, userRole }: JobDetailsProps) {
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isApplied, setIsApplied] = useState(false)
  const [coverLetter, setCoverLetter] = useState("")
  const [showApplicationDialog, setShowApplicationDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bookmarking, setBookmarking] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (userId) {
      checkApplicationStatus()
      checkBookmarkStatus()
    }
  }, [userId, job.id])

  const checkApplicationStatus = async () => {
    try {
      const response = await fetch(`/api/applications?userId=${userId}&jobId=${job.id}`)
      if (response.ok) {
        const applications = await response.json()
        setIsApplied(applications.length > 0)
      }
    } catch (error) {
      console.error("Error checking application status:", error)
    }
  }

  const checkBookmarkStatus = async () => {
    try {
      const response = await fetch(`/api/bookmarks?userId=${userId}`)
      if (response.ok) {
        const bookmarks = await response.json()
        setIsBookmarked(bookmarks.some((bookmark: any) => bookmark.jobId === job.id))
      }
    } catch (error) {
      console.error("Error checking bookmark status:", error)
    }
  }

  const handleApply = async () => {
    if (!userId) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to apply for this job",
        variant: "destructive",
      })
      return
    }

    if (userRole !== "JOB_SEEKER") {
      toast({
        title: "Access Denied",
        description: "Only job seekers can apply for jobs",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobId: job.id,
          coverLetter,
        }),
      })

      if (response.ok) {
        setIsApplied(true)
        setShowApplicationDialog(false)
        setCoverLetter("")
        toast({
          title: "Application Submitted",
          description: "Your application has been submitted successfully",
        })
      } else {
        const error = await response.json()
        throw new Error(error.error || "Failed to submit application")
      }
    } catch (error) {
      console.error("Error submitting application:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit application",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleBookmark = async () => {
    if (!userId) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to bookmark jobs",
        variant: "destructive",
      })
      return
    }

    setBookmarking(true)
    try {
      if (isBookmarked) {
        // Remove bookmark
        const bookmarks = await fetch(`/api/bookmarks?userId=${userId}`)
        const bookmarkData = await bookmarks.json()
        const bookmark = bookmarkData.find((b: any) => b.jobId === job.id)
        
        if (bookmark) {
          await fetch(`/api/bookmarks/${bookmark.id}`, {
            method: "DELETE",
          })
          setIsBookmarked(false)
          toast({
            title: "Bookmark Removed",
            description: "Job removed from bookmarks",
          })
        }
      } else {
        // Add bookmark
        const response = await fetch("/api/bookmarks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jobId: job.id,
          }),
        })

        if (response.ok) {
          setIsBookmarked(true)
          toast({
            title: "Bookmark Added",
            description: "Job added to bookmarks",
          })
        } else {
          throw new Error("Failed to add bookmark")
        }
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error)
      toast({
        title: "Error",
        description: "Failed to update bookmark",
        variant: "destructive",
      })
    } finally {
      setBookmarking(false)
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
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
    
    const diffInWeeks = Math.floor(diffInDays / 7)
    if (diffInWeeks < 4) return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`
    
    return formatDate(dateString)
  }

  return (
    <div className="space-y-6">
      {/* Job Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16">
                              <AvatarImage src={job.company.logoUrl || ""} alt={job.company.name} />
              <AvatarFallback>
                <Building className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
              <div className="flex items-center gap-2 text-lg text-muted-foreground mb-2">
                <Building className="h-5 w-5" />
                {job.company.name}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {job.location}
                {job.isRemote && (
                  <>
                    <span>•</span>
                    <Globe className="h-4 w-4" />
                    <span>Remote</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={handleBookmark}
            disabled={bookmarking}
          >
            {bookmarking ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isBookmarked ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            {isBookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
          
          {userRole === "JOB_SEEKER" && !isApplied && (
            <Dialog open={showApplicationDialog} onOpenChange={setShowApplicationDialog}>
              <DialogTrigger asChild>
                <Button size="lg" className="min-w-[120px]">
                  Apply Now
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Apply for {job.title}</DialogTitle>
                  <DialogDescription>
                    Submit your application for this position at {job.company.name}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Cover Letter</label>
                    <Textarea
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Write a brief cover letter explaining why you're interested in this position..."
                      rows={4}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleApply}
                      disabled={submitting}
                      className="flex-1"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="mr-2 h-4 w-4" />
                          Submit Application
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowApplicationDialog(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
          
          {isApplied && (
            <Button variant="secondary" size="lg" disabled>
              Applied
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Details */}
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{job.description}</p>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="font-semibold mb-2">Requirements</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{job.requirements}</p>
              </div>
            </CardContent>
          </Card>

          {/* Company Information */}
          <Card>
            <CardHeader>
                              <CardTitle>About {job.company.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {job.company.description && (
                <p className="text-muted-foreground">{job.company.description}</p>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {job.company.industry && (
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{job.company.industry}</span>
                  </div>
                )}
                {job.company.companySize && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{job.company.companySize} employees</span>
                  </div>
                )}
                {job.company.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{job.company.location}</span>
                  </div>
                )}
                {job.company.website && (
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      Visit Website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Job Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Job Type</span>
                <Badge variant="secondary">{job.type.replace("_", " ")}</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Category</span>
                <Badge variant="outline">{job.category}</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Salary</span>
                <span className="text-sm font-medium">{formatSalary(job.salaryMin, job.salaryMax)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Location</span>
                <span className="text-sm font-medium">{job.location}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Posted</span>
                <span className="text-sm font-medium">{timeAgo(job.createdAt)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Applications</span>
                <span className="text-sm font-medium">{job.applications.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Related Jobs */}
          {relatedJobs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Related Jobs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {relatedJobs.map((relatedJob) => (
                  <Link
                    key={relatedJob.id}
                    href={`/jobs/${relatedJob.id}`}
                    className="block p-3 rounded-lg border hover:border-primary transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={relatedJob.company.logoUrl || ""} alt={relatedJob.company.name} />
                        <AvatarFallback>
                          <Building className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm line-clamp-1">{relatedJob.title}</h4>
                        <p className="text-xs text-muted-foreground">{relatedJob.company.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{relatedJob.location}</span>
                          {relatedJob.isRemote && (
                            <>
                              <span className="text-xs text-muted-foreground">•</span>
                              <span className="text-xs text-muted-foreground">Remote</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
