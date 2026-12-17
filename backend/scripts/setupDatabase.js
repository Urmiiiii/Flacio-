const fs = require('fs');
const path = require('path');
require('dotenv').config();
const mysql = require('mysql2/promise');

function splitSqlScript(contents) {
  const statements = [];
  const lines = contents.split(/\r?\n/);
  let delimiter = ';';
  let buffer = '';

  for (const line of lines) {
    const delimiterDirective = line.trim().match(/^DELIMITER\s+(\S+)$/i);
    if (delimiterDirective) {
      delimiter = delimiterDirective[1];
      continue;
    }
    buffer += `${line}\n`;
    if (buffer.trimEnd().endsWith(delimiter)) {
      const statement = buffer.trim().slice(0, -delimiter.length).trim();
      if (statement) statements.push(statement);
      buffer = '';
    }
  }
  if (buffer.trim()) statements.push(buffer.trim());
  return statements;
}

async function setupDatabase() {
  const database = process.env.MYSQL_DATABASE || 'flacio';
  if (!/^[a-zA-Z0-9_]+$/.test(database)) throw new Error('MYSQL_DATABASE can contain only letters, numbers, and underscores');

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    multipleStatements: false,
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
    await connection.query(`USE \`${database}\``);
    const sql = fs.readFileSync(path.join(__dirname, '..', 'sql', 'schema.sql'), 'utf8');
    const statements = splitSqlScript(sql);
    for (const statement of statements) await connection.query(statement);
    console.log(`MySQL schema and stored procedures are ready in database "${database}".`);
  } finally {
    await connection.end();
  }
}

setupDatabase().catch((error) => {
  console.error('MySQL setup failed:', error.message);
  process.exitCode = 1;
});
