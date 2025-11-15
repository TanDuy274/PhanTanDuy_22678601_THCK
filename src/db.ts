// src/db.ts
import type { SQLiteDatabase } from "expo-sqlite";

/**
 * Create movies table if not exists and seed sample data if empty.
 * This uses the sync API available via SQLiteProvider (db.execSync / db.getFirstSync / db.runSync / db.getAllSync)
 */
export function migrateAndSeed(db: SQLiteDatabase) {
  // Create table
  db.execSync(
    `CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      year INTEGER,
      watched INTEGER DEFAULT 0,
      rating INTEGER,
      created_at INTEGER
    );`
  );

  // Check count
  try {
    const r = db.getFirstSync("SELECT COUNT(*) as cnt FROM movies;");
    const cnt = r?.cnt ?? 0;
    if (cnt === 0) {
      const now = Date.now();
      const samples = [
        {
          title: "Inception",
          year: 2010,
          watched: 1,
          rating: 5,
          created_at: now - 1000,
        },
        {
          title: "Interstellar",
          year: 2014,
          watched: 0,
          rating: null,
          created_at: now - 500,
        },
        {
          title: "Parasite",
          year: 2019,
          watched: 0,
          rating: 4,
          created_at: now,
        },
      ];
      for (const s of samples) {
        db.runSync(
          `INSERT INTO movies (title, year, watched, rating, created_at) VALUES (?,?,?,?,?);`,
          [
            s.title,
            s.year ?? null,
            s.watched ?? 0,
            s.rating ?? null,
            s.created_at ?? Date.now(),
          ]
        );
      }
    }
  } catch (err) {
    // In case some provider implementations differ; swallow but log to console.
    // eslint-disable-next-line no-console
    console.warn("migrateAndSeed error:", err);
  }
}
