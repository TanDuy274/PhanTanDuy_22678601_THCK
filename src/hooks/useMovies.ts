import { useEffect, useMemo, useState } from "react";
import { runQuery, selectAll } from "../db";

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

  // ✅ toggle watched
  const toggleWatched = async (id: number, currentWatched: number) => {
    try {
      await runQuery(`UPDATE movies SET watched = ? WHERE id = ?`, [
        currentWatched ? 0 : 1,
        id,
      ]);
      loadMovies(); // refresh
    } catch (err) {
      console.error("Toggle watched error:", err);
    }
  };

  // ✅ delete movie
  const deleteMovie = async (id: number) => {
    try {
      await runQuery(`DELETE FROM movies WHERE id = ?`, [id]);
      loadMovies();
    } catch (err) {
      console.error("Delete movie error:", err);
    }
  };

  // ✅ filteredMovies dùng useMemo để tối ưu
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
  };
}
