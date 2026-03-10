import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { BookMarked, ExternalLink } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  url: string;
  description: string | null;
  category: string;
  image_url?: string;
}

const MOCK_RESOURCES: Resource[] = [
  {
    id: 'mock-res-1',
    title: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    description: 'The definitive source for web developers detailing HTML, CSS, JavaScript, and Web APIs.',
    category: 'web',
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'mock-res-2',
    title: 'Regex101',
    url: 'https://regex101.com/',
    description: 'Awesome regular expression tester with syntax highlighting, explanation, cheat sheet and continuous learning.',
    category: 'tools',
    image_url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'mock-res-3',
    title: 'Roadmap.sh',
    url: 'https://roadmap.sh/',
    description: 'Community driven roadmaps, articles, and resources to guide developers in choosing their career path.',
    category: 'career',
    image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'mock-res-4',
    title: 'React Official Tutorial',
    url: 'https://react.dev/learn',
    description: 'The newly revamped official React documentation showing modern component-driven development practices.',
    category: 'tutorials',
    image_url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500&auto=format&fit=crop&q=60'
  }
];

export default function Resources() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category');
  const categories = ['web', 'tools', 'career', 'tutorials', 'libraries'];

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      if (error) console.error('Error fetching resources:', error);
      setResources(MOCK_RESOURCES);
    } else {
      setResources(data);
    }
    setLoading(false);
  };

  const filteredResources = resources.filter(
    (r) => !selectedCategory || r.category === selectedCategory
  );

  const handleCategoryClick = (cat: string | null) => {
    if (cat) {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Resources</h1>
          <p className="text-muted-foreground">
            Curated learning materials, tools, and references for developers.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 flex-wrap mb-8">
          <Button
            variant={!selectedCategory ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleCategoryClick(null)}
          >
            All
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleCategoryClick(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Button>
          ))}
        </div>

        {/* Resources Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-12" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredResources.length === 0 ? (
          <Card className="py-12">
            <CardContent className="text-center">
              <BookMarked className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No resources found</h3>
              <p className="text-muted-foreground">
                {selectedCategory
                  ? 'No resources in this category yet.'
                  : 'Resources will be added soon!'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => (
              <Card key={resource.id} className="hover:shadow-soft transition-shadow overflow-hidden flex flex-col">
                {resource.image_url && (
                  <div className="h-40 w-full overflow-hidden">
                    <img
                      src={resource.image_url}
                      alt={resource.title}
                      className="w-full h-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary">{resource.category}</Badge>
                  </div>
                  <CardTitle className="text-lg">{resource.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  {resource.description && (
                    <CardDescription className="mb-4">{resource.description}</CardDescription>
                  )}
                  <Button variant="outline" size="sm" asChild>
                    <a href={resource.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Visit Resource
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
