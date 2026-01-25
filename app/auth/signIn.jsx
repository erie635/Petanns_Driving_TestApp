import {
  View,
  Text,
  Image,
  TextInput,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from "react-native";
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "expo-router";
import { auth, db } from "../config/firebaseConfig";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { userDetailsContext } from "../context/userDetailsContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");

export default function SignIn() {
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
  const { setUserDetails } = useContext(userDetailsContext);
  const passwordInputRef = useRef(null);

  const handleSave = async () => {
    await AsyncStorage.setItem("session", "true");
    Alert.alert("Karibu Sana!");
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Keyboard visibility listeners
  React.useEffect(() => {
    if (Platform.OS === "web") {
      setKeyboardVisible(false);
      return;
    }

    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => {
        setKeyboardVisible(true);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const onSignInClick = () => {
    // Basic validation
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password");
      return;
    }

    signInWithEmailAndPassword(auth, email, password)
      .then(async (resp) => {
        const user = resp.user;
        console.log(user);

        const userDoc = await getDoc(doc(db, "user", email));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          console.log("User details:", userData);

          setUserDetails({
            name:
              userData.name ||
              userData.fullName ||
              userData.email.split("@")[0],
            email: userData.email,
            phone: userData.phone || "",
          });
        } else {
          console.log("No user data found in Firestore");
          setUserDetails({
            name: email.split("@")[0],
            email: email,
            phone: "",
          });
        }

        Alert.alert("Success", "Login successful!");
        router.replace("/home");
        handleSave();
      })
      .catch((e) => {
        console.log(e);
        Alert.alert("Error", "Incorrect Email or Password");
      });
  };

  // Handle form submission on Enter key press
  const handleSubmitOnEnter = (e, field) => {
    if (Platform.OS === "web" && e.key === "Enter") {
      if (field === "email") {
        e.preventDefault();
        passwordInputRef.current?.focus();
      } else if (field === "password") {
        e.preventDefault();
        onSignInClick();
      }
    }
  };

  // ✅ FIXED: Correct admin navigation to AdminPortal
  const handleAdminNavigation = () => {
    router.push("/AdminPortal");
  };

  // Logout function to cancel all activities and navigate to app/index
  const handleLogout = async () => {
    try {
      // Sign out from Firebase
      await signOut(auth);

      // Clear user details from context
      setUserDetails(null);

      // Clear session storage
      await AsyncStorage.removeItem("session");
      await AsyncStorage.removeItem("userEmail");
      await AsyncStorage.removeItem("lastLoggedInUser");

      // Clear all local state
      setEmail("");
      setPassword("");

      Alert.alert(
        "Logged Out",
        "You have been logged out successfully. All activities have been cancelled until you log in again.",
        [
          {
            text: "OK",
            onPress: () => {
              console.log("Logout completed");
              // Navigate to app/index screen after logout
              router.replace("/");
            },
          },
        ]
      );
    } catch (error) {
      console.error("Logout error:", error);
      Alert.alert("Error", "Failed to log out properly");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <TouchableWithoutFeedback
        onPress={Platform.OS !== "web" ? Keyboard.dismiss : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            Platform.OS === "web" && styles.webScrollContainer,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hide image when keyboard is visible to save space, but always show on web */}
          {(Platform.OS === "web" || !keyboardVisible) && (
            <Image
              source={require("../../assets/images/saloon2.jpg")}
              style={styles.image}
            />
          )}

          <Text style={styles.title}>Welcome back</Text>

          {/* Email Input Container */}
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Email"
              onChangeText={(value) => setEmail(value)}
              style={styles.input}
              placeholderTextColor="#0000"
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
              onKeyPress={(e) => handleSubmitOnEnter(e, "email")}
            />
          </View>

          {/* Password Input with Visibility Toggle */}
          <View style={styles.inputContainer}>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                onChangeText={(value) => setPassword(value)}
                secureTextEntry={!showPassword}
                style={[styles.input, styles.passwordInput]}
                placeholderTextColor="#0000"
                autoCapitalize="none"
                returnKeyType="done"
                ref={passwordInputRef}
                onSubmitEditing={onSignInClick}
                onKeyPress={(e) => handleSubmitOnEnter(e, "password")}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text style={styles.eyeIconText}>
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={onSignInClick}
            style={styles.button}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Sign in to your account"
          >
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          <View style={styles.signUpContainer}>
            <Text style={styles.signUpText}>Don't have an Account?</Text>
            <Pressable
              onPress={() => router.push("/auth/signUp")}
              accessibilityRole="link"
            >
              <Text style={styles.signUpLink}>Create New Here</Text>
            </Pressable>
          </View>

          {/* ✅ FIXED: Admin Navigation to AdminPortal - ACCESSIBLE ANYTIME */}
          <View style={styles.adminContainer}>
            <Pressable
              onPress={handleAdminNavigation}
              accessibilityRole="button"
            >
              <Text style={styles.adminText}>
                Learning isn't about being the smartest person in the room—it's
                about being the most persistent. Every expert was once a
                beginner who refused to give up.
              </Text>
            </Pressable>
          </View>


          {/* Add extra space at bottom when keyboard is visible, but not on web */}
          {keyboardVisible && Platform.OS !== "web" && (
            <View style={{ height: 50 }} />
          )}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scrollContainer: {
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.1,
    flexGrow: 1,
    alignItems: "center",
  },
  webScrollContainer: {
    maxWidth: 500,
    alignSelf: "center",
    width: "100%",
  },
  image: {
    width: width * 0.7,
    aspectRatio: 16 / 9,
    maxHeight: height * 0.25,
    resizeMode: "contain",
    borderRadius: 10,
    marginBottom: height * 0.02,
    alignSelf: "center",
  },
  title: {
    fontSize: height * 0.03,
    fontWeight: "bold",
    color: "#3d3c3cff",
    marginVertical: height * 0.02,
    textAlign: "center",
  },
  inputContainer: {
    width: "90%",
    marginBottom: height * 0.015,
  },
  input: {
    width: "100%",
    height: height * 0.06,
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 15,
    borderRadius: 8,
    fontSize: height * 0.018,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    fontWeight: "500",
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: "absolute",
    right: 15,
    top: 5,
    padding: 5,
    zIndex: 1,
  },
  eyeIconText: {
    fontSize: 16,
  },
  button: {
    padding: 15,
    backgroundColor: "#0075ff",
    width: "100%",
    marginTop: 25,
    borderRadius: 10,
    cursor: Platform.OS === "web" ? "pointer" : "default",
  },
  buttonText: {
    fontWeight: "500",
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
  },
  signUpContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 5,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  signUpText: {
    fontWeight: "450",
  },
  signUpLink: {
    color: "#0075ff",
    fontWeight: "bold",
    cursor: Platform.OS === "web" ? "pointer" : "default",
  },
  adminContainer: {
    marginTop: 15,
    alignItems: "center",
  },
  adminText: {
    color: "#888888",
    fontWeight: "semi-bold",
    fontSize: 15,
    cursor: Platform.OS === "web" ? "pointer" : "default",
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  // NEW: Logout button styles
  logoutContainer: {
    marginTop: 25,
    alignItems: "center",
    marginBottom: 20,
  },
  logoutText: {
    color: "#ff7b00", // Orange color
    fontWeight: "bold",
    fontSize: 16,
    cursor: Platform.OS === "web" ? "pointer" : "default",
    textDecorationLine: "underline",
  },
});
