import { Settings as SettingsIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Settings() {
  return (
    <div className="p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your account and integration preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
          <CardDescription>Manage your account preferences and security settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <h3 className="font-medium">Profile Information</h3>
              <p className="text-sm text-muted-foreground mt-1">Update your account details</p>
            </div>
            <Button variant="outline">Edit Profile</Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <h3 className="font-medium">API Keys</h3>
              <p className="text-sm text-muted-foreground mt-1">Manage your API access keys</p>
            </div>
            <Button variant="outline">View Keys</Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <h3 className="font-medium">Security</h3>
              <p className="text-sm text-muted-foreground mt-1">Password and authentication settings</p>
            </div>
            <Button variant="outline">Manage Security</Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <h3 className="font-medium">Notifications</h3>
              <p className="text-sm text-muted-foreground mt-1">Email and alert preferences</p>
            </div>
            <Button variant="outline">Configure</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Integration Settings</CardTitle>
          <CardDescription>Configure default behavior for your integrations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium text-sm">Webhook Timeout</h4>
            <p className="text-sm text-muted-foreground">
              Set the timeout duration for webhook executions. Default: 30 seconds.
            </p>
          </div>

          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium text-sm">Retry Policy</h4>
            <p className="text-sm text-muted-foreground">
              Configure automatic retry behavior for failed executions.
            </p>
          </div>

          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium text-sm">Execution Logging</h4>
            <p className="text-sm text-muted-foreground">
              Control the level of detail logged for integration executions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
