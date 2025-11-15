import { runQuery, selectAll } from "./db";

interface CountRow {
  c: number;
}

export async function initMoviesTable() {
  // 1. Tạo bảng movies nếu chưa có
  await runQuery(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      year INTEGER,
      watched INTEGER DEFAULT 0,
      rating INTEGER,
      created_at INTEGER
    );
  `);

  // 2. Kiểm tra xem bảng có dữ liệu chưa
  const rows = (await selectAll(
    `SELECT COUNT(*) as c FROM movies`
  )) as CountRow[];
  const count = rows[0]?.c ?? 0;

  if (count === 0) {
    // 3. Seed dữ liệu mẫu
    const now = Date.now();
    const sample = [
      { title: "Inception", year: 2010, rating: 5, created_at: now },
      { title: "Interstellar", year: 2014, rating: 5, created_at: now + 1 },
      { title: "The Dark Knight", year: 2008, rating: 5, created_at: now + 2 },
    ];

    for (const movie of sample) {
      await runQuery(
        `INSERT INTO movies (title, year, watched, rating, created_at) VALUES (?, ?, 0, ?, ?)`,
        [movie.title, movie.year, movie.rating, movie.created_at]
      );
    }
    console.log("Seeded sample movies:", sample.length);
  } else {
    console.log("Movies table already has data:", count);
  }
}
