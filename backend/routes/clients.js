import express from 'express';

const router = express.Router();

// In-memory storage (replace with actual database later)
let clients = [];
let clientIdCounter = 1;

// GET all clients
router.get('/', (req, res) => {
  res.json(clients);
});

// GET client by ID
router.get('/:id', (req, res) => {
  const client = clients.find(c => c.id === parseInt(req.params.id));
  if (!client) {
    return res.status(404).json({ error: 'Client not found' });
  }
  res.json(client);
});

// POST create new client
router.post('/', (req, res) => {
  const newClient = {
    id: clientIdCounter++,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  clients.push(newClient);
  res.status(201).json(newClient);
});

// PUT update client
router.put('/:id', (req, res) => {
  const index = clients.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Client not found' });
  }
  
  clients[index] = {
    ...clients[index],
    ...req.body,
    id: parseInt(req.params.id),
    updatedAt: new Date().toISOString()
  };
  
  res.json(clients[index]);
});

// DELETE client
router.delete('/:id', (req, res) => {
  const index = clients.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Client not found' });
  }
  
  clients.splice(index, 1);
  res.status(204).send();
});

export default router;
