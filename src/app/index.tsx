import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Button,
  TouchableOpacity,
} from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { initMoviesTable } from "@/dbSetup";
import { useMovies } from "@/hooks/useMovies";
import AddMovieModal from "@/components/AddMovieModal";

export default function App() {
  const { movies, loading, loadMovies, toggleWatched } = useMovies();
  const [modalVisible, setModalVisible] = useState(false);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading movies...</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() => toggleWatched(item.id, item.watched)}
      style={[styles.item, item.watched ? styles.watched : null]}
    >
      <Text style={[styles.title, item.watched ? styles.watchedText : null]}>
        {item.title} ({item.year || "-"})
      </Text>
      <Text>
        {item.watched ? "✅ Đã xem" : "❌ Chưa xem"}{" "}
        {item.rating ? `| ⭐ ${item.rating}` : ""}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, paddingTop: 50 }}>
      <Button title="Thêm phim +" onPress={() => setModalVisible(true)} />

      {movies.length === 0 ? (
        <View style={styles.center}>
          <Text>Chưa có phim nào trong danh sách.</Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}

      <AddMovieModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdded={loadMovies}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  item: { padding: 15, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  title: { fontSize: 16, fontWeight: "bold" },
  watched: { backgroundColor: "#f0f0f0" },
  watchedText: { textDecorationLine: "line-through", color: "#888" },
});
