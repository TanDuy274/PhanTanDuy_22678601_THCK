import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { initMoviesTable } from "@/dbSetup";
import { useMovies } from "@/hooks/useMovies";

export default function App() {
  const { movies, loading } = useMovies();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading movies...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, paddingTop: 50 }}>
      {movies.length === 0 ? (
        <View style={styles.center}>
          <Text>Chưa có phim nào trong danh sách.</Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.title}>
                {item.title} ({item.year || "-"})
              </Text>
              <Text>
                {item.watched ? "✅ Đã xem" : "❌ Chưa xem"}{" "}
                {item.rating ? `| ⭐ ${item.rating}` : ""}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  item: { padding: 15, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  title: { fontSize: 16, fontWeight: "bold" },
});
