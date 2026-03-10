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
import { Folder, Plus, Search, Github, ExternalLink } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  tech_stack: string[];
  github_link: string | null;
  live_url: string | null;
  image_url: string | null;
  created_at: string;
  profiles: {
    username: string;
  } | null;
}

const MOCK_PROJECTS: Project[] = [
  {
    id: 'mock-proj-1',
    title: 'Nexus E-Commerce Platform',
    description: 'A full-stack, headless e-commerce solution with Next.js, Stripe, and a custom CMS. Optimized for SEO and web vitals.',
    tech_stack: ['Next.js', 'TypeScript', 'Tailwind', 'Stripe', 'PostgreSQL'],
    github_link: 'https://github.com',
    live_url: 'https://example.com',
    image_url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500&auto=format&fit=crop&q=60',
    created_at: new Date().toISOString(),
    profiles: { username: 'devArchitect' }
  },
  {
    id: 'mock-proj-2',
    title: 'AI Code Review Assistant',
    description: 'An automated CLI tool that uses OpenAI to review pull requests and provide actionable feedback on massive codebases.',
    tech_stack: ['Python', 'OpenAI API', 'CLI', 'Git'],
    github_link: 'https://github.com',
    live_url: null,
    image_url: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=500&auto=format&fit=crop&q=60',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    profiles: { username: 'aiMaster' }
  },
  {
    id: 'mock-proj-3',
    title: 'Personal Finance Dashboard',
    description: 'A beautiful dashboard managing personal budgets, fetching realtime bank transactions securely.',
    tech_stack: ['React', 'D3.js', 'Express', 'Plaid API'],
    github_link: 'https://github.com',
    live_url: 'https://example.com',
    image_url: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&auto=format&fit=crop&q=60',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    profiles: { username: 'finCoder' }
  }
];

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const popularTechs = ['React', 'TypeScript', 'Node.js', 'Python', 'Next.js', 'Tailwind'];

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('id, title, description, tech_stack, github_link, live_url, image_url, created_at, user_id')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      if (error) console.error('Error fetching projects:', error);
      setProjects(MOCK_PROJECTS as any);
    } else {
      setProjects(data.map(p => ({ ...p, profiles: null })) as any);
    }
    setLoading(false);
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTech =
      !selectedTech ||
      project.tech_stack.some((t) => t.toLowerCase().includes(selectedTech.toLowerCase()));
    return matchesSearch && matchesTech;
  });

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Projects</h1>
            <p className="text-muted-foreground">
              Explore amazing projects built by our community.
            </p>
          </div>
          {user && (
            <Button asChild>
              <Link to="/projects/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </Link>
            </Button>
          )}
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedTech === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedTech(null)}
            >
              All
            </Button>
            {popularTechs.map((tech) => (
              <Button
                key={tech}
                variant={selectedTech === tech ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedTech(tech)}
              >
                {tech}
              </Button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-24" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-8 w-24" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <Card className="py-12">
            <CardContent className="text-center">
              <Folder className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No projects found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedTech
                  ? 'Try adjusting your search or filters.'
                  : 'Be the first to showcase your work!'}
              </p>
              {user && (
                <Button asChild>
                  <Link to="/projects/new">Add a Project</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <Card key={project.id} className="hover:shadow-soft transition-shadow flex flex-col overflow-hidden">
                {project.image_url && (
                  <div className="h-48 w-full overflow-hidden">
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="line-clamp-1">{project.title}</CardTitle>
                  <CardDescription>by {project.profiles?.username || 'Anonymous'}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-muted-foreground line-clamp-3 mb-4">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {project.tech_stack.slice(0, 4).map((tech) => (
                      <Badge key={tech} variant="secondary" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                    {project.tech_stack.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{project.tech_stack.length - 4}
                      </Badge>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                  {project.github_link && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={project.github_link} target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4 mr-1" />
                        Code
                      </a>
                    </Button>
                  )}
                  {project.live_url && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Demo
                      </a>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
