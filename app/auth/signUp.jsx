import {View, Text, Image, StyleSheet, TextInput, ScrollView, TouchableOpacity, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard} from "react-native";
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "../config/firebaseConfig";
import {userDetailsContext} from "../context/userDetailsContext";

export default function SignUp() { 
    const router = useRouter();
    const { setUserDetails } = useContext(userDetailsContext);
    
    const fullNameInputRef = useRef(null);
    const emailInputRef = useRef(null);
    const passwordInputRef = useRef(null);
    
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [keyboardVisible, setKeyboardVisible] = useState(false);

    // Keyboard visibility listeners - modified for better web compatibility
    useEffect(() => {
        // Don't add keyboard listeners on web as they cause issues with desktop input
        if (Platform.OS === 'web') {
            setKeyboardVisible(false);
            return;
        }
        
        const keyboardDidShowListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            () => {
                setKeyboardVisible(true);
            }
        );
        const keyboardDidHideListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setKeyboardVisible(false);
            }
        );

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, []);

    // Redirect to signIn after success
    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => {
                router.push("/auth/signIn");
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    // Handle form submission on Enter key press (especially useful for desktop)
    const handleSubmitOnEnter = (e, field) => {
        // Check if the platform is web and Enter key was pressed
        if (Platform.OS === 'web' && e.key === 'Enter') {
            e.preventDefault();
            if (field === 'fullName') {
                // Focus on email field when Enter is pressed in full name
                emailInputRef.current?.focus();
            } else if (field === 'email') {
                // Focus on password field when Enter is pressed in email
                passwordInputRef.current?.focus();
            } else if (field === 'password') {
                // Submit form when Enter is pressed in password
                CreateNewAccount();
            }
        }
    }

    const CreateNewAccount = () => {
        // Basic validation
        if (!fullName || !email || !password) {
            setError('Please fill in all fields');
            return;
        }
        
        setLoading(true);
        setError('');
        setSuccess(false);
        
        createUserWithEmailAndPassword(auth, email, password)
             .then(async(resp) => {
                const user = resp.user;
                console.log(user);
                await SaveUser(user);
                setSuccess(true);
                setLoading(false);
             })
             .catch(e => {
                console.log(e.message);
                // Check if user already exists
                if (e.code === 'auth/email-already-in-use') {
                    setError('Account already exists. Please login instead.');
                } else {
                    setError(e.message);
                }
                setLoading(false);
             })
    }

    const SaveUser = async(user) => {
        const data = {
            name: fullName,
            email: email,
            member: false,
            uid: user?.uid
        }
        await setDoc(doc(db, "user", email), data)
        setUserDetails(data);
    }
    
    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <TouchableWithoutFeedback onPress={Platform.OS !== 'web' ? Keyboard.dismiss : undefined}>
                <ScrollView 
                    contentContainerStyle={[
                        styles.scrollContainer,
                        Platform.OS === 'web' && styles.webScrollContainer
                    ]}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Hide image when keyboard is visible to save space, but always show on web */}
                    {(Platform.OS === 'web' || !keyboardVisible) && (
                        <Image 
                            source={require("../../assets/images/ijaga.jpg")}
                            style={styles.image}
                        />
                    )}

                    <Text style={styles.title}>Create new Account</Text>

                    <TextInput 
                        placeholder="Full name" 
                        onChangeText={(value) => setFullName(value)} 
                        style={styles.textInput}
                        returnKeyType="next"
                        ref={fullNameInputRef}
                        onSubmitEditing={() => emailInputRef.current?.focus()}
                        onKeyPress={(e) => handleSubmitOnEnter(e, 'fullName')}
                    />
                    <TextInput 
                        placeholder="Email" 
                        onChangeText={(value) => setEmail(value)} 
                        style={styles.textInput}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        returnKeyType="next"
                        ref={emailInputRef}
                        onSubmitEditing={() => passwordInputRef.current?.focus()}
                        onKeyPress={(e) => handleSubmitOnEnter(e, 'email')}
                    />
                    <TextInput 
                        placeholder="Password" 
                        onChangeText={(value) => setPassword(value)} 
                        secureTextEntry={true} 
                        style={styles.textInput}
                        returnKeyType="done"
                        ref={passwordInputRef}
                        onSubmitEditing={CreateNewAccount}
                        onKeyPress={(e) => handleSubmitOnEnter(e, 'password')}
                    />

                    {/* Loading Indicator */}
                    {loading && (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#0075ff" />
                            <Text style={styles.loadingText}>Creating account...</Text>
                        </View>
                    )}

                    {/* Success Message */}
                    {success && (
                        <View style={styles.successContainer}>
                            <Text style={styles.successText}>Account created! Redirecting...</Text>
                        </View>
                    )}

                    {/* Error Message */}
                    {error && (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <TouchableOpacity 
                        onPress={CreateNewAccount}
                        disabled={loading}
                        style={[styles.button, loading && styles.buttonDisabled]}
                        // Add web-specific accessibility
                        accessible={true}
                        accessibilityRole="button"
                        accessibilityLabel="Create new account"
                    >
                        <Text style={styles.buttonText}>
                            {loading ? "Creating..." : "Create Account"}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.signInContainer}>
                        <Text style={styles.signInText}>
                            Already have an Account?
                        </Text>
                        <Pressable 
                            onPress={() => router.push("/auth/signIn")}
                            // Web accessibility
                            accessibilityRole="link"
                        > 
                            <Text style={styles.signInLink}>Sign In Here</Text>
                        </Pressable>
                    </View>

                    {/* Add extra space at bottom when keyboard is visible, but not on web */}
                    {keyboardVisible && Platform.OS !== 'web' && <View style={{ height: 50 }} />}
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    scrollContainer: {
        padding: 30,
        flexGrow: 1,
        justifyContent: 'center',
    },
    // Additional style for web to ensure proper form layout
    webScrollContainer: {
        maxWidth: 500,
        alignSelf: 'center',
        width: '100%'
    },
    image: {
        width: "96%", 
        height: 300,
        marginTop: 20,
        alignSelf: "center",
        resizeMode: "contain"
    },
    title: {
        alignSelf: "center",
        fontSize: 30,
        marginTop: 10,
        marginBottom: 20,
        fontWeight: "bold"
    },
    textInput: {
        borderWidth: 1,
        width: "100%",
        padding: 12,
        height: 50,
        marginTop: 15,
        fontSize: 16,
        borderRadius: 8,
        borderColor: '#ddd'
    },
    button: {
        padding: 15,
        backgroundColor: "#0075ff",
        width: "100%",
        marginTop: 25,
        borderRadius: 10,
        // Web-specific style to ensure proper button behavior
        cursor: Platform.OS === 'web' ? 'pointer' : 'default'
    },
    buttonDisabled: {
        backgroundColor: "#ccc",
        cursor: Platform.OS === 'web' ? 'not-allowed' : 'default'
    },
    buttonText: {
        fontFamily: "outfit",
        fontSize: 20,
        color: "#fff",
        textAlign: "center"
    },
    loadingContainer: {
        alignItems: 'center', 
        marginTop: 20
    },
    loadingText: {
        marginTop: 10, 
        color: '#0075ff'
    },
    successContainer: {
        alignItems: 'center', 
        marginTop: 20, 
        padding: 10, 
        backgroundColor: '#d4edda', 
        borderRadius: 5
    },
    successText: {
        color: '#155724', 
        fontWeight: 'bold'
    },
    errorContainer: {
        alignItems: 'center', 
        marginTop: 20, 
        padding: 10, 
        backgroundColor: '#f8d7da', 
        borderRadius: 5
    },
    errorText: {
        color: '#721c24', 
        fontWeight: 'bold'
    },
    signInContainer: {
        display: "flex",
        flexDirection: "row",
        gap: 5,
        marginTop: 20,
        alignItems: "center",
        justifyContent: "center"
    },
    signInText: {
        fontFamily: "outfit"
    },
    signInLink: {
        color: "#0075ff",
        fontFamily: "outfit-bold",
        // Web-specific style for link
        cursor: Platform.OS === 'web' ? 'pointer' : 'default'
    }
});