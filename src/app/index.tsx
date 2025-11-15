import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Button,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { Movie, useMovies } from "@/hooks/useMovies";
import AddMovieModal from "@/components/AddMovieModal";
import EditMovieModal from "@/components/EditMovieModal";

export default function App() {
  const {
    movies,
    loading,
    loadMovies,
    toggleWatched,
    deleteMovie,
    searchText,
    setSearchText,
    watchedFilter,
    setWatchedFilter,
  } = useMovies();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // DropdownPicker states
  const [openFilter, setOpenFilter] = useState(false);
  const [filterValue, setFilterValue] = useState(watchedFilter);
  const [filterItems, setFilterItems] = useState([
    { label: "Tất cả", value: "all" },
    { label: "Đã xem", value: "watched" },
    { label: "Chưa xem", value: "unwatched" },
  ]);

  const handleLongPress = (movie: Movie) => {
    setSelectedMovie(movie);
    setEditModalVisible(true);
  };

  const renderItem = ({ item }: { item: Movie }) => {
    const handleDelete = () => {
      Alert.alert("Xác nhận", `Bạn có chắc muốn xóa phim "${item.title}"?`, [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => deleteMovie(item.id),
        },
      ]);
    };

    return (
      <TouchableOpacity
        onPress={() => toggleWatched(item.id, item.watched)}
        onLongPress={() => handleLongPress(item)}
        style={[styles.item, item.watched ? styles.watchedItem : null]}
      >
        <View style={styles.itemContent}>
          <View style={styles.itemText}>
            <Text
              style={[styles.title, item.watched ? styles.watchedText : null]}
            >
              {item.title} ({item.year || "-"})
            </Text>
            <Text style={styles.subtitle}>
              {item.watched ? "✅ Đã xem" : "❌ Chưa xem"}{" "}
              {item.rating ? `| ⭐ ${item.rating}` : ""}
            </Text>
          </View>
          <View style={styles.deleteButton}>
            <Button title="Xóa" color="#e53935" onPress={handleDelete} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading movies...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Button title="Thêm phim +" onPress={() => setAddModalVisible(true)} />

      {/* Search Input */}
      <TextInput
        placeholder="Tìm kiếm theo title..."
        value={searchText}
        onChangeText={setSearchText}
        style={styles.searchInput}
      />

      {/* Filter Dropdown */}
      <View style={{ marginBottom: 10, zIndex: 100 }}>
        <Text style={styles.filterLabel}>Filter:</Text>
        <DropDownPicker
          open={openFilter}
          value={filterValue}
          items={filterItems}
          setOpen={setOpenFilter}
          setValue={(callback) => {
            const val = callback(filterValue);
            setFilterValue(val);
            setWatchedFilter(val);
          }}
          setItems={setFilterItems}
          containerStyle={{ height: 40 }}
          style={{ backgroundColor: "#fff", borderColor: "#ccc" }}
          dropDownContainerStyle={{
            backgroundColor: "#fff",
            borderColor: "#ccc",
          }}
        />
      </View>

      {movies.length === 0 ? (
        <View style={styles.center}>
          <Text>Chưa có phim nào trong danh sách.</Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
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
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 15,
    backgroundColor: "#fafafa",
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  searchInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
    backgroundColor: "#fff",
  },
  filterLabel: { fontWeight: "bold", marginBottom: 5 },
  item: {
    padding: 15,
    marginVertical: 5,
    borderRadius: 8,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 2,
  },
  itemContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemText: {},
  title: { fontSize: 16, fontWeight: "bold" },
  subtitle: { fontSize: 14, color: "#555", marginTop: 2 },
  watchedItem: { backgroundColor: "#f0f0f0" },
  watchedText: { textDecorationLine: "line-through", color: "#888" },
  deleteButton: { marginLeft: 10 },
});
