import express from 'express';

const router = express.Router();

// In-memory storage
let services = [];
let serviceIdCounter = 1;

// GET all services
router.get('/', (req, res) => {
  res.json(services);
});

// GET service by ID
router.get('/:id', (req, res) => {
  const service = services.find(s => s.id === parseInt(req.params.id));
  if (!service) {
    return res.status(404).json({ error: 'Service not found' });
  }
  res.json(service);
});

// POST create new service
router.post('/', (req, res) => {
  const newService = {
    id: serviceIdCounter++,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  services.push(newService);
  res.status(201).json(newService);
});

// PUT update service
router.put('/:id', (req, res) => {
  const index = services.findIndex(s => s.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Service not found' });
  }
  
  services[index] = {
    ...services[index],
    ...req.body,
    id: parseInt(req.params.id),
    updatedAt: new Date().toISOString()
  };
  
  res.json(services[index]);
});

// DELETE service
router.delete('/:id', (req, res) => {
  const index = services.findIndex(s => s.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Service not found' });
  }
  
  services.splice(index, 1);
  res.status(204).send();
});

export default router;
