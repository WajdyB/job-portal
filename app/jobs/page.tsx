"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobCard } from "@/components/jobs/job-card"
import { JobFilters } from "@/components/jobs/job-filters"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [filteredJobs, setFilteredJobs] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const response = await fetch("/api/jobs")
      const data = await response.json()
      setJobs(data)
      setFilteredJobs(data)
    } catch (error) {
      console.error("Error fetching jobs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFiltersChange = (filters: any) => {
    let filtered = [...jobs]

    // Apply search filter
    if (filters.search) {
      filtered = filtered.filter(
        (job: any) =>
          job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          job.description.toLowerCase().includes(filters.search.toLowerCase()) ||
          job.company.name.toLowerCase().includes(filters.search.toLowerCase()),
      )
    }

    // Apply location filter
    if (filters.location) {
      filtered = filtered.filter((job: any) => job.location.toLowerCase().includes(filters.location.toLowerCase()))
    }

    // Apply type filter
    if (filters.type) {
      filtered = filtered.filter((job: any) => job.type === filters.type)
    }

    // Apply category filter
    if (filters.category) {
      filtered = filtered.filter((job: any) => job.category === filters.category)
    }

    // Apply salary filter
    if (filters.salaryMin) {
      filtered = filtered.filter((job: any) => job.salaryMin && job.salaryMin >= Number.parseInt(filters.salaryMin))
    }

    // Apply remote filter
    if (filters.isRemote) {
      filtered = filtered.filter((job: any) => job.isRemote)
    }

    setFilteredJobs(filtered)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    handleFiltersChange({ search: searchTerm })
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading jobs...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Find Jobs</h1>
          <p className="text-muted-foreground">Discover your next career opportunity</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search jobs, companies, keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <JobFilters onFiltersChange={handleFiltersChange} />
          </div>

          {/* Jobs List */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex justify-between items-center">
              <p className="text-sm text-muted-foreground">{filteredJobs.length} jobs found</p>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No jobs found matching your criteria.</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilteredJobs(jobs)
                    setSearchTerm("")
                  }}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredJobs.map((job: any) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
