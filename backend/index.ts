import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { tenantMiddleware } from './middleware';
import { getTenantClient, pool } from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors() as any);
// Increase limit for Base64 images
app.use(express.json({ limit: '50mb' }) as any);

// --- PUBLIC ROUTES (No Tenant Context Needed) ---

app.get('/health', (req, res) => res.send('CloudPOS Backend Operational'));

app.post('/auth/register', async (req, res) => {
  res.json({ message: "Registration endpoint placeholder" });
});

app.post('/auth/login', async (req, res) => {
  res.json({ token: "mock.jwt.token", user: { id: "1", tenantId: "t1" } });
});


// --- PROTECTED ROUTES (Tenant Context Enforced) ---

app.use('/api', tenantMiddleware);

// Fetch Categories
app.get('/api/categories', async (req, res) => {
  const tenantId = (req as any).tenantId!;
  let client;
  try {
    client = await getTenantClient(tenantId);
    const result = await client.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  } finally {
    if (client) client.release();
  }
});

// Create Category
app.post('/api/categories', async (req, res) => {
  const tenantId = (req as any).tenantId!;
  const { name } = req.body;
  let client;
  try {
    client = await getTenantClient(tenantId);
    const result = await client.query(
      'INSERT INTO categories (tenant_id, name) VALUES ($1, $2) RETURNING *',
      [tenantId, name]
    // Supabase client setup
    import { createClient } from '@supabase/supabase-js';

    const supabaseUrl = 'https://vwaaahrjkobajjwklosy.supabase.co';
    const supabaseKey = 'sb_publishable_2qnMYPjMQDULg3LAa2yQCA_fUCZW3DU';
    export const supabase = createClient(supabaseUrl, supabaseKey);
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category' });
  } finally {
    if (client) client.release();
  }
});

// Fetch Products
app.get('/api/products', async (req, res) => {
  const tenantId = (req as any).tenantId!; 
  let client;
  try {
    client = await getTenantClient(tenantId);
    const result = await client.query('SELECT * FROM products ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  } finally {
    if (client) client.release();
  }
});

// Create Product
app.post('/api/products', async (req, res) => {
  const tenantId = (req as any).tenantId!;
  const { name, price, stock, categoryId, imageUrl, options } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Product name is required' });
  }
  
  const priceNum = Number(price);
  if (price === undefined || isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ error: 'Valid non-negative price is required' });
  }

  const stockNum = stock !== undefined ? Number(stock) : 0;
  
  // Ensure options is valid JSON
  const optionsJson = options ? JSON.stringify(options) : '[]';

  let client;
  try {
    client = await getTenantClient(tenantId);

    const result = await client.query(
      `INSERT INTO products (tenant_id, name, price, stock, category_id, image_url, options) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [tenantId, name, priceNum, stockNum, categoryId || null, imageUrl || null, optionsJson]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create Product Error:', err);
    res.status(500).json({ error: 'Failed to create product' });
  } finally {
    if (client) client.release();
  }
});

// Create Order
app.post('/api/orders', async (req, res) => {
  const tenantId = (req as any).tenantId!;
  const { items, total } = req.body;

  let client;
  try {
    client = await getTenantClient(tenantId);
    await client.query('BEGIN');

    const orderRes = await client.query(
      'INSERT INTO orders (tenant_id, total, status) VALUES ($1, $2, $3) RETURNING id',
      [tenantId, total, 'COMPLETED']
    );
    const orderId = orderRes.rows[0].id;

    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [orderId, item.productId, item.quantity, item.price]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ id: orderId, status: 'COMPLETED' });

  } catch (err) {
    if (client) await client.query('ROLLBACK');
    console.error('Order Transaction Failed:', err);
    res.status(500).json({ error: 'Transaction failed' });
  } finally {
    if (client) client.release();
  }
});

app.listen(PORT, () => {
  console.log(`CloudPOS Backend running on port ${PORT}`);
});