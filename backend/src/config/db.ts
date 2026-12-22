import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const projectRoot = path.basename(process.cwd()) === 'backend'
  ? process.cwd()
  : path.resolve(process.cwd(), 'backend');

const dbPath = path.resolve(projectRoot, 'database/ecole.sqlite');
const migrationsDir = path.resolve(projectRoot, 'database/migrations');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

export function runMigrations(): void {
  if (!fs.existsSync(migrationsDir)) return;

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    db.exec(sql);
  }
}