'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Image as ImageIcon, Send, ThumbsUp } from 'lucide-react';

interface Author {
  id: string;
  name: string;
  email: string;
  headline?: string;
  profilePic?: string;
}

interface Like {
  id: string;
  user: Author;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: Author;
}

interface Post {
  id: string;
  content: string;
  images?: string;
  createdAt: string;
  author: Author;
  likes: Like[];
  comments: Comment[];
}

export default function FeedPage() {
  const { user, token } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [showComments, setShowComments] = useState<Record<string, boolean>>({});
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});
  const [isSubmittingComment, setIsSubmittingComment] = useState<Record<string, boolean>>({});

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const fetchPosts = async () => {
    if (!token) return;

    try {
      const response = await fetch('/api/posts', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();
      if (response.ok) {
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [token]);

  const handleCreatePost = async () => {
    if (!newPostContent.trim() || !token) return;

    setIsCreatingPost(true);
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ content: newPostContent })
      });

      const data = await response.json();
      if (response.ok) {
        setNewPostContent('');
        toast({
          title: 'Post created!',
          description: 'Your post has been published'
        });
        fetchPosts();
      }
    } catch (error) {
      console.error('Failed to create post:', error);
      toast({
        title: 'Error',
        description: 'Failed to create post',
        variant: 'destructive'
      });
    } finally {
      setIsCreatingPost(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!token) return;

    try {
      const response = await fetch('/api/posts/like', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ postId })
      });

      const data = await response.json();
      if (response.ok) {
        setPosts(posts.map(post =>
          post.id === postId
            ? {
                ...post,
                likes: data.liked
                  ? [...post.likes, { id: 'temp', user: user! }]
                  : post.likes.filter(l => l.user.id !== user?.id)
              }
            : post
        ));
      }
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handleComment = async (postId: string) => {
    const content = commentInput[postId];
    if (!content?.trim() || !token) return;

    setIsSubmittingComment({ ...isSubmittingComment, [postId]: true });
    try {
      const response = await fetch('/api/posts/comment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ postId, content })
      });

      const data = await response.json();
      if (response.ok) {
        setCommentInput({ ...commentInput, [postId]: '' });
        toast({
          title: 'Comment added!',
          description: 'Your comment has been posted'
        });
        fetchPosts();
      }
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setIsSubmittingComment({ ...isSubmittingComment, [postId]: false });
    }
  };

  const toggleComments = (postId: string) => {
    setShowComments({ ...showComments, [postId]: !showComments[postId] });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 md:pb-0">
      {/* Create Post */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={user?.profilePic} alt={user?.name} />
                <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400">
                  {user?.name ? getInitials(user.name) : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <Textarea
                  placeholder="What's on your mind?"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="min-h-[100px] resize-none"
                />
                <div className="flex items-center justify-between">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <ImageIcon className="w-4 h-4 mr-2" />
                        Add Image
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Image</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Image URL</Label>
                          <Input placeholder="https://example.com/image.jpg" />
                        </div>
                        <Button className="w-full">Add Image</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    onClick={handleCreatePost}
                    disabled={!newPostContent.trim() || isCreatingPost}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {isCreatingPost ? 'Posting...' : 'Post'}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Posts Feed */}
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-1 flex-1">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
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
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="text-slate-400 mb-4">
                <MessageCircle className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No posts yet</h3>
              <p className="text-slate-600 dark:text-slate-400">Be the first to share something!</p>
            </CardContent>
          </Card>
        ) : (
          posts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={post.author.profilePic} alt={post.author.name} />
                      <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400">
                        {getInitials(post.author.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100">{post.author.name}</h4>
                        {post.author.headline && (
                          <span className="text-sm text-slate-600 dark:text-slate-400">• {post.author.headline}</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{formatDate(post.createdAt)}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-slate-900 dark:text-slate-100 whitespace-pre-wrap">{post.content}</p>
                  {post.images && (
                    <div className="rounded-lg overflow-hidden">
                      <img
                        src={JSON.parse(post.images)[0]}
                        alt="Post image"
                        className="w-full h-auto object-cover max-h-96"
                      />
                    </div>
                  )}
                </CardContent>
                <Separator />
                <CardFooter>
                  <div className="flex items-center gap-6 w-full">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(post.id)}
                      className={
                        post.likes.some(l => l.user.id === user?.id)
                          ? 'text-red-600 hover:text-red-700'
                          : 'text-slate-600 dark:text-slate-400 hover:text-red-600'
                      }
                    >
                      <Heart className={`w-5 h-5 mr-2 ${post.likes.some(l => l.user.id === user?.id) ? 'fill-current' : ''}`} />
                      {post.likes.length > 0 && post.likes.length}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleComments(post.id)}
                      className="text-slate-600 dark:text-slate-400 hover:text-emerald-600"
                    >
                      <MessageCircle className="w-5 h-5 mr-2" />
                      {post.comments.length > 0 && post.comments.length}
                    </Button>
                    <Button variant="ghost" size="sm" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600">
                      <Share2 className="w-5 h-5 mr-2" />
                      Share
                    </Button>
                  </div>
                </CardFooter>

                {/* Comments Section */}
                <AnimatePresence>
                  {showComments[post.id] && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-200 dark:border-slate-800"
                    >
                      <div className="p-4 space-y-4">
                        {/* Existing Comments */}
                        {post.comments.length > 0 && (
                          <ScrollArea className="max-h-60">
                            <div className="space-y-4">
                              {post.comments.map((comment) => (
                                <div key={comment.id} className="flex gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={comment.author.profilePic} alt={comment.author.name} />
                                    <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs">
                                      {getInitials(comment.author.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                                        {comment.author.name}
                                      </span>
                                      <span className="text-xs text-slate-500">{formatDate(comment.createdAt)}</span>
                                    </div>
                                    <p className="text-sm text-slate-900 dark:text-slate-100">{comment.content}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        )}

                        {/* Add Comment */}
                        <div className="flex gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user?.profilePic} alt={user?.name} />
                            <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs">
                              {user?.name ? getInitials(user.name) : 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 flex gap-2">
                            <Input
                              placeholder="Write a comment..."
                              value={commentInput[post.id] || ''}
                              onChange={(e) => setCommentInput({ ...commentInput, [post.id]: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handleComment(post.id);
                                }
                              }}
                            />
                            <Button
                              size="icon"
                              onClick={() => handleComment(post.id)}
                              disabled={!commentInput[post.id]?.trim() || isSubmittingComment[post.id]}
                              className="bg-emerald-600 hover:bg-emerald-700"
                            >
                              <Send className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}
