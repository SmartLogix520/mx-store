import 'dotenv/config';
import express from 'express';
import products from './api/products.js';
import orders from './api/orders.js';

const app = express();
app.use(express.json());
app.all('/api/products', products);
app.all('/api/orders', orders);

app.listen(3000, () => console.log('API locale : http://localhost:3000'));