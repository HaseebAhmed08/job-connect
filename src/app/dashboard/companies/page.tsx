'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, MapPin, Globe, Users, Plus, Search, ExternalLink, Star } from 'lucide-react';

interface Company {
  id: string;
  name: string;
  logo?: string;
  coverImage?: string;
  description?: string;
  industry?: string;
  location?: string;
  website?: string;
  size?: string;
  founded?: string;
  isVerified: boolean;
  _count: {
    followers: number;
    jobs: number;
  };
}

export default function CompaniesPage() {
  const { token } = useAuthStore();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Create form state
  const [companyName, setCompanyName] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [companyIndustry, setCompanyIndustry] = useState('');
  const [companyLocation, setCompanyLocation] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [companyFounded, setCompanyFounded] = useState('');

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
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [token]);

  const handleCreateCompany = async () => {
    if (!token) return;

    setIsCreating(true);
    try {
      const response = await fetch('/api/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: companyName,
          description: companyDescription,
          industry: companyIndustry,
          location: companyLocation,
          website: companyWebsite,
          size: companySize,
          founded: companyFounded
        })
      });

      const data = await response.json();
      if (response.ok) {
        toast({
          title: 'Company created!',
          description: `Successfully created ${data.company.name}`
        });
        setShowCreateDialog(false);
        resetForm();
        fetchCompanies();
      } else {
        throw new Error(data.error || 'Failed to create company');
      }
    } catch (error: any) {
      console.error('Failed to create company:', error);
      toast({
        title: 'Creation failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setCompanyName('');
    setCompanyDescription('');
    setCompanyIndustry('');
    setCompanyLocation('');
    setCompanyWebsite('');
    setCompanySize('');
    setCompanyFounded('');
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (company.industry && company.industry.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Companies</h1>
          <p className="text-slate-600 dark:text-slate-400">Discover and connect with companies</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Company
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create a Company Page</DialogTitle>
              <DialogDescription>Set up your company profile on JobConnect</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-4">
                <div>
                  <Label>Company Name *</Label>
                  <Input
                    placeholder="e.g., Google, Microsoft, Startup Inc."
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Industry</Label>
                  <Input
                    placeholder="e.g., Technology, Finance, Healthcare"
                    value={companyIndustry}
                    onChange={(e) => setCompanyIndustry(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Tell us about your company..."
                    value={companyDescription}
                    onChange={(e) => setCompanyDescription(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    placeholder="e.g., San Francisco, CA"
                    value={companyLocation}
                    onChange={(e) => setCompanyLocation(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Website</Label>
                  <Input
                    type="url"
                    placeholder="https://yourcompany.com"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Company Size</Label>
                    <Input
                      placeholder="e.g., 1-10, 11-50, 51-200"
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Founded</Label>
                    <Input
                      type="text"
                      placeholder="e.g., 2010"
                      value={companyFounded}
                      onChange={(e) => setCompanyFounded(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
              <Button
                onClick={handleCreateCompany}
                disabled={!companyName.trim() || isCreating}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isCreating ? 'Creating...' : 'Create Company'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </motion.div>

      {/* Companies Grid */}
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-800" />
                    <div className="flex-1">
                      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mb-2" />
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                    </div>
                  </div>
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
        ) : filteredCompanies.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="text-slate-400 mb-4">
                <Building2 className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No companies found</h3>
              <p className="text-slate-600 dark:text-slate-400">
                {searchTerm ? 'Try a different search term' : 'Be the first to create a company page!'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company, index) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-shadow h-full">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
                        {company.logo ? (
                          <img src={company.logo} alt={company.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <Building2 className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {company.name}
                          {company.isVerified && <Star className="w-4 h-4 text-blue-500 fill-blue-500" />}
                        </CardTitle>
                        {company.industry && (
                          <CardDescription className="text-sm">{company.industry}</CardDescription>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {company.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        {company.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
                      {company.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {company.location}
                        </span>
                      )}
                      {company.size && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {company.size}
                        </span>
                      )}
                      {company.founded && (
                        <span>Est. {company.founded}</span>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Badge variant="secondary" className="text-xs">
                        {company._count.followers} followers
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {company._count.jobs} jobs
                      </Badge>
                    </div>
                  </CardContent>
                  {company.website && (
                    <CardFooter>
                      <Button variant="outline" className="w-full" asChild>
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2"
                        >
                          <Globe className="w-4 h-4" />
                          Visit Website
                        </a>
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
