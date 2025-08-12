"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { 
  MoreHorizontal, 
  Eye, 
  User, 
  Mail, 
  MapPin,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

interface Application {
  id: string
  status: string
  coverLetter?: string
  createdAt: string
  job: {
    title: string
    location: string
  }
  user: {
    name: string
    email: string
    jobSeekerProfile?: {
      location?: string
      skills: string[]
    }
  }
}

interface ApplicationsManagementProps {
  applications: Application[]
}

export function ApplicationsManagement({ applications }: ApplicationsManagementProps) {
  const { toast } = useToast()
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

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

  const updateApplicationStatus = async (applicationId: string, newStatus: string) => {
    setUpdatingStatus(applicationId)
    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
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
      setUpdatingStatus(null)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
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

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
          <p className="text-muted-foreground mb-4">
            Applications will appear here once candidates apply to your jobs
          </p>
          <Button asChild>
            <Link href="/employer/jobs/new">Post a Job</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Applications ({applications.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Job</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Applied</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((application) => (
              <TableRow key={application.id}>
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{application.user.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      {application.user.email}
                    </div>
                    {application.user.jobSeekerProfile?.location && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {application.user.jobSeekerProfile.location}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="font-medium">{application.job.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {application.job.location}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {application.user.jobSeekerProfile?.location || "Not specified"}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(application.status)}>
                    {application.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="text-sm">{formatDate(application.createdAt)}</div>
                    <div className="text-xs text-muted-foreground">
                      {timeAgo(application.createdAt)}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/employer/applications/${application.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/employer/applications/${application.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        
                        {application.status === "PENDING" && (
                          <>
                            <DropdownMenuItem 
                              onClick={() => updateApplicationStatus(application.id, "SHORTLISTED")}
                              disabled={updatingStatus === application.id}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Shortlist
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => updateApplicationStatus(application.id, "REJECTED")}
                              disabled={updatingStatus === application.id}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                        
                        {application.status === "SHORTLISTED" && (
                          <>
                            <DropdownMenuItem 
                              onClick={() => updateApplicationStatus(application.id, "ACCEPTED")}
                              disabled={updatingStatus === application.id}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Accept
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => updateApplicationStatus(application.id, "REJECTED")}
                              disabled={updatingStatus === application.id}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                        
                        {application.status === "REJECTED" && (
                          <DropdownMenuItem 
                            onClick={() => updateApplicationStatus(application.id, "PENDING")}
                            disabled={updatingStatus === application.id}
                          >
                            <Clock className="mr-2 h-4 w-4" />
                            Reconsider
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
