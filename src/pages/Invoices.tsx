import { useLiveQuery } from 'dexie-react-hooks';
import { db, getInvoice } from '@/lib/db';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, IndianRupee, Printer, Download } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export default function Invoices() {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
  
  const invoices = useLiveQuery(async () => {
    const all = await db.invoices.orderBy('createdAt').reverse().toArray();
    return Promise.all(all.map(async (inv) => {
      const client = await db.clients.get(inv.clientId);
      return { ...inv, client };
    }));
  });

  const selectedInvoice = useLiveQuery(async () => {
    if (!selectedInvoiceId) return null;
    return getInvoice(selectedInvoiceId);
  }, [selectedInvoiceId]);

  const handlePrint = () => window.print();

  return (
    <AppLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">View and print generated invoices</p>
        </div>

        {invoices && invoices.length > 0 ? (
          <div className="grid gap-4">
            {invoices.map((invoice) => (
              <Card key={invoice.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedInvoiceId(invoice.id!)}>
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{invoice.invoiceNo}</p>
                      <p className="text-sm text-muted-foreground">{invoice.client?.firmName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg tabular-nums flex items-center justify-end"><IndianRupee className="h-4 w-4" />{invoice.total.toLocaleString('en-IN')}</p>
                    <p className="text-sm text-muted-foreground">{new Date(invoice.date).toLocaleDateString('en-IN')}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium mb-2">No invoices yet</h3>
            <p className="text-muted-foreground">Create your first invoice from the Billing page</p>
          </div>
        )}

        {/* Invoice Preview Dialog */}
        <Dialog open={!!selectedInvoiceId} onOpenChange={() => setSelectedInvoiceId(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            {selectedInvoice && (
              <div className="space-y-6" id="invoice-print">
                <div className="flex justify-between items-start border-b pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-primary">TextileParts</h2>
                    <p className="text-sm text-muted-foreground">Spare Parts & Repairs</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{selectedInvoice.invoice.invoiceNo}</p>
                    <p className="text-sm text-muted-foreground">{new Date(selectedInvoice.invoice.date).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Bill To:</p>
                  <p className="font-semibold">{selectedInvoice.client?.firmName}</p>
                  <p className="text-sm">{selectedInvoice.client?.ownerName}</p>
                  <p className="text-sm text-muted-foreground">{selectedInvoice.client?.phone}</p>
                </div>

                <table className="w-full">
                  <thead><tr className="bg-primary text-primary-foreground"><th className="p-3 text-left">Item</th><th className="p-3 text-center">Qty</th><th className="p-3 text-right">Rate</th><th className="p-3 text-right">Amount</th></tr></thead>
                  <tbody>
                    {selectedInvoice.items.map((item) => (
                      <tr key={item.id} className="border-b"><td className="p-3">{item.itemName}</td><td className="p-3 text-center tabular-nums">{item.qty}</td><td className="p-3 text-right tabular-nums">₹{item.rate.toLocaleString('en-IN')}</td><td className="p-3 text-right tabular-nums">₹{item.amount.toLocaleString('en-IN')}</td></tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">₹{selectedInvoice.invoice.subtotal.toLocaleString('en-IN')}</span></div>
                    {selectedInvoice.invoice.gstPercent > 0 && <div className="flex justify-between"><span>GST ({selectedInvoice.invoice.gstPercent}%)</span><span className="tabular-nums">₹{selectedInvoice.invoice.gstAmount.toLocaleString('en-IN')}</span></div>}
                    <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span className="tabular-nums">₹{selectedInvoice.invoice.total.toLocaleString('en-IN')}</span></div>
                  </div>
                </div>

                <p className="text-center text-muted-foreground pt-4 border-t">Thank you for your business!</p>

                <div className="flex gap-3 print:hidden">
                  <Button className="flex-1" onClick={handlePrint}><Printer className="h-4 w-4 mr-2" />Print</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
