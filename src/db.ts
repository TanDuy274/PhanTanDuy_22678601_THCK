import { openDatabaseSync, SQLiteDatabase } from "expo-sqlite";

export const db: SQLiteDatabase = openDatabaseSync("movies.db");

export async function runQuery(sql: string, params: any[] = []) {
  return await db.runAsync(sql, params);
}

export async function selectAll(sql: string, params: any[] = []) {
  return await db.getAllAsync(sql, params);
}

export async function selectOne(sql: string, params: any[] = []) {
  return await db.getFirstAsync(sql, params);
}
