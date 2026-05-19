import { useState } from 'react';
import { Lock, Plus, MoreVertical, Eye, EyeOff, CheckCircle, AlertCircle, Clock, X } from 'lucide-react';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import credentialsData from '@/data/credentials.json';

interface Credential {
  id: number;
  name: string;
  authType: string;
  description: string;
  environment: string;
  status: string;
  createdAt: string;
  lastUsed: string;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'expired':
      return <Clock className="w-4 h-4 text-orange-600" />;
    case 'invalid':
      return <AlertCircle className="w-4 h-4 text-red-600" />;
    default:
      return <Clock className="w-4 h-4 text-gray-600" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    case 'expired':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
    case 'invalid':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  }
};

const getEnvironmentColor = (env: string) => {
  switch (env) {
    case 'prod':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
    case 'dev':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    case 'uat':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function Credentials() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEnv, setSelectedEnv] = useState<string | null>(null);
  const [visibleSecrets, setVisibleSecrets] = useState<number[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    authType: 'OAuth2',
    description: '',
    environment: 'prod',
  });

  const filteredCredentials = (credentialsData as Credential[]).filter(cred => {
    const matchesSearch = cred.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cred.authType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEnv = !selectedEnv || cred.environment === selectedEnv;
    return matchesSearch && matchesEnv;
  });

  const toggleSecretVisibility = (id: number) => {
    setVisibleSecrets(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const environments = ['prod', 'dev', 'uat'];

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Credentials</h1>
          <p className="text-muted-foreground">
            Manage {filteredCredentials.length} authentication credential{filteredCredentials.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button size="lg" className="gap-2" onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5" />
          Add Credential
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <Input
            placeholder="Search credentials by name or auth type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
          <div className="flex gap-2">
            <Button
              variant={selectedEnv === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedEnv(null)}
            >
              All Environments
            </Button>
            {environments.map(env => (
              <Button
                key={env}
                variant={selectedEnv === env ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedEnv(env)}
                className="capitalize"
              >
                {env}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Credentials Table */}
      <Card>
        <CardHeader>
          <CardTitle>Credentials List</CardTitle>
          <CardDescription>
            {filteredCredentials.length} credential{filteredCredentials.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Name</th>
                  <th className="text-left py-3 px-4 font-semibold">Type</th>
                  <th className="text-left py-3 px-4 font-semibold">Environment</th>
                  <th className="text-left py-3 px-4 font-semibold">Status</th>
                  <th className="text-left py-3 px-4 font-semibold">Last Used</th>
                  <th className="text-right py-3 px-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCredentials.map((cred) => (
                  <tr key={cred.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium">{cred.name}</div>
                      <div className="text-xs text-muted-foreground">{cred.description}</div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">{cred.authType}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={`capitalize ${getEnvironmentColor(cred.environment)}`}>
                        {cred.environment}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(cred.status)}
                        <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(cred.status)}`}>
                          {cred.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {cred.lastUsed}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem>Test Connection</DropdownMenuItem>
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredCredentials.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <Lock className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">No credentials found</h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filters or add a new credential.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Credentials</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {(credentialsData as Credential[]).filter(c => c.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Ready to use</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Expired</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {(credentialsData as Credential[]).filter(c => c.status === 'expired').length}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Need renewal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invalid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {(credentialsData as Credential[]).filter(c => c.status === 'invalid').length}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Credential Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Add New Credential</CardTitle>
                <CardDescription>Create a new authentication credential</CardDescription>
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
                <Label htmlFor="name">Credential Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Salesforce Production"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="authType">Authentication Type</Label>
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
                <Label htmlFor="environment">Environment</Label>
                <Select value={formData.environment} onValueChange={(value) => setFormData({ ...formData, environment: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prod">Production</SelectItem>
                    <SelectItem value="dev">Development</SelectItem>
                    <SelectItem value="uat">UAT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of this credential"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {formData.authType === 'OAuth2' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="clientId">Client ID</Label>
                    <Input id="clientId" placeholder="Your OAuth2 Client ID" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientSecret">Client Secret</Label>
                    <Input id="clientSecret" type="password" placeholder="Your OAuth2 Client Secret" />
                  </div>
                </>
              )}

              {formData.authType === 'API Key' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="apiKey">API Key</Label>
                    <Input id="apiKey" type="password" placeholder="Your API Key" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="headerName">Header Name</Label>
                    <Input id="headerName" placeholder="e.g., Authorization" />
                  </div>
                </>
              )}

              {formData.authType === 'Bearer Token' && (
                <div className="space-y-2">
                  <Label htmlFor="token">Bearer Token</Label>
                  <Input id="token" type="password" placeholder="Your bearer token" />
                </div>
              )}

              {formData.authType === 'Basic Auth' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" placeholder="Username" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" placeholder="Password" />
                  </div>
                </>
              )}
            </CardContent>
            <div className="px-6 py-4 border-t border-border flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                setShowAddModal(false);
                setFormData({ name: '', authType: 'OAuth2', description: '', environment: 'prod' });
              }}>
                Create Credential
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
