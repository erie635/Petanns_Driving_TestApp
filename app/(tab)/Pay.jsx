import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ToastAndroid,
  Vibration,
  StyleSheet,
  ScrollView,
  BackHandler,
} from "react-native";
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { useRouter } from "expo-router";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBM2yGqWQ3nzs2nWLzMT2Jor3zvfN95ScA",
  authDomain: "harmflow-driving-school-test.firebaseapp.com",
  projectId: "harmflow-driving-school-test",
  storageBucket: "harmflow-driving-school-test.firebasestorage.app",
  messagingSenderId: "330544758296",
  appId: "1:330544758296:web:22096789c88a54c3590d6d",
  measurementId: "G-ZNBJNZN10N"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const Pays = () => {
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState("");
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const PAYMENT_URL = "https://daraja.cogsandcores.com/initiate";

  // Handle hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        router.back();
        return true;
      }
    );

    return () => backHandler.remove();
  }, [router]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setEmail(currentUser.email || "");
        checkUserPaymentStatus(currentUser.email);
      } else {
        setUser(null);
        setEmail("");
      }
    });

    return unsubscribe;
  }, []);

  const checkUserPaymentStatus = async (userEmail) => {
    try {
      const paymentsRef = collection(db, "payments");
      const q = query(paymentsRef, where("email", "==", userEmail));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        redirectToQuestions();
      }
    } catch (error) {
      console.error("Error checking payment status:", error);
      setError("Payment check error: " + error.message);
    }
  };

  useEffect(() => {
    if (!user || !user.email) return;

    const paymentsRef = collection(db, "payments");
    const q = query(paymentsRef, where("email", "==", user.email));

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        if (!snapshot.empty && !paymentVerified && !isRedirecting) {
          setPaymentVerified(true);
          redirectToQuestions();
        }
      },
      (error) => {
        console.error("Payment listener error:", error);
        setError("Payment listener error: " + error.message);
      }
    );

    return () => unsubscribe();
  }, [user, paymentVerified, isRedirecting]);
  
  const redirectToQuestions = () => {
    if (isRedirecting) return;
    
    setIsRedirecting(true);
    showToast("Payment verified! Redirecting to questions...");
    
    setTimeout(() => {
      router.replace('/(tab)/home?showQuestions=true');
    }, 1500);
  };

  const showToast = (message) => {
    if (ToastAndroid) {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert("Info", message);
    }
  };

  const vibrate = () => {
    Vibration.vibrate(50);
  };

  const handlePayment = () => {
    if (!email || !phoneNumber || !amount || !account) {
      showToast("Please fill all fields");
      return;
    }

    if (amount !== "2") {
      showToast("Please enter exactly 2 Ksh");
      return;
    }

    if (!user || email !== user.email) {
      showToast("Email mismatch or user not logged in");
      return;
    }

    checkIfAccountOrEmailUsed(email, account, phoneNumber, amount);
  };

  const handleMockPayment = () => {
    if (!email || !phoneNumber || !amount || !account) {
      showToast("Please fill all fields");
      return;
    }

    if (amount !== "2") {
      showToast("Please enter exactly 2 Ksh");
      return;
    }

    if (!user || email !== user.email) {
      showToast("Email mismatch or user not logged in");
      return;
    }

    setIsLoading(true);
    
    setTimeout(async () => {
      try {
        const mockPaymentData = {
          email: user.email,
          account: account,
          amount: amount,
          transactionId: "MOCK_" + Date.now(),
          transactionAmount: amount,
          timestamp: new Date(),
          status: "completed",
        };

        await addDoc(collection(db, "payments"), mockPaymentData);
        showToast("Mock payment completed! Redirecting...");
        redirectToQuestions();
      } catch (error) {
        console.error("Error saving mock payment:", error);
        showToast("Mock payment failed");
        setError("Mock payment error: " + error.message);
      } finally {
        setIsLoading(false);
      }
    }, 2000);
  };

  const checkIfAccountOrEmailUsed = async (email, account, phoneNumber, amount) => {
    try {
      const paymentsRef = collection(db, "payments");
      const q = query(
        paymentsRef,
        where("email", "==", email),
        where("account", "==", account)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        showToast("This email or account number has already been used. Please use a different one.");
      } else {
        initiatePayment(email, phoneNumber, amount, account);
      }
    } catch (error) {
      console.error("Error checking email or account:", error);
      showToast("Error checking email or account");
      setError("Database error: " + error.message);
    }
  };

  const initiatePayment = async (email, phoneNumber, amount, account) => {
    setIsLoading(true);
    setError("");
    
    try {
      const paymentRequest = {
        serviceId: "1000",
        account: account,
        amount: amount,
        phoneNumber: phoneNumber,
        email: email,
      };

      const response = await fetch(PAYMENT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentRequest),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();
      
      if (responseData.status === 0) {
        showToast("Payment initiated successfully! Waiting for confirmation...");
        savePaymentToFirestore(responseData);
      } else {
        showToast(`Payment failed: ${responseData.message}`);
        setError(`Payment failed: ${responseData.message}`);
      }
    } catch (error) {
      console.error("Payment error:", error);
      
      if (error.message.includes('NetworkError') || 
          error.message.includes('Failed to fetch') ||
          error.message.includes('Network request failed') ||
          error.message.includes('fetch') ||
          error.name === 'TypeError' ||
          error.message.includes('ECONNREFUSED') ||
          error.message.includes('ENOTFOUND') ||
          error.message.includes('NETWORK')) {
        showToast("Payment service unavailable. Please try again later.");
        setError("Payment service is currently unavailable. This could be due to server maintenance or network issues. Please try again in a few minutes.");
      } else if (error.message.includes('timeout') || error.message.includes('TIMEOUT')) {
        showToast("Request timeout: Server is taking too long to respond");
        setError("Request timeout: Server is taking too long to respond. Please try again.");
      } else {
        showToast("Payment request failed");
        setError("Payment error: " + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const savePaymentToFirestore = async (paymentResponse) => {
    try {
      const paymentData = {
        email: user.email,
        account: account,
        amount: amount,
        transactionId: paymentResponse.transactionId,
        transactionAmount: paymentResponse.transactionAmount,
        timestamp: new Date(),
        status: "pending",
      };

      await addDoc(collection(db, "payments"), paymentData);
      showToast("Waiting for payment confirmation...");
    } catch (error) {
      console.error("Error saving payment:", error);
      setError("Save payment error: " + error.message);
    }
  };

  const handleBackNavigation = () => {
    router.back();
  };

  if (paymentVerified || isRedirecting) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Payment verified! Redirecting to questions...
        </Text>
      </View>
    );
  } else if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Text style={styles.suggestionText}>
          💡 Server is currently down. For testing, use the mock payment option below.
        </Text>
        
        <TouchableOpacity 
          style={styles.mockButton}
          onPress={handleMockPayment}
          disabled={isLoading}
        >
          <Text style={styles.mockButtonText}>
            {isLoading ? "Processing Mock Payment..." : "Use Mock Payment (Testing Only)"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => setError("")}
        >
          <Text style={styles.retryButtonText}>Try Real Payment Again</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBackNavigation}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBackNavigation}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.header}>Payment Required</Text>
        <Text style={styles.subHeader}>Pay 2 Ksh to access exam questions</Text>

        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor="#2c3e50"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!user}
        />

        <TextInput
          style={styles.input}
          placeholder="Phone Number (254...)"
          placeholderTextColor="#2c3e50"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Amount (2 Ksh)"
          placeholderTextColor="#2c3e50"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Account Number"
          placeholderTextColor="#2c3e50"
          value={account}
          onChangeText={setAccount}
        />

        <TouchableOpacity
          onPress={() => {
            vibrate();
            handlePayment();
          }}
          disabled={isLoading}
          style={[
            styles.paymentButton,
            isLoading && styles.paymentButtonDisabled
          ]}
        >
          <View style={styles.paymentContent}>
            <Text style={styles.paymentIcon}>💰</Text>
            <Text style={styles.paymentButtonText}>
              {isLoading ? "Processing..." : "Pay with M-Pesa"}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            vibrate();
            handleMockPayment();
          }}
          disabled={isLoading}
          style={[
            styles.mockButton,
            isLoading && styles.paymentButtonDisabled
          ]}
        >
          <Text style={styles.mockButtonText}>
            {isLoading ? "Processing..." : "Mock Payment (Testing)"}
          </Text>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            After payment, you will be automatically redirected to the questions page.
          </Text>
          <Text style={styles.mockWarning}>
            ⚠️ Mock payment is for testing only - remove in production
          </Text>
        </View>
      </ScrollView>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f0f8ff",
    padding: 16,
    alignItems: "center",
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#0075ff',
    fontWeight: 'bold',
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#002D04",
    marginBottom: 8,
    textAlign: "center",
  },
  subHeader: {
    fontSize: 16,
    color: "#666",
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    width: "100%",
    height: 50,
    borderWidth: 1,
    borderColor: "#3498db",
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
    color: "#2c3e50",
    backgroundColor: "white",
  },
  paymentButton: {
    alignItems: "center",
    padding: 20,
    backgroundColor: "#0075ff",
    borderRadius: 10,
    minWidth: 200,
    marginVertical: 16,
  },
  mockButton: {
    alignItems: "center",
    padding: 15,
    backgroundColor: "#ff9800",
    borderRadius: 10,
    minWidth: 200,
    marginVertical: 8,
  },
  paymentButtonDisabled: {
    opacity: 0.5,
  },
  paymentContent: {
    alignItems: 'center',
  },
  paymentIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  paymentButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  mockButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "white",
  },
  infoContainer: {
    alignItems: "center",
    marginTop: 20,
    paddingHorizontal: 20,
  },
  infoText: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    lineHeight: 20,
    marginBottom: 10,
  },
  mockWarning: {
    fontSize: 12,
    textAlign: "center",
    color: "#ff9800",
    fontStyle: "italic",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f8ff",
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#002D04",
    textAlign: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f8ff",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "red",
    textAlign: "center",
    marginBottom: 20,
  },
  suggestionText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: "#0075ff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default Pays;