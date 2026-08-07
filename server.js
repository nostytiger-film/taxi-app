const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage for demo
let orders = [];
let orderIdCounter = 1;

// API: create order
app.post('/api/orders', (req, res) => {
  const order = {
    id: orderIdCounter++,
    ...req.body,
    status: 'pending',
    createdAt: new Date().toISOString(),
    driverId: null
  };
  orders.push(order);
  // Notify all drivers
  io.emit('new_order', order);
  res.json(order);
});

// API: get pending orders
app.get('/api/orders/pending', (req, res) => {
  res.json(orders.filter(o => o.status === 'pending'));
});

// API: accept order
app.post('/api/orders/:id/accept', (req, res) => {
  const id = parseInt(req.params.id);
  const order = orders.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status !== 'pending') return res.status(400).json({ error: 'Already taken' });

  order.status = 'accepted';
  order.driverId = req.body.driverId || 'driver-1';
  order.acceptedAt = new Date().toISOString();

  // Notify client and all drivers
  io.emit('order_accepted', order);
  res.json(order);
});

// Socket connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send current pending orders to new driver
  socket.emit('pending_orders', orders.filter(o => o.status === 'pending'));

  socket.on('accept_order', (data) => {
    const order = orders.find(o => o.id === data.orderId);
    if (order && order.status === 'pending') {
      order.status = 'accepted';
      order.driverId = data.driverId || socket.id;
      order.acceptedAt = new Date().toISOString();
      io.emit('order_accepted', order);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Taxi server running on http://localhost:${PORT}`);
  console.log(`Клиент:     http://localhost:${PORT}/`);
  console.log(`Водитель:   http://localhost:${PORT}/driver.html`);
});
