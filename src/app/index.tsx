import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { initMoviesTable } from "@/dbSetup";

export default function App() {
  useEffect(() => {
    (async () => {
      try {
        await initMoviesTable();
      } catch (err) {
        console.error("DB init error:", err);
      }
    })();
  }, []);

  return (
    <View style={{ marginTop: 50 }}>
      <Text>
        Movie Watchlist — Movies table initialized. Check console for logs.
      </Text>
    </View>
  );
}
