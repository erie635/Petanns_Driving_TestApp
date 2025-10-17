import { View, Text, FlatList } from "react-native";
import React from "react";

export default function CourseList({ courselist }) {
  return (
    <View style={{ marginTop: 15 }}>
      <Text style={{
        fontFamily: "outfit-bold",
        fontWeight: 700,
        fontSize: 45,
      }}>Courses</Text>

      <FlatList
        data={courselist}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ 
            backgroundColor: '#FFFFFF',
            padding: 15,
            borderRadius: 8,
            marginVertical: 5
          }}>
            <Text>{item.title}</Text>
          </View>
        )}
      />
    </View>
  );
}