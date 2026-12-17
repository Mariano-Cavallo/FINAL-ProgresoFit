import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Las columnas DATE se devuelven como 'YYYY-MM-DD'. Si se convierten a Date,
// el navegador en Argentina las muestra con un día menos.
pg.types.setTypeParser(pg.types.builtins.DATE, (valor) => valor);

const poolConfig = process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 10 }
    : { host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, max: 10 };

export const pool = new pg.Pool(poolConfig);