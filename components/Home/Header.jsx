import { View, Text, TouchableOpacity, Platform } from "react-native";
import React from "react";
import { userDetailsContext } from "../../app/context/userDetailsContext";
import AntDesign from "@expo/vector-icons/AntDesign";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function Header() {
  const router = useRouter();
  const context = React.useContext(userDetailsContext);

  const logout = () => {
    AsyncStorage.removeItem("session");
    router.replace("/");
  };

  if (!context) {
    return (
      <View style={{ backgroundColor: "#f8fafc" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const { userDetails } = context;

  return (
    <View
      style={{
        // Simple header container (no gradient)
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 20,
        backgroundColor: "#ffffff",          // plain white background
        borderBottomWidth: 0,
        borderBottomColor: "#e2e8f0",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 0,
        // Platform-specific adjustments
        paddingTop: Platform.select({ web: 0, ios: 50, android: 10 }), // iOS status bar
        width: Platform.OS === "web" ? '100%' : '100%',
        alignSelf: "stretch",
        minHeight: Platform.OS === "web" ? undefined : 80,
      }}
    >
      {/* Left text container with flexShrink to prevent overflow */}
      <View style={{ flex: 1, flexShrink: 1 }}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{
            fontFamily: Platform.OS === "web" ? "'Outfit', sans-serif" : "System",
            fontSize: Platform.OS === "web" ? 32 : 20,
            textAlign: "left",
            fontWeight: "bold",
            color: "#000",
            lineHeight: Platform.OS === "web" ? 39 : 24,
          }}
        >
          Hello, {userDetails?.name || "Guest"}
        </Text>
        <Text
          style={{
            fontFamily: Platform.OS === "web" ? "'Outfit', sans-serif" : "System",
            marginTop: 6,
            fontSize: 16,
            color: "#474541ff",
            lineHeight: 26,
          }}
        >
          Let's get started
        </Text>
      </View>

      <TouchableOpacity
        onPress={logout}
        style={{
          padding: 10,
          backgroundColor: "#ffffff",
          borderRadius: 10,
          borderWidth: 1,
          borderColor: "#98afc7",
          minWidth: 44,
          marginRight: 0.3,
          minHeight: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
        accessibilityLabel="Logout button"
        accessibilityRole="button"
      >
        <AntDesign
          name="logout"
          size={Platform.OS === "web" ? 32 : 24}
          color="#740909ff"
        />
      </TouchableOpacity>
    </View>
  );
}