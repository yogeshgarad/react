import { useState } from 'react';
import { Zap, Plus, ExternalLink, X, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import servicesData from '@/data/services.json';

interface Service {
  id: number;
  name: string;
  category: string;
  baseUrl: string;
  apiVersion: string;
  authType: string;
  description: string;
  status: string;
  endpoints: number;
  logo: string;
}

const getCategoryColor = (category: string) => {
  const colors: { [key: string]: string } = {
    'CRM': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'Cloud Platform': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    'Communication': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'Payment': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
    'Development': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    'Social Media': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  };
  return colors[category] || 'bg-gray-100 text-gray-800';
};

export default function Services() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    baseUrl: '',
    apiVersion: 'v1',
    authType: 'OAuth2',
    category: 'Cloud Platform',
  });

  const filteredServices = (servicesData as Service[]).filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set((servicesData as Service[]).map(s => s.category)));

  const totalEndpoints = (servicesData as Service[]).reduce((sum, s) => sum + s.endpoints, 0);

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Services</h1>
          <p className="text-muted-foreground">
            Manage {(servicesData as Service[]).length} external API services
          </p>
        </div>
        <Button size="lg" className="gap-2" onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5" />
          Add Service
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <Input
            placeholder="Search services by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedCategory === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              All Categories
            </Button>
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Service Catalog */}
      <Card>
        <CardHeader>
          <CardTitle>Service Catalog</CardTitle>
          <CardDescription>
            {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''} with {filteredServices.reduce((sum, s) => sum + s.endpoints, 0)} total endpoints
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="p-4 border border-border rounded-lg hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-3xl">{service.logo}</div>
                  <Badge variant="outline" className="text-xs">{service.apiVersion}</Badge>
                </div>
                <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{service.name}</h3>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{service.description}</p>

                <div className="space-y-2 mb-3">
                  <Badge className={`text-xs ${getCategoryColor(service.category)}`}>
                    {service.category}
                  </Badge>
                  <div className="text-xs">
                    <div className="font-medium">{service.endpoints} endpoints</div>
                    <div className="text-muted-foreground">{service.authType}</div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                  onClick={() => {
                    setSelectedService(service);
                    setShowDetailsModal(true);
                  }}
                >
                  <ExternalLink className="w-4 h-4" />
                  View Details
                </Button>
              </div>
            ))}
          </div>

          {filteredServices.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <Zap className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">No services found</h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filters or search term.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Total Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{(servicesData as Service[]).length}</div>
            <p className="text-xs text-muted-foreground mt-2">Ready to integrate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Total Endpoints</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalEndpoints}</div>
            <p className="text-xs text-muted-foreground mt-2">Across all services</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground mt-2">Service types</p>
          </CardContent>
        </Card>
      </div>

      {/* Service Details Modal */}
      {showDetailsModal && selectedService && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div className="flex items-start gap-3">
                <div className="text-4xl">{selectedService.logo}</div>
                <div>
                  <CardTitle>{selectedService.name}</CardTitle>
                  <CardDescription>{selectedService.description}</CardDescription>
                </div>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Status and Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold mb-2">Category</h4>
                  <Badge className={getCategoryColor(selectedService.category)}>
                    {selectedService.category}
                  </Badge>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2">Status</h4>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    ✓ Active
                  </Badge>
                </div>
              </div>

              {/* API Configuration */}
              <div className="space-y-3 border-t border-border pt-4">
                <h4 className="font-semibold">API Configuration</h4>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Base URL</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-sm bg-muted p-2 rounded flex-1 break-all">{selectedService.baseUrl}</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedService.baseUrl);
                        setCopiedText('baseUrl');
                        setTimeout(() => setCopiedText(null), 2000);
                        toast.success('Base URL copied');
                      }}
                    >
                      {copiedText === 'baseUrl' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">API Version</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-sm bg-muted p-2 rounded flex-1">{selectedService.apiVersion}</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedService.apiVersion);
                        setCopiedText('apiVersion');
                        setTimeout(() => setCopiedText(null), 2000);
                        toast.success('API Version copied');
                      }}
                    >
                      {copiedText === 'apiVersion' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Authentication Type</label>
                  <div className="mt-1">
                    <Badge variant="outline">{selectedService.authType}</Badge>
                  </div>
                </div>
              </div>

              {/* Endpoints */}
              <div className="space-y-3 border-t border-border pt-4">
                <h4 className="font-semibold">Endpoints</h4>
                <div className="bg-muted p-3 rounded-lg space-y-2">
                  <div className="text-2xl font-bold">{selectedService.endpoints}</div>
                  <p className="text-sm text-muted-foreground">Available API endpoints</p>
                  <Button size="sm" variant="outline" className="w-full mt-2">
                    Explore Endpoints
                  </Button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-3 border-t border-border pt-4">
                <h4 className="font-semibold">Actions</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast.success('Documentation opened', {
                        description: `Opening ${selectedService.name} API documentation...`,
                        duration: 3000,
                      });
                    }}
                  >
                    View Documentation
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast.loading('Testing connection...', { duration: 2000 });
                      setTimeout(() => {
                        if (Math.random() > 0.2) {
                          toast.success('Connection successful', {
                            description: `${selectedService.name} API is responding normally.`,
                            duration: 3000,
                          });
                        } else {
                          toast.error('Connection failed', {
                            description: `Unable to reach ${selectedService.name} API.`,
                            duration: 3000,
                          });
                        }
                      }, 2000);
                    }}
                  >
                    Test Connection
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast.success('Integration builder opened', {
                        description: `Creating new integration with ${selectedService.name}...`,
                        duration: 3000,
                      });
                      setShowDetailsModal(false);
                    }}
                  >
                    Add to Integration
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast.info('Pricing information', {
                        description: `${selectedService.name} offers flexible pricing. Contact sales for details.`,
                        duration: 4000,
                      });
                    }}
                  >
                    View Pricing
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Add New Service</CardTitle>
                <CardDescription>Register a new API service</CardDescription>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="service-name">Service Name</Label>
                <Input
                  id="service-name"
                  placeholder="e.g., Custom API Service"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="base-url">Base URL</Label>
                <Input
                  id="base-url"
                  placeholder="https://api.example.com"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cloud Platform">Cloud Platform</SelectItem>
                    <SelectItem value="CRM">CRM</SelectItem>
                    <SelectItem value="Communication">Communication</SelectItem>
                    <SelectItem value="Payment">Payment</SelectItem>
                    <SelectItem value="Development">Development</SelectItem>
                    <SelectItem value="Social Media">Social Media</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="auth-type">Authentication Type</Label>
                <Select value={formData.authType} onValueChange={(value) => setFormData({ ...formData, authType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OAuth2">OAuth2</SelectItem>
                    <SelectItem value="API Key">API Key</SelectItem>
                    <SelectItem value="Bearer Token">Bearer Token</SelectItem>
                    <SelectItem value="Basic Auth">Basic Auth</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="api-version">API Version</Label>
                <Input
                  id="api-version"
                  placeholder="v1.0"
                  value={formData.apiVersion}
                  onChange={(e) => setFormData({ ...formData, apiVersion: e.target.value })}
                />
              </div>
            </CardContent>
            <div className="px-6 py-4 border-t border-border flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                setShowAddModal(false);
                setFormData({ name: '', baseUrl: '', apiVersion: 'v1', authType: 'OAuth2', category: 'Cloud Platform' });
              }}>
                Add Service
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
