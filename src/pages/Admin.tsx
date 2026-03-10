import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Shield, Check, X, Users, FileText, Folder, BookMarked, Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface PendingItem {
  id: string;
  title: string;
  created_at: string;
  user_id: string;
  profiles: { username: string } | null;
}

interface UserWithRole {
  id: string;
  username: string;
  created_at: string;
  role: string;
}

export default function Admin() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const { toast } = useToast();

  const [pendingPosts, setPendingPosts] = useState<PendingItem[]>([]);
  const [pendingProjects, setPendingProjects] = useState<PendingItem[]>([]);
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Resource form
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [resourceDescription, setResourceDescription] = useState('');
  const [resourceCategory, setResourceCategory] = useState('web');
  const [addingResource, setAddingResource] = useState(false);

  useEffect(() => {
    if (!authLoading && !roleLoading) {
      if (!user) {
        navigate('/auth');
      } else if (!isAdmin) {
        navigate('/dashboard');
        toast({
          variant: 'destructive',
          title: 'Access Denied',
          description: 'You do not have admin privileges.',
        });
      } else {
        fetchData();
      }
    }
  }, [user, isAdmin, authLoading, roleLoading, navigate]);

  const fetchData = async () => {
    setLoading(true);

    // Fetch pending posts
    const { data: posts } = await supabase
      .from('posts')
      .select('id, title, created_at, user_id')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    setPendingPosts((posts || []).map(p => ({ ...p, profiles: null })) as any);

    // Fetch pending projects
    const { data: projects } = await supabase
      .from('projects')
      .select('id, title, created_at, user_id')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    setPendingProjects((projects || []).map(p => ({ ...p, profiles: null })) as any);

    // Fetch users with roles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, created_at')
      .order('created_at', { ascending: false });

    const { data: roles } = await supabase
      .from('user_roles')
      .select('user_id, role');

    const usersWithRoles = (profiles || []).map((p) => ({
      ...p,
      role: roles?.find((r) => r.user_id === p.id)?.role || 'user',
    }));

    setUsers(usersWithRoles);
    setLoading(false);
  };

  const handleApprove = async (type: 'post' | 'project', id: string) => {
    setProcessingId(id);
    const table = type === 'post' ? 'posts' : 'projects';
    
    const { error } = await supabase
      .from(table)
      .update({ status: 'published' })
      .eq('id', id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Approved!', description: `${type === 'post' ? 'Blog' : 'Project'} has been published.` });
      fetchData();
    }
    setProcessingId(null);
  };

  const handleReject = async (type: 'post' | 'project', id: string) => {
    setProcessingId(id);
    const table = type === 'post' ? 'posts' : 'projects';
    
    const { error } = await supabase
      .from(table)
      .update({ status: 'rejected' })
      .eq('id', id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Rejected', description: `${type === 'post' ? 'Blog' : 'Project'} has been rejected.` });
      fetchData();
    }
    setProcessingId(null);
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle.trim() || !resourceUrl.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Title and URL are required.' });
      return;
    }

    setAddingResource(true);

    const { error } = await supabase.from('resources').insert({
      title: resourceTitle.trim(),
      url: resourceUrl.trim(),
      description: resourceDescription.trim() || null,
      category: resourceCategory,
    });

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Resource added!' });
      setResourceTitle('');
      setResourceUrl('');
      setResourceDescription('');
    }

    setAddingResource(false);
  };

  if (authLoading || roleLoading || loading) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!isAdmin) return null;

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">Manage content and users</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold">{pendingPosts.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Pending Blogs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Folder className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold">{pendingProjects.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Pending Projects</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold">{users.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Total Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Admins</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="moderation">
          <TabsList className="mb-6">
            <TabsTrigger value="moderation">Content Moderation</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          {/* Content Moderation */}
          <TabsContent value="moderation" className="space-y-6">
            {/* Pending Blogs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Pending Blogs ({pendingPosts.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingPosts.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No pending blogs</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingPosts.map((post) => (
                        <TableRow key={post.id}>
                          <TableCell className="font-medium">{post.title}</TableCell>
                          <TableCell>{post.profiles?.username || 'Unknown'}</TableCell>
                          <TableCell>{format(new Date(post.created_at), 'MMM d, yyyy')}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleApprove('post', post.id)}
                                disabled={processingId === post.id}
                              >
                                {processingId === post.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject('post', post.id)}
                                disabled={processingId === post.id}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Pending Projects */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Folder className="h-5 w-5" />
                  Pending Projects ({pendingProjects.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingProjects.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No pending projects</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingProjects.map((project) => (
                        <TableRow key={project.id}>
                          <TableCell className="font-medium">{project.title}</TableCell>
                          <TableCell>{project.profiles?.username || 'Unknown'}</TableCell>
                          <TableCell>{format(new Date(project.created_at), 'MMM d, yyyy')}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleApprove('project', project.id)}
                                disabled={processingId === project.id}
                              >
                                {processingId === project.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject('project', project.id)}
                                disabled={processingId === project.id}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  All Users ({users.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.username}</TableCell>
                        <TableCell>
                          <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{format(new Date(u.created_at), 'MMM d, yyyy')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources */}
          <TabsContent value="resources">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookMarked className="h-5 w-5" />
                  Add New Resource
                </CardTitle>
                <CardDescription>Add curated resources for the community</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddResource} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="resourceTitle">Title *</Label>
                      <Input
                        id="resourceTitle"
                        value={resourceTitle}
                        onChange={(e) => setResourceTitle(e.target.value)}
                        placeholder="Resource title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="resourceCategory">Category</Label>
                      <Select value={resourceCategory} onValueChange={setResourceCategory}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="web">Web Development</SelectItem>
                          <SelectItem value="tools">Tools</SelectItem>
                          <SelectItem value="career">Career</SelectItem>
                          <SelectItem value="tutorials">Tutorials</SelectItem>
                          <SelectItem value="libraries">Libraries</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resourceUrl">URL *</Label>
                    <Input
                      id="resourceUrl"
                      type="url"
                      value={resourceUrl}
                      onChange={(e) => setResourceUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resourceDescription">Description</Label>
                    <Input
                      id="resourceDescription"
                      value={resourceDescription}
                      onChange={(e) => setResourceDescription(e.target.value)}
                      placeholder="Brief description"
                    />
                  </div>
                  <Button type="submit" disabled={addingResource}>
                    {addingResource ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                    Add Resource
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
