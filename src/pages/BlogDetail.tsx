import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Heart, MessageCircle, Clock, Send, Loader2 } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface Post {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  category: string;
  tags: string[];
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  } | null;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  } | null;
}

export default function BlogDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [likesCount, setLikesCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPost();
      fetchComments();
      fetchLikes();
    }
  }, [id]);

  useEffect(() => {
    if (user && id) {
      checkUserLike();
    }
  }, [user, id]);

  const fetchPost = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching post:', error);
      navigate('/blogs');
    } else {
      setPost({ ...data, profiles: null } as any);
    }
    setLoading(false);
  };

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', id)
      .order('created_at', { ascending: true });

    setComments((data || []).map(c => ({ ...c, profiles: null })) as any);
  };

  const fetchLikes = async () => {
    const { count } = await supabase
      .from('likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', id);

    setLikesCount(count || 0);
  };

  const checkUserLike = async () => {
    const { data } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', id)
      .eq('user_id', user!.id)
      .single();

    setHasLiked(!!data);
  };

  const handleLike = async () => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to like posts.',
      });
      return;
    }

    if (hasLiked) {
      await supabase.from('likes').delete().eq('post_id', id).eq('user_id', user.id);
      setHasLiked(false);
      setLikesCount((c) => c - 1);
    } else {
      await supabase.from('likes').insert({ post_id: id, user_id: user.id });
      setHasLiked(true);
      setLikesCount((c) => c + 1);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to comment.',
      });
      return;
    }

    if (!newComment.trim()) return;

    setSubmittingComment(true);

    const { error } = await supabase.from('comments').insert({
      post_id: id,
      user_id: user.id,
      content: newComment.trim(),
    });

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to post comment.',
      });
    } else {
      setNewComment('');
      fetchComments();
      toast({
        title: 'Comment posted!',
      });
    }

    setSubmittingComment(false);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container py-8 max-w-3xl">
          <Skeleton className="h-8 w-32 mb-4" />
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-6 w-48 mb-8" />
          <Skeleton className="h-64" />
        </div>
      </MainLayout>
    );
  }

  if (!post) return null;

  return (
    <MainLayout>
      <article className="container py-8 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate('/blogs')} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Blogs
        </Button>

        {/* Post Header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="secondary">{post.category}</Badge>
            {post.tags?.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={post.profiles?.avatar_url || undefined} />
                <AvatarFallback>{post.profiles?.username?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span>{post.profiles?.username}</span>
            </div>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {format(new Date(post.created_at), 'MMM d, yyyy')}
            </span>
          </div>
        </header>

        {/* Post Content */}
        <div className="prose prose-lg max-w-none mb-8">
          <p className="whitespace-pre-wrap">{post.content}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 py-4 border-y mb-8">
          <Button
            variant={hasLiked ? 'default' : 'outline'}
            size="sm"
            onClick={handleLike}
          >
            <Heart className={`h-4 w-4 mr-2 ${hasLiked ? 'fill-current' : ''}`} />
            {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
          </Button>
          <span className="flex items-center gap-1 text-muted-foreground">
            <MessageCircle className="h-4 w-4" />
            {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
          </span>
        </div>

        {/* Comments Section */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Comments</h2>

          {/* New Comment Form */}
          {user ? (
            <form onSubmit={handleComment} className="mb-6">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="mb-2"
              />
              <Button type="submit" disabled={submittingComment || !newComment.trim()}>
                {submittingComment ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Post Comment
              </Button>
            </form>
          ) : (
            <Card className="mb-6">
              <CardContent className="py-4 text-center">
                <p className="text-muted-foreground mb-2">Sign in to leave a comment</p>
                <Button asChild size="sm">
                  <Link to="/auth">Sign In</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No comments yet. Be the first to share your thoughts!
              </p>
            ) : (
              comments.map((comment) => (
                <Card key={comment.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={comment.profiles?.avatar_url || undefined} />
                        <AvatarFallback>
                          {comment.profiles?.username?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-sm">{comment.profiles?.username}</span>
                      <span className="text-muted-foreground text-xs">
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm">{comment.content}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>
      </article>
    </MainLayout>
  );
}
