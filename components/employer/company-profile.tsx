"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { 
  Building, 
  MapPin, 
  Globe, 
  Users, 
  Briefcase, 
  FileText,
  Edit,
  Save,
  Loader2,
  ExternalLink,
  TrendingUp
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface JobStat {
  status: string
  _count: { id: number }
}

interface User {
  name: string
  email: string
}

interface Company {
  id: string
  name: string
  description?: string
  website?: string
  location?: string
  logoUrl?: string
  industry?: string
  companySize?: string
  foundedYear?: number
}

interface EmployerProfile {
  id: string
  userId: string
  companyId: string
  position?: string
  isPrimary: boolean
  company: Company
}

interface CompanyProfileProps {
  profile: EmployerProfile
  user: User
  jobStats: JobStat[]
  totalApplications: number
  userId: string
}

export function CompanyProfile({ 
  profile, 
  user, 
  jobStats, 
  totalApplications,
  userId
}: CompanyProfileProps) {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    companyName: profile.company.name || "",
    description: profile.company.description || "",
    website: profile.company.website || "",
    location: profile.company.location || "",
    industry: profile.company.industry || "",
    companySize: profile.company.companySize || "",
    foundedYear: profile.company.foundedYear?.toString() || "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.companyName.trim()) {
      toast({
        title: "Validation Error",
        description: "Company name is required",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/profile?userId=${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName: formData.companyName,
          description: formData.description,
          website: formData.website,
          location: formData.location,
          industry: formData.industry,
          companySize: formData.companySize,
          foundedYear: formData.foundedYear ? parseInt(formData.foundedYear) : null,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Company profile updated successfully!",
        })
        setIsEditing(false)
        // Refresh the page to show updated data
        window.location.reload()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Failed to update profile")
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const totalJobs = jobStats.reduce((sum, stat) => sum + stat._count.id, 0)
  const activeJobs = jobStats.find(stat => stat.status === "ACTIVE")?._count.id || 0

  return (
    <div className="space-y-6">
      {/* Company Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profile.company.logoUrl || ""} alt={profile.company.name} />
              <AvatarFallback className="text-lg">
                <Building className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{profile.company.name}</h2>
                  <p className="text-muted-foreground">{user.name} • {user.email} • {profile.position}</p>
                  {profile.company.industry && (
                    <Badge variant="outline" className="mt-2">
                      {profile.company.industry}
                    </Badge>
                  )}
                </div>
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  variant="outline"
                  size="sm"
                >
                  {isEditing ? (
                    <>
                      <Edit className="mr-2 h-4 w-4" />
                      Cancel
                    </>
                  ) : (
                    <>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Profile
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Company Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange("companyName", e.target.value)}
                      placeholder="Enter company name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Company Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      placeholder="Describe your company, mission, and values..."
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={formData.website}
                        onChange={(e) => handleInputChange("website", e.target.value)}
                        placeholder="https://example.com"
                        type="url"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => handleInputChange("location", e.target.value)}
                        placeholder="City, State/Country"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        value={formData.industry}
                        onChange={(e) => handleInputChange("industry", e.target.value)}
                        placeholder="e.g., Technology, Healthcare"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="companySize">Company Size</Label>
                      <Input
                        id="companySize"
                        value={formData.companySize}
                        onChange={(e) => handleInputChange("companySize", e.target.value)}
                        placeholder="e.g., 10-50 employees"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="foundedYear">Founded Year</Label>
                      <Input
                        id="foundedYear"
                        value={formData.foundedYear}
                        onChange={(e) => handleInputChange("foundedYear", e.target.value)}
                        placeholder="e.g., 2020"
                        type="number"
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              ) : (
                                 <div className="space-y-4">
                   {profile.company.description && (
                     <div>
                       <h4 className="font-medium mb-2">About</h4>
                       <p className="text-muted-foreground">{profile.company.description}</p>
                     </div>
                   )}

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {profile.company.website && (
                       <div className="flex items-center gap-2">
                         <Globe className="h-4 w-4 text-muted-foreground" />
                         <a 
                           href={profile.company.website} 
                           target="_blank" 
                           rel="noopener noreferrer"
                           className="text-primary hover:underline flex items-center gap-1"
                         >
                           {profile.company.website}
                           <ExternalLink className="h-3 w-3" />
                         </a>
                       </div>
                     )}

                     {profile.company.location && (
                       <div className="flex items-center gap-2">
                         <MapPin className="h-4 w-4 text-muted-foreground" />
                         <span className="text-muted-foreground">{profile.company.location}</span>
                       </div>
                     )}

                     {profile.company.companySize && (
                       <div className="flex items-center gap-4">
                         <Users className="h-4 w-4 text-muted-foreground" />
                         <span className="text-muted-foreground">{profile.company.companySize}</span>
                       </div>
                     )}

                     {profile.company.foundedYear && (
                       <div className="flex items-center gap-2">
                         <Building className="h-4 w-4 text-muted-foreground" />
                         <span className="text-muted-foreground">Founded {profile.company.foundedYear}</span>
                       </div>
                     )}
                   </div>
                 </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Statistics */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Company Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Total Jobs</span>
                </div>
                <span className="font-semibold">{totalJobs}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Active Jobs</span>
                </div>
                <span className="font-semibold">{activeJobs}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Applications</span>
                </div>
                <span className="font-semibold">{totalApplications}</span>
              </div>

              <Separator />

              <div className="text-center">
                <Button asChild variant="outline" className="w-full">
                  <a href="/employer/jobs/new">
                    <Briefcase className="mr-2 h-4 w-4" />
                    Post New Job
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full justify-start">
                <a href="/employer/jobs">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Manage Jobs
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <a href="/employer/applications">
                  <FileText className="mr-2 h-4 w-4" />
                  View Applications
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <a href="/messages">
                  <Users className="mr-2 h-4 w-4" />
                  Messages
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
