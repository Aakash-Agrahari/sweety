import 'dotenv/config';
import pg from 'pg';

const { Pool, types } = pg;

// Return DATE columns as plain "YYYY-MM-DD" strings instead of JS Date objects.
types.setTypeParser(1082, (v) => v);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export default { query: (text, params) => pool.query(text, params), pool };
