import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export default function Reports() {
  return (
    <AppLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">View sales reports and analytics</p>
        </div>

        <Card>
          <CardContent className="py-16 text-center">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium mb-2">Reports Coming Soon</h3>
            <p className="text-muted-foreground">Generate invoices first to see your sales analytics</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
