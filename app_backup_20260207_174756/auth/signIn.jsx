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
  Modal,
} from "react-native";
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "expo-router";
import { auth, db } from "../config/firebaseConfig";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { userDetailsContext } from "../context/userDetailsContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from 'expo-linear-gradient';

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
  
  // ✅ ADDED: Admin PIN state
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [pinAttempts, setPinAttempts] = useState(0);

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

  // ✅ ENHANCED: Admin navigation with PIN security
  const handleAdminNavigation = () => {
    setShowAdminPinModal(true);
    setAdminPin("");
    setPinAttempts(0);
  };

  // ✅ ADDED: Verify admin PIN
  const verifyAdminPin = () => {
    const correctPin = "1234"; // You can change this PIN
    
    if (adminPin === correctPin) {
      setShowAdminPinModal(false);
      setAdminPin("");
      setPinAttempts(0);
      router.push("/AdminPortal");
    } else {
      const newAttempts = pinAttempts + 1;
      setPinAttempts(newAttempts);
      
      if (newAttempts >= 3) {
        Alert.alert("Security Alert", "Too many failed attempts. Access denied.");
        setShowAdminPinModal(false);
        setAdminPin("");
        setPinAttempts(0);
      } else {
        Alert.alert("Invalid PIN", `Incorrect PIN. ${3 - newAttempts} attempts remaining.`);
        setAdminPin("");
      }
    }
  };

  // ✅ ADDED: Close PIN modal without access
  const handleClosePinModal = () => {
    setShowAdminPinModal(false);
    setAdminPin("");
    setPinAttempts(0);
    Alert.alert("Access Cancelled", "Admin access requires valid PIN.");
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
    <LinearGradient
      colors={['#fff', '#3895d3', '#000000']}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientContainer}
    >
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
                placeholderTextColor="#888888"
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
                  placeholderTextColor="#888888"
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

            {/* ✅ ENHANCED: Admin Navigation with PIN Security */}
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

            {/* ✅ ADDED: Admin PIN Modal */}
            <Modal
              visible={showAdminPinModal}
              transparent={true}
              animationType="slide"
              onRequestClose={handleClosePinModal}
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Admin Access</Text>
                  <Text style={styles.modalSubtitle}>
                    Enter Admin PIN to continue
                  </Text>
                  
                  <TextInput
                    placeholder="Enter PIN"
                    value={adminPin}
                    onChangeText={setAdminPin}
                    style={styles.pinInput}
                    placeholderTextColor="#888888"
                    keyboardType="numeric"
                    secureTextEntry={true}
                    maxLength={4}
                    autoFocus={true}
                  />
                  
                  <Text style={styles.attemptsText}>
                    Attempts: {pinAttempts}/3
                  </Text>
                  
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={handleClosePinModal}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.modalButton, styles.submitButton]}
                      onPress={verifyAdminPin}
                      disabled={adminPin.length !== 4}
                    >
                      <Text style={styles.submitButtonText}>Verify PIN</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

            {/* Add extra space at bottom when keyboard is visible, but not on web */}
            {keyboardVisible && Platform.OS !== "web" && (
              <View style={{ height: 50 }} />
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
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
    backgroundColor: "#c9a5a5ff",
    paddingHorizontal: 15,
    borderRadius: 8,
    fontSize: height * 0.025,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    fontWeight: "500",
    color: "#000000",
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
    color: "#413f3fff",
    fontWeight: "semi-bold",
    fontSize: 15,
    cursor: Platform.OS === "web" ? "pointer" : "default",
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  // NEW: Admin PIN Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#000",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
  pinInput: {
    width: "100%",
    height: 50,
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 15,
    borderRadius: 8,
    fontSize: 18,
    borderWidth: 1,
    borderColor: "#ddd",
    textAlign: "center",
    marginBottom: 10,
  },
  attemptsText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#ff4444",
  },
  submitButton: {
    backgroundColor: "#0075ff",
  },
  cancelButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  submitButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  // NEW: Logout button styles
  logoutContainer: {
    marginTop: 25,
    alignItems: "center",
    marginBottom: 20,
  },
  logoutText: {
    color: "#ff7b00",
    fontWeight: "bold",
    fontSize: 16,
    cursor: Platform.OS === "web" ? "pointer" : "default",
    textDecorationLine: "underline",
  },
});