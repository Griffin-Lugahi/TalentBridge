import pg from 'pg';

// Reads the PG... settings from .env automatically
 export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
