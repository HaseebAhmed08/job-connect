'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { User, MapPin, Globe, Edit2, Briefcase, Users, Calendar, Mail, Image as ImageIcon } from 'lucide-react';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  headline?: string;
  bio?: string;
  profilePic?: string;
  coverPic?: string;
  location?: string;
  website?: string;
  isAdmin?: boolean;
  createdAt: string;
  _count: {
    posts: number;
    connections: number;
  };
}

export default function ProfilePage() {
  const { user, token, updateUser } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editHeadline, setEditHeadline] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editProfilePic, setEditProfilePic] = useState('');
  const [editCoverPic, setEditCoverPic] = useState('');

  const fetchProfile = async () => {
    if (!token) return;

    try {
      const response = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      if (response.ok) {
        setProfile(data.user);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [token]);

  const handleEdit = () => {
    if (!profile) return;
    setEditName(profile.name);
    setEditHeadline(profile.headline || '');
    setEditBio(profile.bio || '');
    setEditLocation(profile.location || '');
    setEditWebsite(profile.website || '');
    setEditProfilePic(profile.profilePic || '');
    setEditCoverPic(profile.coverPic || '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!token) return;

    setIsSaving(true);
    try {
      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: editName,
          headline: editHeadline,
          bio: editBio,
          location: editLocation,
          website: editWebsite,
          profilePic: editProfilePic,
          coverPic: editCoverPic
        })
      });

      const data = await response.json();
      if (response.ok) {
        updateUser(data.user);
        setProfile(data.user);
        setIsEditing(false);
        toast({
          title: 'Profile updated!',
          description: 'Your profile has been updated successfully'
        });
        fetchProfile();
      } else {
        throw new Error(data.error || 'Failed to update profile');
      }
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      toast({
        title: 'Update failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mt-2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600 dark:text-slate-400">Profile not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-0">
      {/* Cover Image */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative h-48 md:h-64 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600"
      >
        {profile.coverPic ? (
          <img src={profile.coverPic} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-16 h-16 text-white/30" />
          </div>
        )}
      </motion.div>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <CardContent className="pt-0">
            <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-16 md:-mt-12 px-6 pb-6">
              <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-white dark:border-slate-900 shadow-lg">
                <AvatarImage src={profile.profilePic} alt={profile.name} />
                <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 text-2xl font-bold">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 mt-4 md:mt-0 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">
                  {profile.name}
                </h1>
                {profile.headline && (
                  <p className="text-slate-600 dark:text-slate-400 mt-1">{profile.headline}</p>
                )}
              </div>
              <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogTrigger asChild>
                  <Button onClick={handleEdit} variant="outline" className="gap-2">
                    <Edit2 className="w-4 h-4" />
                    Edit Profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>Update your profile information</DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-4">
                      <div>
                        <Label>Full Name</Label>
                        <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                      </div>
                      <div>
                        <Label>Headline</Label>
                        <Input
                          placeholder="e.g., Senior Software Engineer at Google"
                          value={editHeadline}
                          onChange={(e) => setEditHeadline(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Bio</Label>
                        <Textarea
                          placeholder="Tell us about yourself..."
                          value={editBio}
                          onChange={(e) => setEditBio(e.target.value)}
                          className="min-h-[100px]"
                        />
                      </div>
                      <div>
                        <Label>Location</Label>
                        <Input
                          placeholder="e.g., San Francisco, CA"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Website</Label>
                        <Input
                          type="url"
                          placeholder="https://yourwebsite.com"
                          value={editWebsite}
                          onChange={(e) => setEditWebsite(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Profile Picture URL</Label>
                        <Input
                          type="url"
                          placeholder="https://example.com/profile-pic.jpg"
                          value={editProfilePic}
                          onChange={(e) => setEditProfilePic(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Cover Image URL</Label>
                        <Input
                          type="url"
                          placeholder="https://example.com/cover-image.jpg"
                          value={editCoverPic}
                          onChange={(e) => setEditCoverPic(e.target.value)}
                        />
                      </div>
                    </div>
                  </ScrollArea>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700">
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Separator />

            {/* Profile Info */}
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">About</h3>
                {profile.bio ? (
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{profile.bio}</p>
                ) : (
                  <p className="text-slate-500 italic">No bio added yet</p>
                )}

                <div className="space-y-3 pt-4">
                  {profile.location && (
                    <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                      <MapPin className="w-5 h-5 text-emerald-600" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile.website && (
                    <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                      <Globe className="w-5 h-5 text-emerald-600" />
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 hover:underline"
                      >
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                    <Calendar className="w-5 h-5 text-emerald-600" />
                    <span>Joined {formatDate(profile.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                    <Mail className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm">{profile.email}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-3xl font-bold text-emerald-600">{profile._count.posts}</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Posts</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-3xl font-bold text-emerald-600">{profile._count.connections}</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Connections</div>
                    </CardContent>
                  </Card>
                </div>

                {profile.isAdmin && (
                  <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 mt-4">
                    Admin Account
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
