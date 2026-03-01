import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert,
  StyleSheet,
  Dimensions,
  Linking
} from "react-native";
import React, { useState, useContext } from "react";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebaseConfig";
import { userDetailsContext } from "../context/userDetailsContext";

const { width, height } = Dimensions.get('window');

// Add Error Boundary
const withErrorBoundary = (Component) => (props) => {
  try {
    return <Component {...props} />;
  } catch (error) {
    console.error("Component Error:", error);
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <Text style={{ fontSize: 16, color: 'red', textAlign: 'center' }}>
          Something went wrong. Please try again.
        </Text>
        <TouchableOpacity 
          style={{ marginTop: 15, padding: 10, backgroundColor: '#007AFF', borderRadius: 5 }}
          onPress={() => window.location.reload()}
        >
          <Text style={{ color: 'white' }}>Reload App</Text>
        </TouchableOpacity>
      </View>
    );
  }
};

const SignUp = () => {
  const router = useRouter();
  const { setUserDetails } = useContext(userDetailsContext);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Input validation
  const validateInputs = () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Please fill all fields");
      return false;
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }
    
    if (fullName.trim().length < 2) {
      setError("Please enter your full name");
      return false;
    }
    
    if (password.length < 6) {
      setError("Password should be at least 6 characters");
      return false;
    }
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    
    if (!acceptedTerms) {
      setError("Please accept the Terms and Conditions");
      return false;
    }
    
    // Clear error if validation passes
    setError("");
    return true;
  };

  const CreateNewAccount = async () => {
    // Clear previous errors
    setError("");

    // Validate inputs
    if (!validateInputs()) {
      return;
    }

    setLoading(true);

    try {
      // Create user with email and password
      const resp = await createUserWithEmailAndPassword(auth, email, password);
      const user = resp.user;

      // Save user data to Firestore and context
      await saveUser(user);
      
      // Show success message and redirect
      Alert.alert(
  "Success!", 
  "Your account has been created successfully. Please sign in.",
  [{ text: "OK", onPress: () => router.replace("/auth/signIn") }] // ← CORRECT: Goes to sign in
);

    } catch (e) {
      console.log("SignUp Error:", e.message);
      let errorMessage = "Sign up failed. Please try again.";
      
      // Handle specific Firebase auth errors
      if (e.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered. Please use a different email or sign in.";
      } else if (e.code === "auth/invalid-email") {
        errorMessage = "Invalid email address format.";
      } else if (e.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please use a stronger password.";
      } else if (e.code === "auth/network-request-failed") {
        errorMessage = "Network error. Please check your internet connection.";
      } else if (e.code === "auth/too-many-requests") {
        errorMessage = "Too many attempts. Please try again later.";
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const saveUser = async (user) => {
    const userData = {
      name: fullName.trim(),
      email: email.toLowerCase(),
      member: false,
      uid: user.uid,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      acceptedTerms: true,
      termsAcceptedAt: new Date().toISOString(),
      // Additional user profile fields
      profileCompleted: false,
      accountStatus: 'active',
      preferences: {
        notifications: true,
        emailUpdates: true
      }
    };

    // Save to Firestore using email as document ID (maintaining your original logic)
    await setDoc(doc(db, "user", email), userData);
    
    // Update context with user details
    setUserDetails({
      name: fullName.trim(),
      email: email.toLowerCase(),
      phone: '',
      uid: user.uid
    });
  };

  const navigateToSignIn = () => {
    router.replace("/auth/signIn");
  };

  const handleOpenTerms = () => {
    // Replace with your actual terms URL
    Linking.openURL('https://yourwebsite.com/terms-of-service');
  };

  const handleOpenPrivacy = () => {
    // Replace with your actual privacy policy URL
    Linking.openURL('https://yourwebsite.com/privacy-policy');
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subtitle}>Join our community today</Text>

          {/* Full Name Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              placeholder="Enter your full name"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                setError(""); // Clear error when user types
              }}
              style={styles.input}
              autoCapitalize="words"
              editable={!loading}
              returnKeyType="next"
            />
          </View>

          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholder="Enter your email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError("");
              }}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!loading}
              returnKeyType="next"
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Create a password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError("");
                }}
                secureTextEntry={!showPassword}
                style={[styles.input, styles.passwordInput]}
                editable={!loading}
                returnKeyType="next"
              />
              <TouchableOpacity 
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                <Text style={styles.eyeIconText}>
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.passwordHint}>Must be at least 6 characters</Text>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setError("");
                }}
                secureTextEntry={!showConfirmPassword}
                style={[styles.input, styles.passwordInput]}
                editable={!loading}
                returnKeyType="done"
                onSubmitEditing={CreateNewAccount}
              />
              <TouchableOpacity 
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                <Text style={styles.eyeIconText}>
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Terms and Conditions Checkbox */}
          <View style={styles.termsContainer}>
            <TouchableOpacity 
              style={[
                styles.checkbox,
                acceptedTerms && styles.checkboxChecked
              ]}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
              disabled={loading}
            >
              {acceptedTerms && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
            <View style={styles.termsTextContainer}>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text 
                  style={styles.termsLink}
                  onPress={handleOpenTerms}
                >
                  Terms of Service
                </Text>{" "}
                and{" "}
                <Text 
                  style={styles.termsLink}
                  onPress={handleOpenPrivacy}
                >
                  Privacy Policy
                </Text>
              </Text>
            </View>
          </View>

          {/* Error Message */}
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {/* Sign Up Button */}
          <TouchableOpacity
            onPress={CreateNewAccount}
            style={[
              styles.button,
              loading && styles.buttonDisabled,
              !acceptedTerms && styles.buttonDisabled
            ]}
            disabled={loading || !acceptedTerms}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Sign In Redirect */}
          <View style={styles.signInRedirect}>
            <Text style={styles.signInText}>
              Already have an account?{" "}
            </Text>
            <TouchableOpacity onPress={navigateToSignIn} disabled={loading}>
              <Text style={styles.signInLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  formContainer: {
    padding: 25,
    marginHorizontal: 20,
    backgroundColor: 'white',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1a1a1a',
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 30,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  input: {
    borderWidth: 1,
    borderColor: '#242222ff',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#fafafa',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    ...Platform.select({
      ios: {
        shadowColor: '#3d3b3bff',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    top: 15,
    padding: 5,
    zIndex: 1,
  },
  eyeIconText: {
    fontSize: 18,
  },
  passwordHint: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  checkboxChecked: {
    backgroundColor: '#0075ff',
    borderColor: '#0075ff',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  termsTextContainer: {
    flex: 1,
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  termsLink: {
    color: '#0075ff',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  errorContainer: {
    backgroundColor: '#ffeaea',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#ff4444',
  },
  errorText: {
    color: '#d63031',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  button: {
    backgroundColor: '#0075ff',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#0075ff',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  signInRedirect: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  signInText: {
    fontSize: 16,
    color: '#666',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  signInLink: {
    fontSize: 16,
    color: '#0075ff',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});

export default withErrorBoundary(SignUp);