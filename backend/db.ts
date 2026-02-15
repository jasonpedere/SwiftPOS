import { Pool, PoolClient } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// PostgreSQL Connection Pool
// Connection string format: postgres://user:password@host:5432/database
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/cloudpos',
  max: 20, // Max clients in the pool
  idleTimeoutMillis: 30000,
});

/**
 * RLS (Row Level Security) Helper
 * 
 * Instead of manually adding "WHERE tenant_id = $1" to every query,
 * we use this helper to get a client that has the tenant context pre-set
 * in the database session. PostgreSQL RLS policies will then automatically
 * filter rows based on `app.current_tenant_id`.
 */
export const getTenantClient = async (tenantId: string): Promise<PoolClient> => {
  const client = await pool.connect();
  try {
    // Securely set the session variable for this transaction/connection usage
    await client.query(`SET app.current_tenant_id = $1`, [tenantId]);
    return client;
  } catch (err) {
    client.release();
    throw err;
  }
};