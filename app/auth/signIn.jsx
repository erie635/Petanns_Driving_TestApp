import {View, Text, Image, StyleSheet, TextInput, ScrollView, TouchableOpacity, Pressable, Alert, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard} from "react-native";
import React, { useState, useContext, useRef } from "react";
import { useRouter } from "expo-router";
import { auth, db } from "../config/firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { userDetailsContext } from "../context/userDetailsContext";
import AsyncStorage from "@react-native-async-storage/async-storage"

export default function SignIn (){ 
    const router = useRouter();
    const { setUserDetails } = useContext(userDetailsContext);
    const passwordInputRef = useRef(null);


   const handleSave = async () => {
    await AsyncStorage.setItem("session", "true")
    Alert.alert("session saved");
   }


    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [keyboardVisible, setKeyboardVisible] = useState(false);

    // Keyboard visibility listeners - modified for better web compatibility
    React.useEffect(() => {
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

    const onSignInClick = () => {
        // Basic validation
        if (!email || !password) {
            Alert.alert("Error", "Please enter both email and password");
            return;
        }
        
        signInWithEmailAndPassword(auth, email, password)
        .then(async(resp) => {
            const user = resp.user
            console.log(user);
            
            const userDoc = await getDoc(doc(db, "user", email));
            if (userDoc.exists()) {
                const userData = userDoc.data();
                console.log("User details:", userData);
                
                setUserDetails({
                    name: userData.name || userData.fullName || userData.email.split('@')[0],
                    email: userData.email,
                    phone: userData.phone || '',
                });
                
            } else {
                console.log("No user data found in Firestore");
                setUserDetails({
                    name: email.split('@')[0],
                    email: email,
                    phone: ''
                });
            }
            
            Alert.alert("Success", "Login successful!");
            router.replace("/home");
            handleSave();
            
        }).catch(e => {
            console.log(e);
            Alert.alert("Error", "Incorrect Email or Password");
        })
    }
    
    // Handle form submission on Enter key press (especially useful for desktop)
    const handleSubmitOnEnter = (e, field) => {
        // Check if the platform is web and Enter key was pressed
        if (Platform.OS === 'web' && e.key === 'Enter') {
            if (field === 'email') {
                // Focus on password field when Enter is pressed in email
                e.preventDefault();
                passwordInputRef.current?.focus();
            } else if (field === 'password') {
                // Submit form when Enter is pressed in password
                e.preventDefault();
                onSignInClick();
            }
        }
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
                            source={require("../../assets/images/saloon2.jpg")}
                            style={styles.image}
                        />
                    )}

                    <Text style={styles.title}>Welcome Back</Text>

                    <TextInput 
                        placeholder="Email"
                        onChangeText={(value) => setEmail(value)}
                        style={styles.textInput}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        returnKeyType="next"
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
                        onSubmitEditing={onSignInClick}
                        onKeyPress={(e) => handleSubmitOnEnter(e, 'password')}
                    />

                    <TouchableOpacity 
                        onPress={onSignInClick}
                        style={styles.button}
                        // Add web-specific accessibility
                        accessible={true}
                        accessibilityRole="button"
                        accessibilityLabel="Sign in to your account"
                    >
                        <Text style={styles.buttonText}>Sign In</Text>
                    </TouchableOpacity>

                    <View style={styles.signUpContainer}>
                        <Text style={styles.signUpText}>
                            Don't have an Account?
                        </Text>
                        <Pressable 
                            onPress={() => router.push("/auth/signUp")}
                            // Web accessibility
                            accessibilityRole="link"
                        > 
                            <Text style={styles.signUpLink}>Create New Here</Text>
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
        marginTop: 30,
        alignSelf: "center",
        resizeMode: "contain"
    },
    title: {
        alignSelf: "center",
        fontSize: 30,
        marginTop: 2,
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
    buttonText: {
        fontFamily: "outfit",
        fontSize: 20,
        color: "#fff",
        textAlign: "center"
    },
    signUpContainer: {
        display: "flex",
        flexDirection: "row",
        gap: 5,
        marginTop: 20,
        alignItems: "center",
        justifyContent: "center"
    },
    signUpText: {
        fontFamily: "outfit"
    },
    signUpLink: {
        color: "#0075ff",
        fontFamily: "outfit-bold",
        // Web-specific style for link
        cursor: Platform.OS === 'web' ? 'pointer' : 'default'
    }
});