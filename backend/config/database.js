const mysql = require('mysql2/promise');

const mysqlHost = process.env.MYSQL_HOST || '127.0.0.1';
const isLoopbackDatabase = ['localhost', '127.0.0.1', '::1'].includes(mysqlHost);

const pool = mysql.createPool({
  host: mysqlHost,
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'flacio',
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_POOL_SIZE || 10),
  queueLimit: 0,
  decimalNumbers: true,
  supportBigNumbers: true,
  bigNumberStrings: false,
  allowPublicKeyRetrieval: isLoopbackDatabase,
});

async function callProcedure(name, parameters = []) {
  if (!/^sp_[a-z0-9_]+$/i.test(name)) throw new TypeError('Invalid stored procedure name');
  const placeholders = parameters.map(() => '?').join(', ');
  const [resultSets] = await pool.query(`CALL ${name}(${placeholders})`, parameters);
  return (resultSets || []).filter(Array.isArray);
}

function firstRow(resultSets, index = 0) {
  return resultSets?.[index]?.[0] || null;
}

function parseJson(value, fallback) {
  if (value == null) return fallback;
  if (typeof value !== 'string' && !Buffer.isBuffer(value)) return value;
  try { return JSON.parse(value.toString()); } catch { return fallback; }
}

module.exports = { pool, callProcedure, firstRow, parseJson };
