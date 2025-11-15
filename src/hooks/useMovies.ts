import { useEffect, useMemo, useState } from "react";
import { db, runQuery, selectAll } from "../db";

export interface Movie {
  id: number;
  title: string;
  year?: number;
  watched: number; // 0 or 1
  rating?: number;
  created_at: number;
}

export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [searchText, setSearchText] = useState<string>("");
  const [watchedFilter, setWatchedFilter] = useState<
    "all" | "watched" | "unwatched"
  >("all");
  const [error, setError] = useState<string | null>(null);

  // Load tất cả phim từ SQLite
  const loadMovies = async () => {
    setLoading(true);
    try {
      const rows = await selectAll(
        `SELECT * FROM movies ORDER BY created_at DESC`
      );
      setMovies(rows as Movie[]);
    } catch (err) {
      console.error("Error loading movies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  // Toggle watched state
  const toggleWatched = async (id: number, currentWatched: number) => {
    try {
      await runQuery(`UPDATE movies SET watched = ? WHERE id = ?`, [
        currentWatched ? 0 : 1,
        id,
      ]);
      loadMovies();
    } catch (err) {
      console.error("Toggle watched error:", err);
    }
  };

  // Delete movie
  const deleteMovie = async (id: number) => {
    try {
      await runQuery(`DELETE FROM movies WHERE id = ?`, [id]);
      loadMovies();
    } catch (err) {
      console.error("Delete movie error:", err);
    }
  };

  // Filter & search movies (useMemo để tối ưu)
  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesSearch = movie.title
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const matchesFilter =
        watchedFilter === "all"
          ? true
          : watchedFilter === "watched"
          ? movie.watched === 1
          : movie.watched === 0;
      return matchesSearch && matchesFilter;
    });
  }, [movies, searchText, watchedFilter]);

  const importMovies = async (url: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("API trả về lỗi");
      const data: { title: string; year?: number; rating?: number }[] =
        await res.json();

      const existingMovies = movies.map((m) => `${m.title}_${m.year}`);

      for (const movie of data) {
        const key = `${movie.title}_${movie.year || ""}`;
        if (!existingMovies.includes(key)) {
          await runQuery(
            `INSERT INTO movies (title, year, rating, watched, created_at) VALUES (?, ?, ?, 0, ?)`,
            [movie.title, movie.year || null, movie.rating || null, Date.now()]
          );
        }
      }

      await loadMovies();
    } catch (err) {
      console.error(err);
      setError("Lỗi khi import phim từ API");
    } finally {
      setLoading(false);
    }
  };

  return {
    movies: filteredMovies,
    loading,
    loadMovies,
    toggleWatched,
    deleteMovie,
    searchText,
    setSearchText,
    watchedFilter,
    setWatchedFilter,
    importMovies,
    error,
  };
}
