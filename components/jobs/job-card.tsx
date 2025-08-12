"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, DollarSign, Building, MessageSquare } from "lucide-react"

interface JobCardProps {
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
    createdAt: Date | string
    company: {
      name: string
      logoUrl?: string
    }
  }
  showApplyButton?: boolean
}

export function JobCard({ job, showApplyButton = true }: JobCardProps) {
  const router = useRouter()
  
  const handleMessageEmployer = () => {
    // Navigate to messages page with the employer pre-selected
    // We'll need to get the employer's user ID from the job data
    // For now, we'll navigate to messages and let user select manually
    router.push("/messages")
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "Salary not specified"
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `From $${min.toLocaleString()}`
    if (max) return `Up to $${max.toLocaleString()}`
  }

  const timeAgo = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date)
    const now = new Date()
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return "Recently"
    }
    
    const diffInHours = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 24) {
      return `${diffInHours}h ago`
    } else {
      const diffInDays = Math.floor(diffInHours / 24)
      return `${diffInDays}d ago`
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">
              <Link href={`/jobs/${job.id}`} className="hover:text-primary">
                {job.title}
              </Link>
            </CardTitle>
            <div className="flex items-center text-sm text-muted-foreground">
              <Building className="mr-1 h-4 w-4" />
              {job.company.name}
            </div>
          </div>
          <Badge variant="secondary">{job.type.replace("_", " ")}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>

        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          <div className="flex items-center">
            <MapPin className="mr-1 h-4 w-4" />
            {job.location}
            {job.isRemote && " (Remote)"}
          </div>
          <div className="flex items-center">
            <DollarSign className="mr-1 h-4 w-4" />
            {formatSalary(job.salaryMin, job.salaryMax)}
          </div>
          <div className="flex items-center">
            <Clock className="mr-1 h-4 w-4" />
            {timeAgo(job.createdAt)}
          </div>
        </div>

        <Badge variant="outline">{job.category}</Badge>
      </CardContent>

      {showApplyButton && (
        <CardFooter className="flex gap-2">
          <Button asChild className="flex-1">
            <Link href={`/jobs/${job.id}`}>View Details</Link>
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleMessageEmployer}
            className="flex items-center gap-2"
          >
            <MessageSquare className="h-4 w-4" />
            Message
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
