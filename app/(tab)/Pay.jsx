// app/components/Home/Pays.jsx
import React, { useState, useEffect, useRef } from 'react';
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

const Pays = () => {
  const router = useRouter();
  const paymentTimeoutRef = useRef(null);
  const lastRequestTimeRef = useRef(0);
  const retryCountRef = useRef(0);
  const isMounted = useRef(true);

  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [account, setAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPayExam, setShowPayExam] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('');
  const [canRetry, setCanRetry] = useState(true);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (paymentTimeoutRef.current) {
        clearTimeout(paymentTimeoutRef.current);
      }
    };
  }, []);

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
          setShowPayExam(true);
          setPaymentStatus('success');
        }
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    }
  };

  // Rate limiting check
  const canMakeRequest = () => {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTimeRef.current;
    const minTimeBetweenRequests = 30000; // 30 seconds between requests
    
    if (timeSinceLastRequest < minTimeBetweenRequests) {
      const waitTime = Math.ceil((minTimeBetweenRequests - timeSinceLastRequest) / 1000);
      Alert.alert(
        'Please Wait',
        `Too many requests. Please wait ${waitTime} seconds before trying again.`
      );
      return false;
    }
    
    lastRequestTimeRef.current = now;
    return true;
  };

  // Handle payment with rate limiting
  const handlePayment = () => {
    if (!canMakeRequest()) {
      return;
    }

    if (!email || !phoneNumber || !amount || !account) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (amount !== '2') {
      Alert.alert('Error', 'Please enter exactly 2 Ksh');
      return;
    }

    // Validate phone number format (254...)
    if (!phoneNumber.startsWith('254') || phoneNumber.length !== 12) {
      Alert.alert('Error', 'Please enter phone number in format 2547XXXXXXXX (12 digits starting with 254)');
      return;
    }

    const user = auth.currentUser;
    if (!user || user.email !== email) {
      Alert.alert('Error', 'Email mismatch or user not logged in');
      return;
    }

    // Reset retry count for new payment attempt
    retryCountRef.current = 0;
    setCanRetry(true);
    
    checkIfAccountOrEmailUsed(email, account, phoneNumber, amount);
  };

  // Check if account or email used
  const checkIfAccountOrEmailUsed = async (email, account, phoneNumber, amount) => {
    try {
      setLoading(true);
      setPaymentStatus('pending');
      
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
          'This Account has already paid. Please use a different Account.'
        );
        setLoading(false);
        setPaymentStatus('');
        return;
      }
      
      if (!accountSnapshot.empty) {
        Alert.alert(
          'Already Used', 
          'This account number has already been used. Please use a different account.'
        );
        setLoading(false);
        setPaymentStatus('');
        return;
      }

      await initiatePayment(email, phoneNumber, amount, account);
    } catch (error) {
      console.error('Error checking email or account:', error);
      Alert.alert('Error', 'Error checking email or account');
      setLoading(false);
      setPaymentStatus('');
    }
  };

  // Payment function with retry logic
  const initiatePayment = async (email, phoneNumber, amount, account) => {
    console.log('🚀 Initiating payment... Attempt:', retryCountRef.current + 1);
    
    try {
      const paymentRequest = {
        serviceId: "1000",
        account: account,
        amount: amount,
        phoneNumber: phoneNumber,
        email: email
      };

      console.log('📤 Payment request:', paymentRequest);

      // Set timeout for 25 seconds
      const timeoutPromise = new Promise((_, reject) => {
        paymentTimeoutRef.current = setTimeout(() => {
          reject(new Error('Payment timeout - taking too long to process'));
        }, 25000);
      });

      // Make payment request
      const paymentPromise = fetch(PAYMENT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentRequest),
      });

      // Race between payment and timeout
      const response = await Promise.race([paymentPromise, timeoutPromise]);
      
      // Clear timeout if we got here
      if (paymentTimeoutRef.current) {
        clearTimeout(paymentTimeoutRef.current);
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseBody = await response.text();
      console.log('📦 Payment response:', responseBody);
      
      await handlePaymentResponse(responseBody, email, account, amount);
      
    } catch (error) {
      console.error('❌ Payment failed:', error);
      
      if (paymentTimeoutRef.current) {
        clearTimeout(paymentTimeoutRef.current);
      }

      if (error.message.includes('timeout')) {
        // Handle timeout specifically
        await handlePaymentTimeout(email, account, amount);
      } else {
        Alert.alert('Payment Failed', 'Please check your details and try again');
        setLoading(false);
        setPaymentStatus('');
        setCanRetry(true);
      }
    }
  };

  // Handle payment response with 429 error handling
  const handlePaymentResponse = async (responseBody, email, account, amount) => {
    let paymentResponse;
    try {
      paymentResponse = JSON.parse(responseBody);
    } catch (parseError) {
      console.error('JSON parsing failed:', parseError);
      Alert.alert('Error', 'Error processing payment response');
      setLoading(false);
      setPaymentStatus('');
      setCanRetry(true);
      return;
    }

    console.log('🔄 Payment response status:', paymentResponse.status);

    if (paymentResponse.status === 0) {
      // ✅ SUCCESS
      await savePaymentToFirestore(paymentResponse, email, account, amount);
      Alert.alert('Success!', 'Payment initiated successfully!');
      await handleSuccessfulPayment();
    } else if (paymentResponse.status === 429) {
      // 🚨 RATE LIMIT - Too many requests
      handleRateLimitError(email, account, amount);
    } else if (paymentResponse.status === 408) {
      // ⚠️ TIMEOUT from API
      await handlePaymentTimeout(email, account, amount);
    } else {
      // ❌ OTHER FAILURES
      const errorMessage = paymentResponse.message || 'Payment failed. Please try again.';
      Alert.alert('Payment Failed', errorMessage);
      setLoading(false);
      setPaymentStatus('');
      setCanRetry(true);
    }
  };

  // Handle rate limit error with retry logic
  const handleRateLimitError = async (email, account, amount) => {
    retryCountRef.current += 1;
    
    if (retryCountRef.current >= 3) {
      // Max retries reached
      Alert.alert(
        'Too Many Attempts',
        'Maximum retry attempts reached. Please wait 5 minutes before trying again.'
      );
      setLoading(false);
      setPaymentStatus('rate_limited');
      setCanRetry(false);
      
      // Auto-enable retry after 5 minutes
      paymentTimeoutRef.current = setTimeout(() => {
        if (isMounted.current) {
          setCanRetry(true);
          retryCountRef.current = 0;
        }
      }, 300000); // 5 minutes
      return;
    }

    // Calculate wait time (increases with each retry)
    const waitTime = Math.pow(2, retryCountRef.current) * 10000; // 10s, 20s, 40s
    
    Alert.alert(
      'System Busy',
      `Too many requests. Retrying in ${waitTime / 1000} seconds... (Attempt ${retryCountRef.current + 1}/3)`,
      [{ text: 'OK' }]
    );

    setLoading(false);
    setPaymentStatus('retrying');

    // Retry after calculated wait time
    paymentTimeoutRef.current = setTimeout(() => {
      if (isMounted.current) {
        setLoading(true);
        setPaymentStatus('pending');
        initiatePayment(email, phoneNumber, amount, account);
      }
    }, waitTime);
  };

  // Handle payment timeout
  const handlePaymentTimeout = async (email, account, amount) => {
    console.log('⏰ Payment timeout occurred');
    
    if (!isMounted.current) return;

    setPaymentStatus('timeout');
    setLoading(false);
    
    Alert.alert(
      'Payment Processing', 
      'The payment is taking longer than expected. Please check your phone for MPESA prompts.',
      [
        {
          text: 'Check Status',
          onPress: () => checkPaymentStatusManually(email, account)
        },
        {
          text: 'OK',
          style: 'default'
        }
      ]
    );
  };

  // Manual status check
  const checkPaymentStatusManually = async (email, account) => {
    try {
      setLoading(true);
      const paymentsRef = collection(db, 'payments');
      const q = query(
        paymentsRef, 
        where('email', '==', email),
        where('account', '==', account)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        // Payment found!
        console.log('✅ Payment verified manually');
        Alert.alert('Success!', 'Payment verified! You can now proceed to exams.');
        await handleSuccessfulPayment();
      } else {
        // Still no payment
        console.log('❌ Payment not found yet');
        Alert.alert(
          'Not Yet Processed',
          'Payment not yet verified. Please check your MPESA messages and try again in a moment.'
        );
        setLoading(false);
      }
    } catch (error) {
      console.error('Error checking payment:', error);
      Alert.alert('Error', 'Failed to check payment status');
      setLoading(false);
    }
  };

  // Handle successful payment
  const handleSuccessfulPayment = async () => {
    if (!isMounted.current) return;
    
    setShowPayExam(true);
    setLoading(false);
    setPaymentStatus('success');
    setCanRetry(false);
    
    // Auto-navigate after 2 seconds
    paymentTimeoutRef.current = setTimeout(() => {
      if (isMounted.current) {
        router.push('/Question');
      }
    }, 2000);
  };

  // Save payment to Firestore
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
        userId: user.uid,
        retryCount: retryCountRef.current
      };

      await addDoc(collection(db, 'payments'), paymentData);
      console.log('💾 Payment saved to Firestore');
      
    } catch (error) {
      console.error('Error saving payment:', error);
    }
  };

  // Handle manual proceed to exams
  const handleManualProceed = async () => {
    try {
      const user = auth.currentUser;
      if (user && user.email) {
        const paymentsRef = collection(db, 'payments');
        const q = query(paymentsRef, where('email', '==', user.email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          router.push('/Question');
        } else {
          Alert.alert(
            'Payment Required',
            'No payment verification found. Please complete the payment first.'
          );
        }
      }
    } catch (error) {
      console.error('Error checking payment:', error);
      Alert.alert('Error', 'Failed to verify payment');
    }
  };

  // Handle image press with vibration
  const handleImagePress = () => {
    if (Platform.OS !== 'web') {
      Vibration.vibrate(50);
    }
    handlePayment();
  };

  // Format time until next allowed request
  const getTimeUntilNextRequest = () => {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTimeRef.current;
    const minTimeBetweenRequests = 30000; // 30 seconds
    
    if (timeSinceLastRequest < minTimeBetweenRequests) {
      return Math.ceil((minTimeBetweenRequests - timeSinceLastRequest) / 1000);
    }
    return 0;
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
          placeholder="Phone Number (254712345678)"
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
          
          <TouchableOpacity onPress={handleImagePress} disabled={loading || !canRetry}>
            <Image
              style={[styles.paymentImage, (loading || !canRetry) && styles.disabledImage]}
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
          style={[
            styles.payButton, 
            loading && styles.disabledButton,
            !canRetry && styles.rateLimitedButton
          ]}
          onPress={handlePayment}
          disabled={loading || !canRetry}
        >
          <Text style={styles.payButtonText}>
            {loading ? '🔄 Processing...' : 
             !canRetry ? '⏳ Wait to Retry' : 
             '💰 Pay 2 Ksh'}
          </Text>
        </TouchableOpacity>

        {/* Status Messages */}
        {paymentStatus === 'pending' && (
          <Text style={styles.statusText}>
            ⏳ Processing your payment...
          </Text>
        )}
        
        {paymentStatus === 'retrying' && (
          <Text style={styles.statusRetrying}>
            🔄 Retrying payment... (Attempt {retryCountRef.current + 1}/3)
          </Text>
        )}
        
        {paymentStatus === 'timeout' && (
          <Text style={styles.statusWarning}>
            ⚠️ Payment taking longer than expected. Check your MPESA messages.
          </Text>
        )}
        
        {paymentStatus === 'rate_limited' && (
          <Text style={styles.statusError}>
            🚨 Too many attempts. Please wait 5 minutes.
          </Text>
        )}

        {/* Rate Limit Info */}
        {getTimeUntilNextRequest() > 0 && (
          <Text style={styles.rateLimitText}>
            ⏰ Wait {getTimeUntilNextRequest()}s before next request
          </Text>
        )}

        {/* Pay Exam Button */}
        {showPayExam ? (
          <TouchableOpacity 
            style={styles.payExamButton}
            onPress={() => router.push('/Question')}
          >
            <Text style={styles.payExamButtonText}>
              ✅ Payment Verified! Start Exams
            </Text>
          </TouchableOpacity>
        ) : paymentStatus === 'timeout' && (
          <TouchableOpacity 
            style={styles.manualProceedButton}
            onPress={handleManualProceed}
          >
            <Text style={styles.manualProceedButtonText}>
              🔄 Proceed to Exams (If Paid)
            </Text>
          </TouchableOpacity>
        )}

        {/* Instruction Text */}
        <View style={styles.instructionContainer}>
          <Text style={styles.instructionTitle}>Payment Instructions</Text>
          <Text style={styles.instructionText}>
            1. Fill all fields above{'\n'}
            2. Phone: 2547XXXXXXXX (12 digits){'\n'}
            3. Amount: Exactly 2 Ksh{'\n'}
            4. Check MPESA for confirmation{'\n'}
            5. Avoid multiple rapid requests
          </Text>
          
          <Text style={styles.troubleshootText}>
            💡 Rate Limit Info:{'\n'}
            • Max 1 request per 30 seconds{'\n'}
            • Auto-retry on system busy{'\n'}
            • Max 3 retry attempts{'\n'}
            • 5-minute cooldown if exceeded
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

// Updated Styles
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
    opacity: 0.3,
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
  rateLimitedButton: {
    backgroundColor: '#ef4444',
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  payExamButton: {
    width: 300,
    height: 50,
    backgroundColor: '#10b981',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  payExamButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  manualProceedButton: {
    width: 300,
    height: 50,
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  manualProceedButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  statusText: {
    textAlign: 'center',
    color: '#3b82f6',
    fontSize: 14,
    marginVertical: 8,
    fontWeight: '500',
  },
  statusRetrying: {
    textAlign: 'center',
    color: '#f59e0b',
    fontSize: 14,
    marginVertical: 8,
    fontWeight: '500',
    backgroundColor: '#fffbeb',
    padding: 12,
    borderRadius: 8,
  },
  statusWarning: {
    textAlign: 'center',
    color: '#f59e0b',
    fontSize: 14,
    marginVertical: 8,
    fontWeight: '500',
    backgroundColor: '#fffbeb',
    padding: 12,
    borderRadius: 8,
  },
  statusError: {
    textAlign: 'center',
    color: '#ef4444',
    fontSize: 14,
    marginVertical: 8,
    fontWeight: '500',
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 8,
  },
  rateLimitText: {
    textAlign: 'center',
    color: '#ef4444',
    fontSize: 12,
    marginVertical: 4,
    fontStyle: 'italic',
  },
  instructionContainer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    textAlign: 'center',
    color: 'white',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 16,
    borderRadius: 8,
    width: '100%',
    marginBottom: 12,
    lineHeight: 20,
  },
  troubleshootText: {
    fontSize: 12,
    textAlign: 'center',
    color: 'white',
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
    padding: 12,
    borderRadius: 8,
    width: '100%',
    lineHeight: 18,
  },
});

export default Pays;