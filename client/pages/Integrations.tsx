import { useState } from 'react';
import { Plug, Plus, TrendingUp, MoreVertical, CheckCircle, AlertCircle, X, Zap } from 'lucide-react';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import integrationsData from '@/data/integrations.json';
import endpointsData from '@/data/endpoints.json';

interface Endpoint {
  id: number;
  name: string;
  method: string;
  endpoint: string;
  description: string;
  payload: { [key: string]: string };
}

interface Integration {
  id: number;
  name: string;
  description: string;
  sourceService: string;
  destinationService: string;
  credential: string;
  environment: string;
  triggerType: string;
  status: string;
  createdAt: string;
  lastRun: string;
  executions: number;
  successRate: number;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'failed':
      return <AlertCircle className="w-4 h-4 text-red-600" />;
    case 'inactive':
      return <AlertCircle className="w-4 h-4 text-gray-600" />;
    default:
      return null;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    case 'failed':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    case 'inactive':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getTriggerColor = (trigger: string) => {
  const colors: { [key: string]: string } = {
    'Manual': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'Scheduled': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    'Webhook': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    'Real-time Event': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  };
  return colors[trigger] || 'bg-gray-100 text-gray-800';
};

export default function Integrations() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedIntegrationId, setSelectedIntegrationId] = useState<number | null>(null);

  const [testFormData, setTestFormData] = useState({
    integrationId: '',
    testData: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sourceService: '',
    destinationService: '',
    selectedMethod: '',
    triggerType: 'Manual',
  });
  const [payloadData, setPayloadData] = useState<{ [key: string]: string }>({});
  const [testResult, setTestResult] = useState<{ status: string; message: string } | null>(null);
  const [credentialValidation, setCredentialValidation] = useState<{
    status: 'loading' | 'success' | 'error' | null;
    message: string;
  }>({ status: null, message: '' });
  const [showReAuthModal, setShowReAuthModal] = useState(false);

  const filteredIntegrations = (integrationsData as Integration[]).filter(integ => {
    const matchesSearch = integ.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      integ.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || integ.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const activeCount = (integrationsData as Integration[]).filter(i => i.status === 'active').length;
  const failedCount = (integrationsData as Integration[]).filter(i => i.status === 'failed').length;
  const totalExecutions = (integrationsData as Integration[]).reduce((sum, i) => sum + i.executions, 0);
  const avgSuccessRate = ((integrationsData as Integration[]).reduce((sum, i) => sum + i.successRate, 0) / (integrationsData as Integration[]).length).toFixed(1);

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground">
            Manage {(integrationsData as Integration[]).length} active integration{(integrationsData as Integration[]).length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="lg" variant="outline" className="gap-2" onClick={() => setShowTestModal(true)}>
            <Zap className="w-5 h-5" />
            Test Integration
          </Button>
          <Button size="lg" className="gap-2" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            Create Integration
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <Input
            placeholder="Search integrations by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
          <div className="flex gap-2">
            <Button
              variant={selectedStatus === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus(null)}
            >
              All Status
            </Button>
            <Button
              variant={selectedStatus === 'active' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('active')}
            >
              Active
            </Button>
            <Button
              variant={selectedStatus === 'failed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('failed')}
            >
              Failed
            </Button>
            <Button
              variant={selectedStatus === 'inactive' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('inactive')}
            >
              Inactive
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Running integrations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{failedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Require attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Executions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalExecutions}</div>
            <p className="text-xs text-muted-foreground mt-1">Total runs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Avg Success Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgSuccessRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Overall health</p>
          </CardContent>
        </Card>
      </div>

      {/* Integrations List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Integrations</CardTitle>
          <CardDescription>
            {filteredIntegrations.length} integration{filteredIntegrations.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredIntegrations.map((integ) => (
              <div
                key={integ.id}
                className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-primary/10 rounded-lg mt-1">
                      <Plug className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{integ.name}</h3>
                      <p className="text-sm text-muted-foreground">{integ.description}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge className={`text-xs ${getTriggerColor(integ.triggerType)}`}>
                          {integ.triggerType}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {integ.sourceService} → {integ.destinationService}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => {
                        setSelectedIntegrationId(integ.id);
                        setFormData({
                          name: integ.name,
                          description: integ.description,
                          sourceService: integ.sourceService,
                          destinationService: integ.destinationService,
                          selectedMethod: '',
                          triggerType: integ.triggerType,
                        });
                        setShowEditModal(true);
                      }}>
                        Edit Integration
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        setSelectedIntegrationId(integ.id);
                        setShowLogsModal(true);
                      }}>
                        View Logs
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        setTestFormData({
                          integrationId: integ.id.toString(),
                          testData: '',
                        });
                        setShowTestModal(true);
                      }}>
                        Test Run
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => {
                          toast.success(`Integration disabled`, {
                            description: `${integ.name} has been disabled.`,
                            duration: 3000,
                          });
                        }}
                      >
                        Disable
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(integ.status)}
                      <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(integ.status)}`}>
                        {integ.status}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Last run: </span>
                      <span className="font-medium">{integ.lastRun}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{integ.executions} executions</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-sm">{integ.successRate}%</div>
                    <div className="text-xs text-muted-foreground">success rate</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredIntegrations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <Plug className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">No integrations found</h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filters or create a new integration.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Integration Modal */}
      {showEditModal && selectedIntegrationId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Edit Integration</CardTitle>
                <CardDescription>Update integration configuration</CardDescription>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Integration Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-desc">Description</Label>
                <Input
                  id="edit-desc"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-source">Source Service</Label>
                <Select value={formData.sourceService} onValueChange={(value) => setFormData({ ...formData, sourceService: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Salesforce">Salesforce</SelectItem>
                    <SelectItem value="Google APIs">Google APIs</SelectItem>
                    <SelectItem value="Azure APIs">Azure APIs</SelectItem>
                    <SelectItem value="Slack">Slack</SelectItem>
                    <SelectItem value="Stripe">Stripe</SelectItem>
                    <SelectItem value="GitHub">GitHub</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-destination">Destination Service</Label>
                <Select value={formData.destinationService} onValueChange={(value) => setFormData({ ...formData, destinationService: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Salesforce">Salesforce</SelectItem>
                    <SelectItem value="Google APIs">Google APIs</SelectItem>
                    <SelectItem value="Azure APIs">Azure APIs</SelectItem>
                    <SelectItem value="Slack">Slack</SelectItem>
                    <SelectItem value="Stripe">Stripe</SelectItem>
                    <SelectItem value="GitHub">GitHub</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-trigger">Trigger Type</Label>
                <Select value={formData.triggerType} onValueChange={(value) => setFormData({ ...formData, triggerType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Manual">Manual</SelectItem>
                    <SelectItem value="Scheduled">Scheduled</SelectItem>
                    <SelectItem value="Webhook">Webhook</SelectItem>
                    <SelectItem value="Real-time Event">Real-time Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <div className="px-6 py-4 border-t border-border flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                toast.success('Integration updated', {
                  description: `${formData.name} has been updated successfully.`,
                  duration: 3000,
                });
                setShowEditModal(false);
              }}>
                Save Changes
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* View Logs Modal */}
      {showLogsModal && selectedIntegrationId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Execution Logs</CardTitle>
                <CardDescription>Recent execution history and errors</CardDescription>
              </div>
              <button
                onClick={() => setShowLogsModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {[
                  { time: '2024-01-18 10:45 AM', status: 'success', message: 'Execution completed successfully', duration: '2.34s' },
                  { time: '2024-01-18 10:30 AM', status: 'success', message: 'Processed 342 records', duration: '1.89s' },
                  { time: '2024-01-18 10:15 AM', status: 'success', message: 'API connection established', duration: '0.45s' },
                  { time: '2024-01-18 10:00 AM', status: 'error', message: 'Rate limit exceeded, retrying...', duration: '3.21s' },
                  { time: '2024-01-18 09:45 AM', status: 'success', message: 'Data sync completed', duration: '2.12s' },
                ].map((log, idx) => (
                  <div key={idx} className="p-3 border border-border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs text-muted-foreground">{log.time}</span>
                      <span className={`text-xs font-medium px-2 py-1 rounded ${
                        log.status === 'success'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {log.status === 'success' ? '✓ Success' : '✗ Error'}
                      </span>
                    </div>
                    <p className="text-sm font-medium mb-1">{log.message}</p>
                    <p className="text-xs text-muted-foreground">Duration: {log.duration}</p>
                  </div>
                ))}
              </div>
            </CardContent>
            <div className="px-6 py-4 border-t border-border flex gap-2 justify-end">
              <Button onClick={() => setShowLogsModal(false)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Test Integration Modal */}
      {showTestModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Test Integration</CardTitle>
                <CardDescription>Run a test execution on your integration</CardDescription>
              </div>
              <button
                onClick={() => setShowTestModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="test-integration">Select Integration</Label>
                <Select value={testFormData.integrationId} onValueChange={(value) => setTestFormData({ ...testFormData, integrationId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an integration to test" />
                  </SelectTrigger>
                  <SelectContent>
                    {(integrationsData as Integration[]).map(integ => (
                      <SelectItem key={integ.id} value={integ.id.toString()}>
                        {integ.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="test-data">Test Data (JSON)</Label>
                <textarea
                  id="test-data"
                  placeholder='{"key": "value"}'
                  value={testFormData.testData}
                  onChange={(e) => setTestFormData({ ...testFormData, testData: e.target.value })}
                  className="w-full p-2 border border-input rounded-md bg-background text-foreground text-sm font-mono"
                  rows={5}
                />
              </div>

              <div className="bg-muted p-3 rounded-lg space-y-2">
                <h4 className="font-semibold text-sm">Test Execution</h4>
                <p className="text-xs text-muted-foreground">
                  The test will validate your integration by executing a single run with the provided data.
                </p>
              </div>
            </CardContent>
            <div className="px-6 py-4 border-t border-border flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowTestModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                const selectedIntegration = (integrationsData as Integration[]).find(
                  i => i.id.toString() === testFormData.integrationId
                );

                // Simulate test execution with 80% success rate
                const isSuccess = Math.random() > 0.2;

                if (isSuccess) {
                  toast.success(`✓ Test Passed`, {
                    description: `${selectedIntegration?.name || 'Integration'} executed successfully. 342 records processed.`,
                    duration: 5000,
                  });
                } else {
                  toast.error(`✗ Test Failed`, {
                    description: `${selectedIntegration?.name || 'Integration'} encountered an error. Connection timeout.`,
                    duration: 5000,
                  });
                }

                setShowTestModal(false);
                setTestFormData({ integrationId: '', testData: '' });
              }}>
                Run Test
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Re-authenticate Modal */}
      {showReAuthModal && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Re-authenticate Credentials</CardTitle>
                <CardDescription>Your {formData.sourceService} credentials need to be renewed</CardDescription>
              </div>
              <button
                onClick={() => setShowReAuthModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-lg text-sm text-yellow-800 dark:text-yellow-200">
                ⚠️ Your credentials for <strong>{formData.sourceService}</strong> have expired and need to be re-authenticated to continue.
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Choose an action:</h4>

                <Button
                  className="w-full justify-start text-left h-auto p-3"
                  variant="outline"
                  onClick={() => {
                    setShowReAuthModal(false);
                    setShowAddModal(false);
                    // Redirect to credentials tab
                    setTimeout(() => {
                      window.location.hash = '/credentials';
                    }, 100);
                  }}
                >
                  <div>
                    <div className="font-medium">Go to Credentials Tab</div>
                    <div className="text-xs text-muted-foreground">Manage and update your credentials</div>
                  </div>
                </Button>

                <Button
                  className="w-full justify-start text-left h-auto p-3"
                  variant="outline"
                  onClick={() => {
                    // Simulate re-authentication
                    toast.loading('Re-authenticating...', { duration: 2000 });
                    setTimeout(() => {
                      setCredentialValidation({
                        status: 'success',
                        message: `✓ ${formData.sourceService} credentials re-authenticated successfully`
                      });
                      setShowReAuthModal(false);
                      toast.success('Credentials updated', {
                        description: `${formData.sourceService} is now authenticated.`,
                        duration: 3000,
                      });
                    }, 2000);
                  }}
                >
                  <div>
                    <div className="font-medium">Re-authenticate Here</div>
                    <div className="text-xs text-muted-foreground">Authenticate directly in this dialog</div>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create Integration Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Create New Integration</CardTitle>
                <CardDescription>Set up a new data integration with API methods</CardDescription>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setTestResult(null);
                  setPayloadData({});
                  setCredentialValidation({ status: null, message: '' });
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="integ-name">Integration Name</Label>
                <Input
                  id="integ-name"
                  placeholder="e.g., Google Calendar Sync"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="integ-desc">Description</Label>
                <Input
                  id="integ-desc"
                  placeholder="What does this integration do?"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="source">Source Service</Label>
                <Select
                  value={formData.sourceService}
                  onValueChange={(value) => {
                    setFormData({ ...formData, sourceService: value, selectedMethod: '' });
                    setCredentialValidation({ status: 'loading', message: '' });
                    setPayloadData({});
                    setTestResult(null);

                    // Simulate credential authentication
                    setTimeout(() => {
                      // Mock: Google APIs success, Azure APIs error
                      if (value === 'Google APIs') {
                        setCredentialValidation({
                          status: 'success',
                          message: '✓ Credentials verified successfully for Google APIs'
                        });
                      } else if (value === 'Azure APIs') {
                        setCredentialValidation({
                          status: 'error',
                          message: '✗ Credential expired. Please re-authenticate to continue.'
                        });
                      } else {
                        setCredentialValidation({
                          status: 'success',
                          message: `✓ Credentials verified successfully for ${value}`
                        });
                      }
                    }, 1500);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Salesforce">Salesforce</SelectItem>
                    <SelectItem value="Google APIs">Google APIs</SelectItem>
                    <SelectItem value="Azure APIs">Azure APIs</SelectItem>
                    <SelectItem value="Slack">Slack</SelectItem>
                    <SelectItem value="Stripe">Stripe</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Credential Validation Status */}
              {credentialValidation.status && (
                <div className={`p-3 rounded-lg space-y-2 ${
                  credentialValidation.status === 'loading'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    : credentialValidation.status === 'success'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  <p className="text-sm font-medium">
                    {credentialValidation.status === 'loading' && '⏳ Authenticating...'}
                    {credentialValidation.status === 'success' && credentialValidation.message}
                    {credentialValidation.status === 'error' && credentialValidation.message}
                  </p>

                  {credentialValidation.status === 'error' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2 bg-red-600 hover:bg-red-700 text-white border-red-600"
                      onClick={() => setShowReAuthModal(true)}
                    >
                      Re-authenticate
                    </Button>
                  )}
                </div>
              )}

              {/* Methods Dropdown - appears after successful credential validation */}
              {formData.sourceService && credentialValidation.status === 'success' && (
                <div className="space-y-2">
                  <Label htmlFor="method">API Method</Label>
                  <Select value={formData.selectedMethod} onValueChange={(value) => {
                    setFormData({ ...formData, selectedMethod: value });
                    setPayloadData({});
                    setTestResult(null);
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a method" />
                    </SelectTrigger>
                    <SelectContent>
                      {((endpointsData as any)[formData.sourceService] || []).map((endpoint: Endpoint) => (
                        <SelectItem key={endpoint.id} value={endpoint.id.toString()}>
                          {endpoint.method} - {endpoint.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.selectedMethod && (
                    <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      {((endpointsData as any)[formData.sourceService] || []).find((e: Endpoint) => e.id.toString() === formData.selectedMethod)?.description}
                    </div>
                  )}
                </div>
              )}

              {/* Disabled message when credentials are invalid */}
              {formData.sourceService && credentialValidation.status === 'error' && (
                <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 text-sm">
                  Please re-authenticate your credentials to continue selecting API methods.
                </div>
              )}

              {/* Payload fields - appears after selecting a method */}
              {formData.selectedMethod && (
                <div className="space-y-3 border-t border-border pt-4">
                  <h4 className="font-semibold text-sm">Configure Payload</h4>
                  {Object.keys(((endpointsData as any)[formData.sourceService] || []).find((e: Endpoint) => e.id.toString() === formData.selectedMethod)?.payload || {}).length === 0 ? (
                    <p className="text-xs text-muted-foreground">No payload required for this method</p>
                  ) : (
                    <div className="space-y-2">
                      {Object.entries(
                        ((endpointsData as any)[formData.sourceService] || []).find((e: Endpoint) => e.id.toString() === formData.selectedMethod)?.payload || {}
                      ).map(([key, type]) => (
                        <div key={key} className="space-y-1">
                          <Label htmlFor={`payload-${key}`} className="text-xs capitalize">
                            {key.replace(/_/g, ' ')}
                          </Label>
                          <Input
                            id={`payload-${key}`}
                            placeholder={`Enter ${key}...`}
                            value={payloadData[key] || ''}
                            onChange={(e) => setPayloadData({ ...payloadData, [key]: e.target.value })}
                            type={type === 'number' ? 'number' : type === 'boolean' ? 'checkbox' : 'text'}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Test Result */}
              {testResult && (
                <div className={`p-3 rounded-lg ${
                  testResult.status === 'success'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  <p className="text-sm font-medium">{testResult.status === 'success' ? '✓ Test Passed' : '✗ Test Failed'}</p>
                  <p className="text-xs mt-1">{testResult.message}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="trigger">Trigger Type</Label>
                <Select value={formData.triggerType} onValueChange={(value) => setFormData({ ...formData, triggerType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Manual">Manual</SelectItem>
                    <SelectItem value="Scheduled">Scheduled</SelectItem>
                    <SelectItem value="Webhook">Webhook</SelectItem>
                    <SelectItem value="Real-time Event">Real-time Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <div className="px-6 py-4 border-t border-border flex gap-2 justify-end">
              <Button variant="outline" onClick={() => {
                setShowAddModal(false);
                setTestResult(null);
                setPayloadData({});
                setCredentialValidation({ status: null, message: '' });
              }}>
                Cancel
              </Button>
              {formData.selectedMethod && (
                <Button
                  variant="outline"
                  onClick={() => {
                    const hasRequiredFields = Object.keys(payloadData).length > 0;
                    if (hasRequiredFields) {
                      setTestResult({
                        status: 'success',
                        message: `Method tested successfully with ${Object.keys(payloadData).length} parameters.`
                      });
                    } else {
                      setTestResult({
                        status: 'error',
                        message: 'Please fill in at least one field before testing.'
                      });
                    }
                  }}
                >
                  Test Method
                </Button>
              )}
              <Button onClick={() => {
                if (!formData.name) {
                  toast.error('Please enter integration name');
                  return;
                }
                if (!formData.sourceService) {
                  toast.error('Please select a source service');
                  return;
                }
                if (!formData.selectedMethod) {
                  toast.error('Please select a method');
                  return;
                }

                toast.success('Integration created', {
                  description: `${formData.name} has been created successfully.`,
                  duration: 3000,
                });

                setShowAddModal(false);
                setFormData({ name: '', description: '', sourceService: '', destinationService: '', selectedMethod: '', triggerType: 'Manual' });
                setPayloadData({});
                setTestResult(null);
                setCredentialValidation({ status: null, message: '' });
              }}>
                Create Integration
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
