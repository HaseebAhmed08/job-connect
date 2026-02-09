'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, MapPin, DollarSign, Clock, Building2, Send, Search, Filter, ExternalLink, CheckCircle } from 'lucide-react';

interface Company {
  id: string;
  name: string;
  logo?: string;
  location?: string;
  industry?: string;
}

interface Application {
  id: string;
  status: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  jobType?: string;
  experience?: string;
  skills?: string;
  status: string;
  createdAt: string;
  company: Company;
  applications: Application[];
}

export default function JobsPage() {
  const { user, token } = useAuthStore();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobType, setSelectedJobType] = useState('all');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyDialog, setShowApplyDialog] = useState(false);

  const fetchJobs = async () => {
    if (!token) return;

    try {
      const response = await fetch('/api/jobs', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      if (response.ok) {
        setJobs(data.jobs || []);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCompanies = async () => {
    if (!token) return;

    try {
      const response = await fetch('/api/companies', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      if (response.ok) {
        setCompanies(data.companies || []);
      }
    } catch (error) {
      console.error('Failed to fetch companies:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchCompanies();
  }, [token]);

  const handleApply = async () => {
    if (!selectedJob || !token) return;

    setIsApplying(true);
    try {
      const response = await fetch('/api/jobs/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          jobId: selectedJob.id,
          coverLetter
        })
      });

      const data = await response.json();
      if (response.ok) {
        toast({
          title: 'Application submitted!',
          description: `You've applied to ${selectedJob.title} at ${selectedJob.company.name}`
        });
        setShowApplyDialog(false);
        setCoverLetter('');
        fetchJobs();
      } else {
        throw new Error(data.error || 'Failed to apply');
      }
    } catch (error: any) {
      console.error('Failed to apply:', error);
      toast({
        title: 'Application failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsApplying(false);
    }
  };

  const hasApplied = (job: Job) => {
    return job.applications.length > 0;
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (job.description && job.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = selectedJobType === 'all' || job.jobType === selectedJobType;
    return matchesSearch && matchesType;
  });

  const getSalaryRange = (job: Job) => {
    if (job.salaryMin && job.salaryMax) {
      return `${job.currency || '$'}${job.salaryMin.toLocaleString()} - ${job.currency || '$'}${job.salaryMax.toLocaleString()}`;
    } else if (job.salaryMin) {
      return `${job.currency || '$'}${job.salaryMin.toLocaleString()}+`;
    }
    return 'Competitive';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Jobs</h1>
            <p className="text-slate-600 dark:text-slate-400">Discover your next opportunity</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Briefcase className="w-4 h-4 mr-2" />
                Post a Job
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Post a New Job</DialogTitle>
                <DialogDescription>Fill in the details to post a job opening</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Job Title</Label>
                  <Input placeholder="e.g., Senior Software Engineer" />
                </div>
                <div>
                  <Label>Company</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map(company => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Location</Label>
                  <Input placeholder="e.g., Remote, New York, NY" />
                </div>
                <div>
                  <Label>Job Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select job type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Salary</Label>
                    <Input type="number" placeholder="50000" />
                  </div>
                  <div>
                    <Label>Max Salary</Label>
                    <Input type="number" placeholder="100000" />
                  </div>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea placeholder="Job description and requirements..." className="min-h-[150px]" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline">Cancel</Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700">Post Job</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search jobs, companies, or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedJobType} onValueChange={setSelectedJobType}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Job Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Full-time">Full-time</SelectItem>
            <SelectItem value="Part-time">Part-time</SelectItem>
            <SelectItem value="Contract">Contract</SelectItem>
            <SelectItem value="Remote">Remote</SelectItem>
            <SelectItem value="Internship">Internship</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Jobs List */}
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mt-2" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="text-slate-400 mb-4">
                <Briefcase className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No jobs found</h3>
              <p className="text-slate-600 dark:text-slate-400">Try adjusting your search or filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedJob(job)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                          <CardTitle className="text-xl">{job.title}</CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <span className="font-medium text-slate-900 dark:text-slate-100">{job.company.name}</span>
                            {job.company.industry && <span>• {job.company.industry}</span>}
                          </CardDescription>
                        </div>
                      </div>
                      {hasApplied(job) && (
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Applied
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-400">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                      )}
                      {job.jobType && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {job.jobType}
                        </span>
                      )}
                      {job.experience && (
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {job.experience}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {getSalaryRange(job)}
                      </span>
                    </div>
                    {job.skills && (
                      <div className="flex flex-wrap gap-2">
                        {JSON.parse(job.skills).slice(0, 4).map((skill: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {job.description}
                    </p>
                  </CardContent>
                  <Separator />
                  <CardFooter className="justify-between">
                    <span className="text-xs text-slate-500">Posted {formatDate(job.createdAt)}</span>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowApplyDialog(true);
                      }}
                      disabled={hasApplied(job)}
                      className={hasApplied(job) ? '' : 'bg-emerald-600 hover:bg-emerald-700'}
                    >
                      {hasApplied(job) ? 'Applied' : 'Apply Now'}
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Job Details Dialog */}
      <Dialog open={!!selectedJob && !showApplyDialog} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedJob && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-emerald-600" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl">{selectedJob.title}</DialogTitle>
                    <DialogDescription className="text-base mt-1">
                      {selectedJob.company.name} • {selectedJob.company.industry}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-6 pr-4">
                  <div className="flex flex-wrap gap-3">
                    {selectedJob.location && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {selectedJob.location}
                      </Badge>
                    )}
                    {selectedJob.jobType && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {selectedJob.jobType}
                      </Badge>
                    )}
                    {selectedJob.experience && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />
                        {selectedJob.experience}
                      </Badge>
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-2">Salary</h3>
                    <p className="text-slate-600 dark:text-slate-400">{getSalaryRange(selectedJob)}</p>
                  </div>

                  {selectedJob.skills && (
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Required Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {JSON.parse(selectedJob.skills).map((skill: string, i: number) => (
                          <Badge key={i} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold text-lg mb-2">Job Description</h3>
                    <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
                      {selectedJob.description.split('\n').map((paragraph, i) => (
                        <p key={i} className="mb-2">{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedJob(null)}>
                  Close
                </Button>
                <Button
                  onClick={() => {
                    setSelectedJob(null);
                    setShowApplyDialog(true);
                  }}
                  disabled={hasApplied(selectedJob)}
                  className={hasApplied(selectedJob) ? '' : 'bg-emerald-600 hover:bg-emerald-700'}
                >
                  {hasApplied(selectedJob) ? 'Applied' : 'Apply for this Job'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Apply Dialog */}
      <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for {selectedJob?.title}</DialogTitle>
            <DialogDescription>at {selectedJob?.company.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="cover-letter">Cover Letter</Label>
              <Textarea
                id="cover-letter"
                placeholder="Tell us why you're interested in this position..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="min-h-[150px]"
              />
            </div>
            <div>
              <Label htmlFor="resume">Resume URL</Label>
              <Input
                id="resume"
                type="url"
                placeholder="https://drive.google.com/your-resume"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApplyDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={isApplying}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isApplying ? 'Submitting...' : 'Submit Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
