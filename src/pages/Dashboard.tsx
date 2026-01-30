import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db, getDatabaseStats, getDailySales } from '@/lib/db';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Package,
  Wrench,
  FileText,
  Receipt,
  TrendingUp,
  ArrowRight,
  IndianRupee
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [todaySales, setTodaySales] = useState(0);
  const stats = useLiveQuery(() => getDatabaseStats());
  
  const recentInvoices = useLiveQuery(async () => {
    const invoices = await db.invoices.orderBy('createdAt').reverse().limit(5).toArray();
    const withClients = await Promise.all(
      invoices.map(async (invoice) => {
        const client = await db.clients.get(invoice.clientId);
        return { ...invoice, client };
      })
    );
    return withClients;
  });

  useEffect(() => {
    getDailySales(new Date()).then(setTodaySales);
  }, []);

  return (
    <AppLayout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header flex items-center justify-between">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Welcome back! Here's your business overview.</p>
          </div>
          <Link to="/billing">
            <Button size="lg" className="gap-2">
              <Receipt className="h-5 w-5" />
              New Invoice
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="stat-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="stat-label">Today's Sales</p>
                  <p className="stat-value flex items-center gap-1">
                    <IndianRupee className="h-6 w-6" />
                    <span className="tabular-nums">{todaySales.toLocaleString('en-IN')}</span>
                  </p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="stat-label">Total Clients</p>
                  <p className="stat-value tabular-nums">{stats?.clientCount || 0}</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="stat-label">Products</p>
                  <p className="stat-value tabular-nums">{stats?.productCount || 0}</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Package className="h-6 w-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="stat-label">Total Invoices</p>
                  <p className="stat-value tabular-nums">{stats?.invoiceCount || 0}</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-6 w-6 text-secondary-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Recent Invoices */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Link to="/billing">
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Receipt className="h-5 w-5 text-accent" />
                  Create New Invoice
                  <ArrowRight className="h-4 w-4 ml-auto" />
                </Button>
              </Link>
              <Link to="/clients">
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Users className="h-5 w-5 text-primary" />
                  Add New Client
                  <ArrowRight className="h-4 w-4 ml-auto" />
                </Button>
              </Link>
              <Link to="/products">
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Package className="h-5 w-5 text-success" />
                  Add New Product
                  <ArrowRight className="h-4 w-4 ml-auto" />
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Wrench className="h-5 w-5 text-muted-foreground" />
                  Add New Service
                  <ArrowRight className="h-4 w-4 ml-auto" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Invoices */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Invoices</CardTitle>
              <Link to="/invoices">
                <Button variant="ghost" size="sm" className="gap-1">
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentInvoices && recentInvoices.length > 0 ? (
                <div className="space-y-3">
                  {recentInvoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{invoice.invoiceNo}</p>
                          <p className="text-sm text-muted-foreground">
                            {invoice.client?.firmName || 'Unknown Client'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold tabular-nums flex items-center gap-1">
                          <IndianRupee className="h-4 w-4" />
                          {invoice.total.toLocaleString('en-IN')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(invoice.date).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No invoices yet</p>
                  <p className="text-sm">Create your first invoice to get started</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
