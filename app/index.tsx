import { useRouter } from "expo-router";
import {
  Text,
  Image,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await AsyncStorage.getItem("session");
        if (session === "true") {
          // User is already logged in, navigate to home
          router.replace("/home");
        }
      } catch (error) {
        console.error("Error loading session:", error);
      }
    };

    loadSession();
  }, []);
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: "#FFFFFF",
      }}
    >
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>Petanns</Text>
      </View>

      <View
        style={{
          padding: 25,
          backgroundColor: "#0075ff",
          minHeight: "100%",
          borderTopLeftRadius: 35,
          borderTopRightRadius: 35,
          marginTop: 20,
        }}
      >
        <Text
          style={{
            fontSize: 30,
            fontWeight: "bold",
            textAlign: "center",
            color: "#FFFFFF",
            fontFamily: "System",
          }}
        >
          Driving Test App
        </Text>

        <Text
          style={{
            fontSize: 15,
            color: "#FFFFFF",
            marginTop: 20,
            textAlign: "center",
            fontFamily: "System",
            marginBottom: 30,
          }}
        >
          All those Senior Drivers you see outside there started from here
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => router.push("./auth/signUp")}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, { marginTop: 15 }]}
          >
            <Text
              style={styles.secondaryButtonText}
              onPress={() => router.push("./auth/signIn")}
            >
              Already have an Account?
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  logoContainer: {
    width: "96%",
    height: 300,
    marginTop: 70,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    fontSize: 72,
    fontWeight: "900",
    color: "#FFA500", // Green color
    fontFamily: "System",
    textShadowColor: "rgba(10, 3, 3, 0.9)",
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  buttonContainer: {
    alignItems: "center",
    width: "100%",
  },

  button: {
    padding: 15,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },

  primaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#3d7abeff",
  },

  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  primaryButtonText: {
    textAlign: "center",
    fontSize: 16,
    color: "#3d7abeff",
    fontWeight: "bold",
    fontFamily: "System",
  },

  secondaryButtonText: {
    textAlign: "center",
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "bold",
    fontFamily: "System",
  },
});
