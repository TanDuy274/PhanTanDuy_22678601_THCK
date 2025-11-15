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
import { Movie, useMovies } from "@/hooks/useMovies";
import AddMovieModal from "@/components/AddMovieModal";
import EditMovieModal from "@/components/EditMovieModal";

export default function App() {
  const { movies, loading, loadMovies, toggleWatched } = useMovies();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading movies...</Text>
      </View>
    );
  }

  const handleLongPress = (movie: Movie) => {
    setSelectedMovie(movie);
    setEditModalVisible(true);
  };

  const renderItem = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      onPress={() => toggleWatched(item.id, item.watched)}
      onLongPress={() => handleLongPress(item)}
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
      <Button title="Thêm phim +" onPress={() => setAddModalVisible(true)} />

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
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdded={loadMovies}
      />

      <EditMovieModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        movie={selectedMovie}
        onUpdated={loadMovies}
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
