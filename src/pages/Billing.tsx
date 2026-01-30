import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { db, generateInvoiceNumber, createInvoice } from '@/lib/db';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Package, Wrench, IndianRupee, Search, Building2 } from 'lucide-react';
import type { Client, Product, Service, BillingItem } from '@/types';

export default function Billing() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientSearch, setClientSearch] = useState('');
  const [billingItems, setBillingItems] = useState<BillingItem[]>([]);
  const [gstPercent, setGstPercent] = useState(0);
  const [itemType, setItemType] = useState<'product' | 'service'>('product');
  const [selectedItemId, setSelectedItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [customRate, setCustomRate] = useState('');

  const clients = useLiveQuery(() => db.clients.orderBy('firmName').toArray());
  const products = useLiveQuery(() => db.products.orderBy('name').toArray());
  const services = useLiveQuery(() => db.services.orderBy('name').toArray());

  const filteredClients = clients?.filter(c => 
    c.firmName.toLowerCase().includes(clientSearch.toLowerCase()) ||
    c.phone.includes(clientSearch)
  );

  const subtotal = billingItems.reduce((sum, item) => sum + item.amount, 0);
  const gstAmount = (subtotal * gstPercent) / 100;
  const total = subtotal + gstAmount;

  const addItem = () => {
    if (!selectedItemId) return;
    
    const id = parseInt(selectedItemId);
    let item: BillingItem;

    if (itemType === 'product') {
      const product = products?.find(p => p.id === id);
      if (!product) return;
      const rate = customRate ? parseFloat(customRate) : product.rate;
      item = {
        tempId: crypto.randomUUID(),
        itemType: 'product',
        itemId: id,
        name: product.name,
        qty,
        rate,
        amount: qty * rate,
        imageData: product.imageData
      };
    } else {
      const service = services?.find(s => s.id === id);
      if (!service) return;
      const rate = customRate ? parseFloat(customRate) : service.rate;
      item = {
        tempId: crypto.randomUUID(),
        itemType: 'service',
        itemId: id,
        name: service.name,
        qty,
        rate,
        amount: qty * rate
      };
    }

    setBillingItems([...billingItems, item]);
    setSelectedItemId('');
    setQty(1);
    setCustomRate('');
  };

  const removeItem = (tempId: string) => {
    setBillingItems(billingItems.filter(i => i.tempId !== tempId));
  };

  const handleGenerateInvoice = async () => {
    if (!selectedClient) {
      toast({ title: 'Error', description: 'Please select a client', variant: 'destructive' });
      return;
    }
    if (billingItems.length === 0) {
      toast({ title: 'Error', description: 'Please add at least one item', variant: 'destructive' });
      return;
    }

    try {
      const invoiceNo = await generateInvoiceNumber();
      await createInvoice(
        {
          invoiceNo,
          clientId: selectedClient.id!,
          date: new Date(),
          subtotal,
          gstPercent,
          gstAmount,
          total
        },
        billingItems.map(item => ({
          itemType: item.itemType,
          itemId: item.itemId,
          itemName: item.name,
          qty: item.qty,
          rate: item.rate,
          amount: item.amount
        }))
      );
      toast({ title: 'Success', description: `Invoice ${invoiceNo} created` });
      navigate('/invoices');
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create invoice', variant: 'destructive' });
    }
  };

  return (
    <AppLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Create Invoice</h1>
          <p className="page-subtitle">Add items and generate invoice</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Client & Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client Selection */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Select Client</CardTitle></CardHeader>
              <CardContent>
                {selectedClient ? (
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-semibold">{selectedClient.firmName}</p>
                        <p className="text-sm text-muted-foreground">{selectedClient.phone}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setSelectedClient(null)}>Change</Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input className="pl-9" placeholder="Search client..." value={clientSearch} onChange={(e) => setClientSearch(e.target.value)} />
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {filteredClients?.map(client => (
                        <div key={client.id} className="p-3 border rounded-lg cursor-pointer hover:bg-muted" onClick={() => setSelectedClient(client)}>
                          <p className="font-medium">{client.firmName}</p>
                          <p className="text-sm text-muted-foreground">{client.phone}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Add Items */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Add Items</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <Select value={itemType} onValueChange={(v) => { setItemType(v as 'product' | 'service'); setSelectedItemId(''); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="product">Product</SelectItem>
                      <SelectItem value="service">Service</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {itemType === 'product' 
                        ? products?.map(p => <SelectItem key={p.id} value={p.id!.toString()}>{p.name} - ₹{p.rate}</SelectItem>)
                        : services?.map(s => <SelectItem key={s.id} value={s.id!.toString()}>{s.name} - ₹{s.rate}</SelectItem>)
                      }
                    </SelectContent>
                  </Select>
                  <Input type="number" min="1" value={qty} onChange={(e) => setQty(parseInt(e.target.value) || 1)} placeholder="Qty" />
                  <Input type="number" value={customRate} onChange={(e) => setCustomRate(e.target.value)} placeholder="Custom Rate" />
                  <Button onClick={addItem} disabled={!selectedItemId}><Plus className="h-4 w-4 mr-1" /> Add</Button>
                </div>

                {/* Items List */}
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-3 text-sm font-medium">Item</th>
                        <th className="text-center p-3 text-sm font-medium">Qty</th>
                        <th className="text-right p-3 text-sm font-medium">Rate</th>
                        <th className="text-right p-3 text-sm font-medium">Amount</th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {billingItems.map(item => (
                        <tr key={item.tempId} className="border-t">
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              {item.imageData ? (
                                <img src={item.imageData} className="h-10 w-10 rounded object-cover" alt="" />
                              ) : item.itemType === 'product' ? (
                                <Package className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <Wrench className="h-5 w-5 text-muted-foreground" />
                              )}
                              <span>{item.name}</span>
                            </div>
                          </td>
                          <td className="p-3 text-center tabular-nums">{item.qty}</td>
                          <td className="p-3 text-right tabular-nums">₹{item.rate.toLocaleString('en-IN')}</td>
                          <td className="p-3 text-right font-medium tabular-nums">₹{item.amount.toLocaleString('en-IN')}</td>
                          <td className="p-3"><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeItem(item.tempId)}><Trash2 className="h-4 w-4" /></Button></td>
                        </tr>
                      ))}
                      {billingItems.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No items added yet</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Summary */}
          <Card className="h-fit sticky top-6">
            <CardHeader><CardTitle className="text-lg">Invoice Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>GST %</Label>
                <Select value={gstPercent.toString()} onValueChange={(v) => setGstPercent(parseFloat(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No GST</SelectItem>
                    <SelectItem value="5">5%</SelectItem>
                    <SelectItem value="12">12%</SelectItem>
                    <SelectItem value="18">18%</SelectItem>
                    <SelectItem value="28">28%</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 py-4 border-t">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span></div>
                {gstPercent > 0 && <div className="flex justify-between"><span className="text-muted-foreground">GST ({gstPercent}%)</span><span className="tabular-nums">₹{gstAmount.toLocaleString('en-IN')}</span></div>}
                <div className="flex justify-between text-lg font-bold pt-2 border-t"><span>Total</span><span className="tabular-nums flex items-center"><IndianRupee className="h-5 w-5" />{total.toLocaleString('en-IN')}</span></div>
              </div>

              <Button className="w-full h-12 text-lg" onClick={handleGenerateInvoice} disabled={!selectedClient || billingItems.length === 0}>
                Generate Invoice
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
