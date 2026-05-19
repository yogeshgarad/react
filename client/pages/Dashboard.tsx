import { ArrowUpRight, Activity, Zap, AlertTriangle, BarChart3, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import integrationsData from '@/data/integrations.json';
import servicesData from '@/data/services.json';
import credentialsData from '@/data/credentials.json';

const activeIntegrations = (integrationsData as any[]).filter(i => i.status === 'active').length;
const failedIntegrations = (integrationsData as any[]).filter(i => i.status === 'failed').length;
const totalIntegrations = (integrationsData as any[]).length;
const totalServices = (servicesData as any[]).length;
const activeCredentials = (credentialsData as any[]).filter(c => c.status === 'active').length;

const stats = [
  {
    title: 'Total Integrations',
    value: totalIntegrations.toString(),
    change: '+2',
    changePercent: 8.2,
    icon: Plug,
    bgColor: 'bg-blue-100 dark:bg-blue-900',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    title: 'Active Connections',
    value: activeIntegrations.toString(),
    change: `+${activeIntegrations - 3}`,
    changePercent: 12.5,
    icon: Activity,
    bgColor: 'bg-green-100 dark:bg-green-900',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  {
    title: 'Failed APIs',
    value: failedIntegrations.toString(),
    change: `+${failedIntegrations}`,
    changePercent: failedIntegrations * 25,
    icon: AlertTriangle,
    bgColor: 'bg-red-100 dark:bg-red-900',
    iconColor: 'text-red-600 dark:text-red-400',
  },
  {
    title: 'Total Services',
    value: totalServices.toString(),
    change: '0',
    changePercent: 0,
    icon: Zap,
    bgColor: 'bg-purple-100 dark:bg-purple-900',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
];

const activityData = [
  { name: 'Mon', executions: 4, failed: 0 },
  { name: 'Tue', executions: 8, failed: 1 },
  { name: 'Wed', executions: 6, failed: 0 },
  { name: 'Thu', executions: 9, failed: 1 },
  { name: 'Fri', executions: 7, failed: 0 },
  { name: 'Sat', executions: 3, failed: 0 },
  { name: 'Sun', executions: 2, failed: 0 },
];

const usageData = [
  { name: 'Week 1', usage: 65 },
  { name: 'Week 2', usage: 78 },
  { name: 'Week 3', usage: 92 },
  { name: 'Week 4', usage: 85 },
];

const recentIntegrations = (integrationsData as any[]).slice(0, 4);

import { Plug } from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor your integrations and API connections in real-time
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center mt-2 text-xs">
                  <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-green-600 font-medium">{stat.change}</span>
                  <span className="text-muted-foreground ml-1">
                    ({stat.changePercent}%)
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity</CardTitle>
            <CardDescription>Integration executions over the last week</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
                <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="executions"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Usage Chart */}
        <Card>
          <CardHeader>
            <CardTitle>API Usage Metrics</CardTitle>
            <CardDescription>Usage percentage by week</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={usageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
                <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="usage" fill="hsl(var(--secondary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Integrations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Integrations</CardTitle>
            <CardDescription>Your active integrations and their status</CardDescription>
          </div>
          <Button>View All</Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentIntegrations.map((integration) => (
              <div
                key={integration.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Plug className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{integration.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Last run {integration.lastRun}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <TrendingUp className="w-4 h-4" />
                      {integration.executions}
                    </div>
                    <p className="text-xs text-muted-foreground">executions</p>
                  </div>
                  <Badge
                    variant={integration.status === 'active' ? 'default' : 'destructive'}
                    className="capitalize"
                  >
                    {integration.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
