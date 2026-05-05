const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

pool.on('connect', () => {
  console.log('Connected to Neon PostgreSQL');
});

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    roll_number VARCHAR(100) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'Student' CHECK (role IN ('Student', 'Staff', 'Admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    college VARCHAR(255) NOT NULL,
    contact VARCHAR(20) NOT NULL,
    roll_number VARCHAR(100) NOT NULL,
    symposium_name VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    team_or_individual VARCHAR(20) NOT NULL,
    team_members TEXT,
    event_date DATE NOT NULL,
    event_days_spent INTEGER NOT NULL,
    prize_amount DECIMAL(10, 2) NOT NULL,
    position_secured VARCHAR(50) NOT NULL,
    certification_link TEXT,
    inter_or_intra_event VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `INSERT INTO users (name, email, password, role)
   VALUES ('Super Admin', 'admin@kongu.edu', '$2a$10$wNghz.pX0U7E4y1U5T/v.O6vXyLp7R0Wz/q0R2/m3K/eU/2Z4O/ay', 'Admin')
   ON CONFLICT (email) DO NOTHING`
];

const init = async () => {
  for (const statement of schemaStatements) {
    await pool.query(statement);
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  init,
};
