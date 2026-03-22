//db connection postgresql
const { Pool } = require("pg");
const pool = new Pool({
  user: "sujanshrestha",
  host: "127.0.0.1",
  database: "ai_agent",
  password: "your_password",
  port: 5432,
});

module.exports = pool;
