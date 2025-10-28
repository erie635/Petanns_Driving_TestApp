// app/components/Home/Pays.jsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  ScrollView,
  Vibration,
  Platform
} from 'react-native';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { useRouter } from 'expo-router';
import { getFirestore, collection, query, where, getDocs, addDoc } from 'firebase/firestore';

// FIREBASE CONFIG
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

const PAYMENT_URL = "https://daraja.cogsandcores.com/initiate";

// PAYMENT COMPONENT - Fixed version
const Pays = () => {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [account, setAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPayExam, setShowPayExam] = useState(false);

  // Initialize with current user email and check payment status
  useEffect(() => {
    const initializeUser = () => {
      const user = auth.currentUser;
      if (user && user.email) {
        setEmail(user.email);
        console.log('👤 Current user email:', user.email);
      }
    };

    initializeUser();
    checkUserPaymentStatus();
  }, []);

  // Check if user has already paid
  const checkUserPaymentStatus = async () => {
    try {
      const user = auth.currentUser;
      if (user && user.email) {
        console.log('🔍 Checking payment status for:', user.email);
        
        const paymentsRef = collection(db, 'payments');
        const q = query(paymentsRef, where('email', '==', user.email));
        
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          console.log('✅ Payment verified for user:', user.email);
          // User has paid - navigate to questions immediately
          setShowPayExam(true);
          setTimeout(() => {
            router.push('/Question');
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    }
  };

  // Handle payment - FIXED VERSION
  const handlePayment = () => {
    if (!email || !phoneNumber || !amount || !account) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (amount !== '2') {
      Alert.alert('Error', 'Please enter exactly 2 Ksh');
      return;
    }

    const user = auth.currentUser;
    if (!user || user.email !== email) {
      Alert.alert('Error', 'Email mismatch or user not logged in');
      return;
    }

    checkIfAccountOrEmailUsed(email, account, phoneNumber, amount);
  };

  // Check if account or email used - FIXED VERSION
  const checkIfAccountOrEmailUsed = async (email, account, phoneNumber, amount) => {
    try {
      setLoading(true);
      
      // Check both email and account separately for better validation
      const paymentsRef = collection(db, 'payments');
      const emailQuery = query(paymentsRef, where('email', '==', email));
      const accountQuery = query(paymentsRef, where('account', '==', account));
      
      const [emailSnapshot, accountSnapshot] = await Promise.all([
        getDocs(emailQuery),
        getDocs(accountQuery)
      ]);
      
      if (!emailSnapshot.empty) {
        Alert.alert(
          'Already Used', 
          'This Account has already has paid. Please use a different Account.'
        );
        setLoading(false);
        return;
      }
      
      if (!accountSnapshot.empty) {
        Alert.alert(
          'Already Used', 
          'This account number has already been used. Please use a different account.'
        );
        setLoading(false);
        return;
      }

      await initiatePayment(email, phoneNumber, amount, account);
    } catch (error) {
      console.error('Error checking email or account:', error);
      Alert.alert('Error', 'Error checking email or account');
      setLoading(false);
    }
  };

  // Initiate payment - FIXED VERSION with better timeout handling
  const initiatePayment = async (email, phoneNumber, amount, account) => {
    setLoading(true);
    try {
      const paymentRequest = {
        serviceId: "1000",
        account: account,
        amount: amount,
        phoneNumber: phoneNumber,
        email: email
      };

      console.log('🚀 Initiating payment:', paymentRequest);

      // Shorter timeout to avoid long processing
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout

      const response = await fetch(PAYMENT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentRequest),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseBody = await response.text();
      console.log('📦 Raw payment response:', responseBody);
      
      await handleResponse(responseBody, email, account, amount);
      
    } catch (error) {
      console.error('❌ Payment request failed:', error);
      
      if (error.name === 'AbortError') {
        // Timeout occurred - check if payment might have gone through
        await handlePaymentTimeout(email, account, amount);
      } else if (error.message.includes('Network request failed')) {
        Alert.alert('Network Error', 'Payment request failed - check your connection');
      } else {
        Alert.alert('Error', 'Payment request failed');
      }
      setLoading(false);
    }
  };

  // Handle timeout - Check if payment was actually processed
  const handlePaymentTimeout = async (email, account, amount) => {
    try {
      console.log('⏰ Payment timeout - checking if payment was processed...');
      
      // Wait a moment then check if payment was recorded
      setTimeout(async () => {
        const paymentsRef = collection(db, 'payments');
        const q = query(
          paymentsRef, 
          where('email', '==', email),
          where('account', '==', account)
        );
        
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          // Payment was actually successful despite timeout
          console.log('✅ Payment verified after timeout');
          Alert.alert(
            'Payment Processing', 
            'Your payment is being processed. You can proceed to exams.'
          );
          await handleSuccessfulPayment(email, account, amount);
        } else {
          // Genuine timeout - ask user to check and retry if needed
          Alert.alert(
            'Payment Timeout', 
            'The payment request timed out. Please check your MPESA messages to confirm if payment was deducted. If payment was made, you will be able to proceed to exams shortly.'
          );
        }
      }, 5000); // Wait 5 seconds before checking
      
    } catch (error) {
      console.error('Error handling timeout:', error);
      Alert.alert(
        'Payment Timeout', 
        'The payment request timed out. Please check your MPESA messages.'
      );
    }
  };

  // Handle response - FIXED VERSION
  const handleResponse = async (responseBody, email, account, amount) => {
    let paymentResponse;
    try {
      paymentResponse = JSON.parse(responseBody);
    } catch (parseError) {
      console.error('JSON parsing failed:', parseError);
      Alert.alert('Error', 'Error parsing payment response');
      setLoading(false);
      return;
    }

    console.log('🔄 Handling payment response:', paymentResponse);

    if (paymentResponse.status === 0) {
      // ✅ SUCCESS
      Alert.alert('Success', paymentResponse.message || 'Payment initiated successfully');
      await savePaymentToFirestore(paymentResponse, email, account, amount);
      await handleSuccessfulPayment(email, account, amount);

    } else if (paymentResponse.status === 408) {
      // ⚠️ TIMEOUT - but payment might have gone through
      await handlePaymentTimeout(email, account, amount);
    } else {
      // ❌ FAILURE
      Alert.alert(
        'Payment Failed', 
        `Payment failed: ${paymentResponse.message || 'Unknown error'}`
      );
      setLoading(false);
    }
  };

  // Handle successful payment
  const handleSuccessfulPayment = async (email, account, amount) => {
    try {
      // Save payment to Firestore
      await savePaymentToFirestore({
        status: 0,
        message: 'Payment successful',
        transactionId: `payment_${Date.now()}`,
        transactionAmount: amount
      }, email, account, amount);

      // Show success message and navigate
      setShowPayExam(true);
      setLoading(false);
      
      // Navigate to questions after 2 seconds delay
      setTimeout(() => {
        router.push('/Question');
      }, 2000);

    } catch (error) {
      console.error('Error handling successful payment:', error);
      setLoading(false);
    }
  };

  // Save payment to Firestore - FIXED VERSION
  const savePaymentToFirestore = async (paymentResponse, email, account, amount) => {
    try {
      const user = auth.currentUser;
      const paymentData = {
        email: email || user.email,
        account: account,
        amount: amount,
        transactionId: paymentResponse.transactionId || `payment_${Date.now()}`,
        transactionAmount: paymentResponse.transactionAmount || amount,
        status: paymentResponse.status || 0,
        message: paymentResponse.message || 'Payment processed',
        timestamp: new Date().toISOString(),
        userId: user.uid
      };

      await addDoc(collection(db, 'payments'), paymentData);
      console.log('💾 Payment saved successfully:', paymentData);
      
    } catch (error) {
      console.error('Error saving payment:', error);
      throw error;
    }
  };

  // Handle image press with vibration
  const handleImagePress = () => {
    // Vibrate when clicked - works on both iOS and Android
    if (Platform.OS !== 'web') {
      Vibration.vibrate(50);
    }
    handlePayment();
  };

  // Handle pay exam press
  const handlePayExamPress = () => {
    router.push('/Question');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Input Fields */}
        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor="#2c3e50"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Phone Number (2547...)"
          placeholderTextColor="#2c3e50"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          editable={!loading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Amount (2 Ksh)"
          placeholderTextColor="#2c3e50"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          editable={!loading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Account Number"
          placeholderTextColor="#2c3e50"
          value={account}
          onChangeText={setAccount}
          editable={!loading}
        />

        {/* Payment Methods */}
        <View style={styles.paymentMethods}>
          <Image
            style={styles.paymentImage}
            source={require('../../assets/images/mastercard.png')}
          />
          
          <TouchableOpacity onPress={handleImagePress} disabled={loading}>
            <Image
              style={[styles.paymentImage, loading && styles.disabledImage]}
              source={require('../../assets/images/mpesa001.png')}
            />
          </TouchableOpacity>
          
          <Image
            style={styles.paymentImage}
            source={require('../../assets/images/paypal2.png')}
          />
        </View>

        {/* Pay Button */}
        <TouchableOpacity 
          style={[styles.payButton, loading && styles.disabledButton]}
          onPress={handlePayment}
          disabled={loading}
        >
          <Text style={styles.payButtonText}>
            {loading ? 'Processing...' : 'Pay 2 Ksh'}
          </Text>
        </TouchableOpacity>

        {/* Pay Exam Button */}
        {showPayExam && (
          <TouchableOpacity 
            style={styles.payExamButton}
            onPress={handlePayExamPress}
          >
            <Text style={styles.payExamButtonText}>
              Payment successful! Click to proceed to exams.
            </Text>
          </TouchableOpacity>
        )}

        {/* Instruction Text */}
        <View style={styles.instructionContainer}>
          <Text style={styles.instructionText}>
            Please pay 2 Ksh to access exams. If paid, wait for 2 seconds.
          </Text>
          <Text style={styles.noteText}>
            Note: If payment times out, check your MPESA messages. The system will automatically detect successful payments.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 16,
    paddingTop: 40,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
    color: '#1e3a8a',
    backgroundColor: 'white',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  paymentMethods: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 32,
    marginHorizontal: 16,
  },
  paymentImage: {
    width: 100,
    height: 112,
    resizeMode: 'contain',
  },
  disabledImage: {
    opacity: 0.5,
  },
  payButton: {
    width: 300,
    height: 50,
    backgroundColor: '#22c55e',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 32,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  payExamButton: {
    width: 300,
    height: 50,
    backgroundColor: '#22c55e',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 80,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  payExamButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  instructionContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 40,
  },
  instructionText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'white',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 16,
    borderRadius: 8,
    width: 300,
    marginBottom: 8,
  },
  noteText: {
    fontSize: 12,
    textAlign: 'center',
    color: 'white',
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
    padding: 8,
    borderRadius: 8,
    width: 300,
  },
});

export default Pays;