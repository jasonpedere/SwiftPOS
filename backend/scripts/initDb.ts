import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import process from 'process';
import { pool } from '../db';

// Fix for __dirname in ESM environments
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initDb = async () => {
  const client = await pool.connect();
  try {
    const schemaPath = path.join(__dirname, '../schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Running schema migration...');
    await client.query(schemaSql);
    console.log('Database initialized successfully with RLS policies.');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    client.release();
    process.exit();
  }
};

initDb();