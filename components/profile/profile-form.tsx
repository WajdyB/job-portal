"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Building, Save, Loader2, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  jobSeekerProfile?: {
    bio?: string
    skills: string[]
    experience?: string
    education?: string
    location?: string
    phone?: string
    resumeUrl?: string
    website?: string
  }
  employerProfile?: {
    company: {
      name: string
      description?: string
      website?: string
      location?: string
      phone?: string
      logoUrl?: string
      industry?: string
      companySize?: string
      foundedYear?: number
    }
  }
}

interface ProfileFormProps {
  userId: string
  userRole: string
}

export function ProfileForm({ userId, userRole }: ProfileFormProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newSkill, setNewSkill] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchProfile()
  }, [userId])

  const fetchProfile = async () => {
    try {
      const response = await fetch(`/api/profile?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!profile) return

    setSaving(true)
    try {
      const response = await fetch(`/api/profile?userId=${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Profile updated successfully",
        })
      } else {
        throw new Error("Failed to update profile")
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const addSkill = () => {
    if (!newSkill.trim() || !profile?.jobSeekerProfile) return

    const updatedProfile = {
      ...profile,
      jobSeekerProfile: {
        ...profile.jobSeekerProfile,
        skills: [...profile.jobSeekerProfile.skills, newSkill.trim()],
      },
    }
    setProfile(updatedProfile)
    setNewSkill("")
  }

  const removeSkill = (skillToRemove: string) => {
    if (!profile?.jobSeekerProfile) return

    const updatedProfile = {
      ...profile,
      jobSeekerProfile: {
        ...profile.jobSeekerProfile,
        skills: profile.jobSeekerProfile.skills.filter(skill => skill !== skillToRemove),
      },
    }
    setProfile(updatedProfile)
  }

  const updateField = (field: string, value: any) => {
    if (!profile) return

    if (userRole === "JOB_SEEKER" && profile.jobSeekerProfile) {
      setProfile({
        ...profile,
        jobSeekerProfile: {
          ...profile.jobSeekerProfile,
          [field]: value,
        },
      })
    } else if (userRole === "EMPLOYER" && profile.employerProfile) {
      setProfile({
        ...profile,
        employerProfile: {
          ...profile.employerProfile,
          [field]: value,
        },
      })
    } else {
      setProfile({
        ...profile,
        [field]: value,
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-muted-foreground">Failed to load profile</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Basic Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profile.name || ""}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email || ""}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="Enter your email"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Badge variant="secondary">{profile.role.replace("_", " ")}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Role-specific Profile */}
      {userRole === "JOB_SEEKER" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Job Seeker Profile</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={profile.jobSeekerProfile?.bio || ""}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="Tell us about yourself, your career goals, and what you're looking for..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Skills</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill (e.g., React, Python, Project Management)"
                  onKeyPress={(e) => e.key === "Enter" && addSkill()}
                />
                <Button onClick={addSkill} variant="outline" type="button">
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.jobSeekerProfile?.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground" onClick={() => removeSkill(skill)}>
                    {skill} <X className="ml-1 h-3 w-3" />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="experience">Work Experience</Label>
                <Textarea
                  id="experience"
                  value={profile.jobSeekerProfile?.experience || ""}
                  onChange={(e) => updateField("experience", e.target.value)}
                  placeholder="Describe your work experience, roles, and achievements..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="education">Education</Label>
                <Textarea
                  id="education"
                  value={profile.jobSeekerProfile?.education || ""}
                  onChange={(e) => updateField("education", e.target.value)}
                  placeholder="Your educational background, degrees, certifications..."
                  rows={3}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={profile.jobSeekerProfile?.location || ""}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="City, State, Country"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={profile.jobSeekerProfile?.phone || ""}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="Phone number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="resumeUrl">Resume URL</Label>
                <Input
                  id="resumeUrl"
                  value={profile.jobSeekerProfile?.resumeUrl || ""}
                  onChange={(e) => updateField("resumeUrl", e.target.value)}
                  placeholder="Link to your resume (Google Drive, Dropbox, etc.)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Personal Website</Label>
                <Input
                  id="website"
                  value={profile.jobSeekerProfile?.website || ""}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="Your portfolio or personal website"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {userRole === "EMPLOYER" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>Company Profile</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                value={profile.employerProfile?.company?.name || ""}
                onChange={(e) => updateField("companyName", e.target.value)}
                placeholder="Enter your company name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Company Description</Label>
              <Textarea
                id="description"
                value={profile.employerProfile?.company?.description || ""}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your company, mission, values, and what makes you unique..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website">Company Website</Label>
                <Input
                  id="website"
                  value={profile.employerProfile?.company?.website || ""}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="Company website URL"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="logoUrl">Company Logo URL</Label>
                <Input
                  id="logoUrl"
                  value={profile.employerProfile?.company?.logoUrl || ""}
                  onChange={(e) => updateField("logoUrl", e.target.value)}
                  placeholder="Link to your company logo"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Company Location</Label>
                <Input
                  id="location"
                  value={profile.employerProfile?.company?.location || ""}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="City, State, Country"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Company Phone</Label>
                <Input
                  id="phone"
                  value={profile.employerProfile?.company?.phone || ""}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="Company phone number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Input
                  id="industry"
                  value={profile.employerProfile?.company?.industry || ""}
                  onChange={(e) => updateField("industry", e.target.value)}
                  placeholder="e.g., Technology, Healthcare, Finance"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companySize">Company Size</Label>
                <Select
                  value={profile.employerProfile?.company?.companySize || ""}
                  onValueChange={(value) => updateField("companySize", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select company size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-10">1-10 employees</SelectItem>
                    <SelectItem value="11-50">11-50 employees</SelectItem>
                    <SelectItem value="51-200">51-200 employees</SelectItem>
                    <SelectItem value="201-500">201-500 employees</SelectItem>
                    <SelectItem value="500+">500+ employees</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="min-w-[120px]">
          {saving ? (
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
    </div>
  )
}
