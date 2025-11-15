import { useEffect, useState } from "react";
import { selectAll } from "../db";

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

  return { movies, loading, loadMovies };
}
