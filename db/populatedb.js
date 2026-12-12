#! /usr/bin/env node

const { Client } = require("pg");
require("dotenv").config();

const SQL = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS developers (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(100) UNIQUE NOT NULL,
  country VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title VARCHAR(150) NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock_quantity INTEGER NOT NULL CHECK (stock_quantity >= 0),
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS item_developers (
  item_id INTEGER REFERENCES items(id) ON DELETE CASCADE,
  developer_id INTEGER REFERENCES developers(id) ON DELETE CASCADE,
  PRIMARY KEY (item_id, developer_id)
);

INSERT INTO categories (name, description) VALUES
  ('RPG', 'Role-playing games with deep story and progression'),
  ('Action', 'Fast-paced combat and exploration games'),
  ('Platformer', 'Jump-and-run games across obstacle stages')
ON CONFLICT (name) DO NOTHING;

INSERT INTO developers (name, country) VALUES
  ('FromSoftware', 'Japan'),
  ('Nintendo', 'Japan'),
  ('Capcom', 'Japan')
ON CONFLICT (name) DO NOTHING;

INSERT INTO items (title, price, stock_quantity, category_id) VALUES
  ('Elden Ring', 59.99, 15, 1),
  ('Super Mario Odyssey', 49.99, 20, 3),
  ('Resident Evil 4', 39.99, 12, 2);

INSERT INTO item_developers (item_id, developer_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3)
ON CONFLICT DO NOTHING;
`;

async function main() {
  console.log("seeding...");
  const client = new Client(
    process.argv[2]
      ? { connectionString: process.argv[2], ssl: { rejectUnauthorized: false } }
      : {
          host: process.env.DATABASE_HOST,
          user: process.env.DATABASE_USER,
          database: process.env.DATABASE_NAME,
          password: process.env.DATABASE_PASSWORD,
          port: process.env.DATABASE_PORT,
        }
  );
  await client.connect();
  await client.query(SQL);
  await client.end();
  console.log("done");
}

main();
