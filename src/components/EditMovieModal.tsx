import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Modal,
  StyleSheet,
  Alert,
} from "react-native";
import { runQuery } from "../db";
import { Movie } from "../hooks/useMovies";

interface Props {
  visible: boolean;
  onClose: () => void;
  movie: Movie | null;
  onUpdated?: () => void;
}

export default function EditMovieModal({
  visible,
  onClose,
  movie,
  onUpdated,
}: Props) {
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [rating, setRating] = useState("");

  useEffect(() => {
    if (movie) {
      setTitle(movie.title);
      setYear(movie.year?.toString() || "");
      setRating(movie.rating?.toString() || "");
    }
  }, [movie]);

  const handleUpdate = async () => {
    if (!title.trim()) {
      Alert.alert("Lỗi", "Title không được để trống");
      return;
    }

    const yearNum = year ? parseInt(year, 10) : null;
    const ratingNum = rating ? parseInt(rating, 10) : null;

    const currentYear = new Date().getFullYear();
    if (yearNum && (yearNum < 1900 || yearNum > currentYear)) {
      Alert.alert("Lỗi", `Year phải từ 1900 đến ${currentYear}`);
      return;
    }

    if (ratingNum && (ratingNum < 1 || ratingNum > 5)) {
      Alert.alert("Lỗi", "Rating phải từ 1 đến 5");
      return;
    }

    try {
      await runQuery(
        `UPDATE movies SET title = ?, year = ?, rating = ? WHERE id = ?`,
        [title, yearNum, ratingNum, movie?.id]
      );
      onUpdated?.();
      onClose();
    } catch (err) {
      console.error("Update movie error:", err);
      Alert.alert("Lỗi", "Không thể cập nhật phim");
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.header}>Sửa phim</Text>

          <TextInput
            placeholder="Title*"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
          <TextInput
            placeholder="Year"
            value={year}
            onChangeText={setYear}
            keyboardType="numeric"
            style={styles.input}
          />
          <TextInput
            placeholder="Rating (1-5)"
            value={rating}
            onChangeText={setRating}
            keyboardType="numeric"
            style={styles.input}
          />

          <View style={styles.buttons}>
            <Button title="Hủy" onPress={onClose} />
            <Button title="Cập nhật" onPress={handleUpdate} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#00000066",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "85%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 8,
  },
  header: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  buttons: { flexDirection: "row", justifyContent: "space-between" },
});
