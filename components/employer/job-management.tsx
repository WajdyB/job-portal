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
  Edit, 
  Users, 
  CheckCircle, 
  XCircle,
  Clock,
  FileText
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

interface Job {
  id: string
  title: string
  location: string
  type: string
  status: string
  createdAt: string
  _count: {
    applications: number
  }
}

interface JobManagementProps {
  jobs: Job[]
}

export function JobManagement({ jobs }: JobManagementProps) {
  const { toast } = useToast()
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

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

  const updateJobStatus = async (jobId: string, newStatus: string) => {
    setUpdatingStatus(jobId)
    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Job status updated to ${newStatus}`,
        })
        // Refresh the page to show updated status
        window.location.reload()
      } else {
        throw new Error("Failed to update job status")
      }
    } catch (error) {
      console.error("Error updating job status:", error)
      toast({
        title: "Error",
        description: "Failed to update job status",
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

  if (jobs.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No jobs posted yet</h3>
          <p className="text-muted-foreground mb-4">
            Start by posting your first job to attract candidates
          </p>
          <Button asChild>
            <Link href="/employer/jobs/new">Post Your First Job</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Job Postings ({jobs.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job Title</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Applications</TableHead>
              <TableHead>Posted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell className="font-medium">
                  <Link 
                    href={`/employer/jobs/${job.id}`}
                    className="hover:text-primary hover:underline"
                  >
                    {job.title}
                  </Link>
                </TableCell>
                <TableCell>{job.location}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getTypeColor(job.type)}>
                    {job.type.replace("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(job.status)}>
                    {job.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    {job._count.applications}
                  </div>
                </TableCell>
                <TableCell>{formatDate(job.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/employer/jobs/${job.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/employer/jobs/${job.id}/edit`}>
                        <Edit className="h-4 w-4" />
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
                          <Link href="/employer/applications">
                            <Users className="mr-2 h-4 w-4" />
                            View Applications
                          </Link>
                        </DropdownMenuItem>
                        
                        {job.status === "ACTIVE" && (
                          <DropdownMenuItem 
                            onClick={() => updateJobStatus(job.id, "CLOSED")}
                            disabled={updatingStatus === job.id}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Close Job
                          </DropdownMenuItem>
                        )}
                        
                        {job.status === "CLOSED" && (
                          <DropdownMenuItem 
                            onClick={() => updateJobStatus(job.id, "ACTIVE")}
                            disabled={updatingStatus === job.id}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Reopen Job
                          </DropdownMenuItem>
                        )}
                        
                        {job.status === "DRAFT" && (
                          <DropdownMenuItem 
                            onClick={() => updateJobStatus(job.id, "ACTIVE")}
                            disabled={updatingStatus === job.id}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Publish Job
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
