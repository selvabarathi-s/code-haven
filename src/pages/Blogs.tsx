import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Heart, MessageCircle, Plus, Search, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Post {
  id: string;
  title: string;
  excerpt: string | null;
  category: string;
  tags: string[];
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  } | null;
  likes: { count: number }[];
  comments: { count: number }[];
  image_url?: string;
}

const MOCK_BLOGS: Post[] = [
  {
    id: 'mock-1',
    title: 'Getting Started with React Server Components',
    excerpt: 'Learn how React Server Components can reduce your bundle size and improve load times significantly.',
    category: 'web',
    tags: ['react', 'nextjs', 'performance'],
    created_at: new Date().toISOString(),
    user_id: 'mock-user',
    profiles: { username: 'reactNinja', avatar_url: null },
    likes: [{ count: 124 }],
    comments: [{ count: 18 }],
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'mock-2',
    title: 'Why TypeScript is Essential for Modern Web Dev',
    excerpt: 'Explore the benefits of static typing in JavaScript and how it prevents runtime errors in production.',
    category: 'tutorial',
    tags: ['typescript', 'javascript', 'frontend'],
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user_id: 'mock-user-2',
    profiles: { username: 'typeMaster', avatar_url: null },
    likes: [{ count: 89 }],
    comments: [{ count: 5 }],
    image_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'mock-3',
    title: 'Building Beautiful UIs with Tailwind CSS',
    excerpt: 'A comprehensive guide to utilizing utility classes in Tailwind to rapidly build responsive UI components.',
    category: 'tutorial',
    tags: ['css', 'tailwind', 'design'],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    user_id: 'mock-user-3',
    profiles: { username: 'uiWizard', avatar_url: null },
    likes: [{ count: 210 }],
    comments: [{ count: 32 }],
    image_url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=500&auto=format&fit=crop&q=60'
  }
];

export default function Blogs() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = ['general', 'tutorial', 'career', 'tools', 'web', 'mobile'];

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('id, title, excerpt, category, tags, created_at, user_id')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      if (error) console.error('Error fetching posts:', error);
      setPosts(MOCK_BLOGS);
    } else {
      setPosts(data.map(p => ({ ...p, profiles: null, likes: [], comments: [] })) as any);
    }
    setLoading(false);
  };

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Blogs</h1>
            <p className="text-muted-foreground">
              Explore articles written by our community of developers.
            </p>
          </div>
          {user && (
            <Button asChild>
              <Link to="/blogs/new">
                <Plus className="h-4 w-4 mr-2" />
                Write a Blog
              </Link>
            </Button>
          )}
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search blogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedCategory === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              All
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-16" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-4 w-24" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="py-12">
            <CardContent className="text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No blogs found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedCategory
                  ? 'Try adjusting your search or filters.'
                  : 'Be the first to share your knowledge!'}
              </p>
              {user && (
                <Button asChild>
                  <Link to="/blogs/new">Write a Blog</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="hover:shadow-soft transition-shadow overflow-hidden flex flex-col">
                {post.image_url && (
                  <div className="h-48 w-full overflow-hidden">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{post.category}</Badge>
                  </div>
                  <CardTitle className="line-clamp-2">
                    <Link to={`/blogs/${post.id}`} className="hover:text-primary transition-colors">
                      {post.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <span>{post.profiles?.username || 'Anonymous'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground line-clamp-3">
                    {post.excerpt || 'No preview available.'}
                  </p>
                </CardContent>
                <CardFooter className="flex items-center gap-4 text-muted-foreground text-sm">
                  <span className="flex items-center gap-1">
                    <Heart className="h-4 w-4" />
                    {post.likes?.[0]?.count || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" />
                    {post.comments?.[0]?.count || 0}
                  </span>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
