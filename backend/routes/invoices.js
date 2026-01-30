import express from 'express';

const router = express.Router();

// In-memory storage
let invoices = [];
let invoiceItems = [];
let invoiceIdCounter = 1;
let itemIdCounter = 1;

// GET all invoices
router.get('/', (req, res) => {
  // Include invoice items with each invoice
  const invoicesWithItems = invoices.map(invoice => ({
    ...invoice,
    items: invoiceItems.filter(item => item.invoiceId === invoice.id)
  }));
  res.json(invoicesWithItems);
});

// GET invoice by ID
router.get('/:id', (req, res) => {
  const invoice = invoices.find(i => i.id === parseInt(req.params.id));
  if (!invoice) {
    return res.status(404).json({ error: 'Invoice not found' });
  }
  
  const items = invoiceItems.filter(item => item.invoiceId === invoice.id);
  res.json({ ...invoice, items });
});

// POST create new invoice
router.post('/', (req, res) => {
  const { items, ...invoiceData } = req.body;
  
  const newInvoice = {
    id: invoiceIdCounter++,
    ...invoiceData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  invoices.push(newInvoice);
  
  // Add invoice items
  const newItems = items?.map(item => ({
    id: itemIdCounter++,
    invoiceId: newInvoice.id,
    ...item
  })) || [];
  
  invoiceItems.push(...newItems);
  
  res.status(201).json({ ...newInvoice, items: newItems });
});

// PUT update invoice
router.put('/:id', (req, res) => {
  const { items, ...invoiceData } = req.body;
  const index = invoices.findIndex(i => i.id === parseInt(req.params.id));
  
  if (index === -1) {
    return res.status(404).json({ error: 'Invoice not found' });
  }
  
  invoices[index] = {
    ...invoices[index],
    ...invoiceData,
    id: parseInt(req.params.id),
    updatedAt: new Date().toISOString()
  };
  
  // Update items - remove old items and add new ones
  if (items) {
    invoiceItems = invoiceItems.filter(item => item.invoiceId !== parseInt(req.params.id));
    const newItems = items.map(item => ({
      id: item.id || itemIdCounter++,
      invoiceId: parseInt(req.params.id),
      ...item
    }));
    invoiceItems.push(...newItems);
  }
  
  const updatedItems = invoiceItems.filter(item => item.invoiceId === parseInt(req.params.id));
  res.json({ ...invoices[index], items: updatedItems });
});

// DELETE invoice
router.delete('/:id', (req, res) => {
  const index = invoices.findIndex(i => i.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Invoice not found' });
  }
  
  // Delete invoice items
  invoiceItems = invoiceItems.filter(item => item.invoiceId !== parseInt(req.params.id));
  
  invoices.splice(index, 1);
  res.status(204).send();
});

export default router;
