import React, { useState, useEffect, useRef } from "react";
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
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, query, where, getDocs, addDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../config/firebaseConfig";
import { LinearGradient } from "expo-linear-gradient";
import * as Base64 from 'base-64';          // npm install base-64

// ============================================================
// SAFARICOM DIRECT CONFIGURATION (replace with your values)
// ============================================================
const TOKEN_SERVER_URL = "https://your-token-server.com/token";   // Your backend endpoint that returns OAuth token
const SAFARICOM_STK_URL = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";

const BUSINESS_SHORT_CODE = "174379";
const PASSKEY = "YOUR_PASSKEY_HERE";          // ⚠️ Replace with your actual Safaricom passkey
const CALLBACK_URL = "https://your-server.com/mpesa-callback";   // Your cloud function / webhook URL

// Phone formatting function (unchanged)
const formatPhoneForMPESA = (phone) => {
  console.log("📱 Formatting phone:", phone);

  // Remove all non-digit characters
  let cleanPhone = phone.replace(/\D/g, "");
  console.log("📱 After cleaning digits:", cleanPhone);

  if (!cleanPhone) return "";

  if (cleanPhone.startsWith("0") && cleanPhone.length === 10) {
    const result = "254" + cleanPhone.substring(1);
    console.log("📱 Converted 0 format:", cleanPhone, "→", result);
    return result;
  } else if (cleanPhone.startsWith("254") && cleanPhone.length === 12) {
    console.log("📱 Already 254 format:", cleanPhone);
    return cleanPhone;
  } else if (cleanPhone.startsWith("7") && cleanPhone.length === 9) {
    const result = "254" + cleanPhone;
    console.log("📱 Converted 7 format:", cleanPhone, "→", result);
    return result;
  } else {
    console.log("⚠️ Unknown phone format:", cleanPhone);
    
    if (cleanPhone.length === 10 && !cleanPhone.startsWith("0")) {
      const result = "254" + cleanPhone.substring(1);
      console.log("📱 Assumed Kenyan number:", cleanPhone, "→", result);
      return result;
    }
    
    if (!cleanPhone.startsWith("254")) {
      const result = "254" + cleanPhone.replace(/^0+/, "");
      console.log("📱 Forced 254 prefix:", cleanPhone, "→", result);
      return result;
    }
    
    return cleanPhone;
  }
};

const validatePhoneNumber = (phone) => {
  const cleanPhone = phone.replace(/\D/g, "");

  if (cleanPhone.length === 0) {
    return { valid: false, message: "Phone number is required" };
  }

  if (cleanPhone.startsWith("0") && cleanPhone.length !== 10) {
    return {
      valid: false,
      message: "Phone number must be 10 digits when starting with 0 (e.g., 0712345678)",
    };
  }

  if (cleanPhone.startsWith("254") && cleanPhone.length !== 12) {
    return {
      valid: false,
      message: "Phone number must be 12 digits when starting with 254 (e.g., 254712345678)",
    };
  }

  if (cleanPhone.startsWith("7") && cleanPhone.length !== 9) {
    return {
      valid: false,
      message: "Phone number must be 9 digits when starting with 7 (e.g., 712345678)",
    };
  }

  const kenyanRegex = /^(0|254|7)\d{8,9}$/;
  if (!kenyanRegex.test(cleanPhone)) {
    return {
      valid: false,
      message: "Please enter a valid Kenyan phone number",
    };
  }

  return { valid: true, message: "" };
};

const Pays = () => {
  const router = useRouter();
  const paymentTimeoutRef = useRef(null);
  const lastRequestTimeRef = useRef(0);
  const retryCountRef = useRef(0);
  const isMounted = useRef(true);
  const unsubscribeRef = useRef(null);          // for Firestore snapshot listener

  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPayExam, setShowPayExam] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("");
  const [canRetry, setCanRetry] = useState(true);
  const [phoneError, setPhoneError] = useState("");

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (paymentTimeoutRef.current) {
        clearTimeout(paymentTimeoutRef.current);
      }
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  useEffect(() => {
    const initializeUser = () => {
      const user = auth.currentUser;
      if (user && user.email) {
        setEmail(user.email);
        console.log("👤 Current user email:", user.email);
      }
    };

    initializeUser();
    checkUserPaymentStatus();
  }, []);

  const handlePhoneChange = (text) => {
    setPhoneNumber(text);
    if (phoneError) setPhoneError("");
  };

  // ---------- Original: check if user already paid ----------
  const checkUserPaymentStatus = async () => {
    try {
      const user = auth.currentUser;
      if (user && user.email) {
        console.log("🔍 Checking payment status for:", user.email);
        const paymentsRef = collection(db, "payments");
        const q = query(paymentsRef, where("email", "==", user.email));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          console.log("✅ Payment verified for user:", user.email);
          setShowPayExam(true);
          setPaymentStatus("success");
        }
      }
    } catch (error) {
      console.error("Error checking payment status:", error);
    }
  };

  // ---------- Original: rate limiting ----------
  const canMakeRequest = () => {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTimeRef.current;
    const minTimeBetweenRequests = 30000;

    if (timeSinceLastRequest < minTimeBetweenRequests) {
      const waitTime = Math.ceil(
        (minTimeBetweenRequests - timeSinceLastRequest) / 1000,
      );
      Alert.alert(
        "Please Wait",
        `Too many requests. Please wait ${waitTime} seconds before trying again.`,
      );
      return false;
    }
    lastRequestTimeRef.current = now;
    return true;
  };

  // ---------- Original: handle payment button press ----------
  const handlePayment = () => {
    if (!canMakeRequest()) return;

    if (!email || !phoneNumber || !amount || !account) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (amount !== "2") {
      Alert.alert("Error", "Please enter exactly 2 Ksh");
      return;
    }

    const phoneValidation = validatePhoneNumber(phoneNumber);
    if (!phoneValidation.valid) {
      Alert.alert("Invalid Phone Number", phoneValidation.message);
      setPhoneError(phoneValidation.message);
      return;
    }

    const user = auth.currentUser;
    if (!user || user.email !== email) {
      Alert.alert("Error", "Email mismatch or user not logged in");
      return;
    }

    retryCountRef.current = 0;
    setCanRetry(true);

    checkIfAccountOrEmailUsed(email, account, phoneNumber, amount);
  };

  // ---------- Original: check duplicates ----------
  const checkIfAccountOrEmailUsed = async (email, account, phoneNumber, amount) => {
    try {
      setLoading(true);
      setPaymentStatus("pending");

      const paymentsRef = collection(db, "payments");
      const emailQuery = query(paymentsRef, where("email", "==", email));
      const accountQuery = query(paymentsRef, where("account", "==", account));

      const [emailSnapshot, accountSnapshot] = await Promise.all([
        getDocs(emailQuery),
        getDocs(accountQuery),
      ]);

      if (!emailSnapshot.empty) {
        Alert.alert(
          "Already Used",
          "This Account has already paid. Please use a different Account.",
        );
        setLoading(false);
        setPaymentStatus("");
        return;
      }

      if (!accountSnapshot.empty) {
        Alert.alert(
          "Already Used",
          "This account number has already been used. Please use a different account.",
        );
        setLoading(false);
        setPaymentStatus("");
        return;
      }

      await initiatePayment(email, phoneNumber, amount, account);
    } catch (error) {
      console.error("Error checking email or account:", error);
      Alert.alert("Error", "Error checking email or account");
      setLoading(false);
      setPaymentStatus("");
    }
  };

  // ---------- 🔥 NEW: fetch OAuth token from your backend ----------
  const fetchToken = async () => {
  try {
    console.log("🔐 Fetching OAuth token...");

    const response = await fetch(TOKEN_SERVER_URL);

    console.log("Token server status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.log("Token server error body:", errorText);
      throw new Error("Token server error");
    }

    const data = await response.json();

    if (!data.access_token) {
      throw new Error("No access token returned from server");
    }

    console.log("✅ Token received");

    return data.access_token;
  } catch (error) {
    console.error("Token fetch error:", error.message);
    throw new Error("Unable to obtain access token. Please try again.");
  }
};

  // ---------- 🔥 NEW: generate STK password ----------
  const generatePassword = () => {
    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, -3); // YYYYMMDDHHmmss
    const str = BUSINESS_SHORT_CODE + PASSKEY + timestamp;
    return Base64.encode(str);
  };

  // ---------- 🔥 NEW: Firestore listener for automatic navigation ----------
  const listenForPaymentCompletion = (checkoutId) => {
    if (!checkoutId) return;
    // Query for the document with this checkoutRequestId
    const q = query(
      collection(db, "payments"),
      where("checkoutRequestId", "==", checkoutId)
    );
    unsubscribeRef.current = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const payment = snapshot.docs[0].data();
        // When status becomes 0 (success) and we have a real transactionId
        if (payment.status === 0 && payment.transactionId && payment.transactionId !== checkoutId) {
          Alert.alert("Success!", "Payment verified! Starting exams...");
          setShowPayExam(true);
          setPaymentStatus("success");
          setLoading(false);
          setTimeout(() => router.push("/Question"), 2000);
          if (unsubscribeRef.current) unsubscribeRef.current();
        } else if (payment.status && payment.status !== 0 && payment.status !== "pending") {
          // Optional: handle known error codes (e.g., 1032 = cancelled)
          console.log("Payment failed with status:", payment.status);
        }
      }
    });
  };

  // ---------- 🔥 NEW: initiate payment directly to Safaricom ----------
  const initiatePayment = async (email, phoneNumber, amount, account) => {
    console.log("🚀 Initiating payment... Attempt:", retryCountRef.current + 1);

    try {
      console.log("📱 Original phone input:", phoneNumber);
      const formattedPhone = formatPhoneForMPESA(phoneNumber);
      console.log("📱 Formatted phone for API:", formattedPhone);

      if (!formattedPhone.startsWith("254") || formattedPhone.length !== 12) {
        console.error("❌ Invalid formatted phone:", formattedPhone);
        throw new Error(
          "Phone number formatting failed. Please check your phone number.",
        );
      }

      // 1. Get OAuth token
      const token = await fetchToken();

      // 2. Generate timestamp & password
      const timestamp = new Date()
        .toISOString()
        .replace(/[^0-9]/g, "")
        .slice(0, -3); // e.g., 20260228223323
      const password = generatePassword();

      // 3. Build Safaricom payload (exactly as required)
      const safaricomPayload = {
        BusinessShortCode: BUSINESS_SHORT_CODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,          // Keep as string "2"
        PartyA: formattedPhone,
        PartyB: BUSINESS_SHORT_CODE,
        PhoneNumber: formattedPhone,
        CallBackURL: CALLBACK_URL,
        AccountReference: account,
        TransactionDesc: "Test",
      };

      console.log("📤 Sending to Safaricom:", safaricomPayload);

      // 4. Set timeout (your existing 45s timeout)
      const timeoutPromise = new Promise((_, reject) => {
        paymentTimeoutRef.current = setTimeout(() => {
          reject(new Error("Payment timeout - taking too long to process"));
        }, 45000);
      });

      // 5. Make the request
      const paymentPromise = fetch(SAFARICOM_STK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(safaricomPayload),
      });

      const response = await Promise.race([paymentPromise, timeoutPromise]);
      
      if (paymentTimeoutRef.current) clearTimeout(paymentTimeoutRef.current);

      console.log("📥 Received response status:", response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ HTTP error response:", errorText);
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }

      const responseJson = await response.json();
      console.log("📦 Safaricom response:", responseJson);

      // 6. Handle the immediate acknowledgment
      await handleSafaricomResponse(responseJson, email, account, amount);
    } catch (error) {
      console.error("❌ Payment failed:", error.message);

      if (paymentTimeoutRef.current) clearTimeout(paymentTimeoutRef.current);

      if (error.message.includes("timeout")) {
        await handlePaymentTimeout(email, account, amount);
      } else if (error.message.includes("Phone number formatting failed")) {
        Alert.alert("Phone Number Error", error.message);
        setLoading(false);
        setPaymentStatus("");
        setCanRetry(true);
      } else {
        Alert.alert(
          "Payment Failed",
          error.message.includes("cannot unmarshal number") 
            ? "API Error: Please contact support (amount format issue)"
            : "Please check your details and try again"
        );
        setLoading(false);
        setPaymentStatus("");
        setCanRetry(true);
      }
    }
  };

  // ---------- 🔥 NEW: handle Safaricom's immediate response ----------
  const handleSafaricomResponse = async (safResponse, email, account, amount) => {
    if (safResponse.ResponseCode === "0") {
      const checkoutId = safResponse.CheckoutRequestID;
      // Save to Firestore with pending status (using status 0 to indicate "accepted", but we'll keep it as "pending" in UI)
      await savePaymentToFirestore(
        {
          status: 0,                // Safaricom accepted the request, not final success
          message: "Payment request accepted. Waiting for customer to enter PIN.",
          transactionId: checkoutId, // temporary, will be replaced by real receipt number
          transactionAmount: amount,
        },
        email,
        account,
        amount,
        checkoutId
      );
      // Start listening for the final result (via callback)
      listenForPaymentCompletion(checkoutId);
      Alert.alert(
        "Prompt Sent",
        "Please check your phone and enter your MPESA PIN to complete payment."
      );
      setLoading(false);
      setPaymentStatus("pending");   // show "Processing..." in UI
    } else {
      // Request was rejected by Safaricom
      Alert.alert(
        "Payment Request Failed",
        safResponse.ResponseDescription || "Please try again."
      );
      setLoading(false);
      setPaymentStatus("");
      setCanRetry(true);
    }
  };

  // ---------- Original: handle payment timeout ----------
  const handlePaymentTimeout = async (email, account, amount) => {
    console.log("⏰ Payment timeout occurred");
    if (!isMounted.current) return;
    setPaymentStatus("timeout");
    setLoading(false);
    Alert.alert(
      "Payment Processing",
      "The payment is taking longer than expected. Please check your phone for MPESA prompts.",
      [
        {
          text: "Check Status",
          onPress: () => checkPaymentStatusManually(email, account),
        },
        {
          text: "OK",
          style: "default",
        },
      ],
    );
  };

  // ---------- Original: check status manually ----------
  const checkPaymentStatusManually = async (email, account) => {
    try {
      setLoading(true);
      const paymentsRef = collection(db, "payments");
      const q = query(
        paymentsRef,
        where("email", "==", email),
        where("account", "==", account),
      );
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const payment = querySnapshot.docs[0].data();
        if (payment.status === 0 && payment.transactionId && payment.transactionId !== payment.checkoutRequestId) {
          console.log("✅ Payment verified manually");
          Alert.alert("Success!", "Payment verified! You can now proceed to exams.");
          await handleSuccessfulPayment();
        } else {
          console.log("❌ Payment not yet successful");
          Alert.alert(
            "Not Yet Processed",
            "Payment not yet verified. Please check your MPESA messages and try again in a moment.",
          );
          setLoading(false);
        }
      } else {
        console.log("❌ Payment record not found");
        Alert.alert(
          "Not Yet Processed",
          "No payment record found. Please try again.",
        );
        setLoading(false);
      }
    } catch (error) {
      console.error("Error checking payment:", error);
      Alert.alert("Error", "Failed to check payment status");
      setLoading(false);
    }
  };

  // ---------- Original: handle successful payment (navigation) ----------
  const handleSuccessfulPayment = async () => {
    if (!isMounted.current) return;
    setShowPayExam(true);
    setLoading(false);
    setPaymentStatus("success");
    setCanRetry(false);
    paymentTimeoutRef.current = setTimeout(() => {
      if (isMounted.current) router.push("/Question");
    }, 2000);
  };

  // ---------- Modified: save payment to Firestore (now includes checkoutRequestId) ----------
  const savePaymentToFirestore = async (
    paymentResponse,
    email,
    account,
    amount,
    checkoutId = null
  ) => {
    try {
      const user = auth.currentUser;
      const paymentData = {
        email: email || user.email,
        account: account,
        amount: amount,
        transactionId: paymentResponse.transactionId || `payment_${Date.now()}`,
        transactionAmount: paymentResponse.transactionAmount || amount,
        status: paymentResponse.status || 0,
        message: paymentResponse.message || "Payment processed",
        timestamp: new Date().toISOString(),
        userId: user.uid,
        retryCount: retryCountRef.current,
        phoneNumber: formatPhoneForMPESA(phoneNumber),
        checkoutRequestId: checkoutId,   // <-- NEW field for callback matching
      };

      await addDoc(collection(db, "payments"), paymentData);
      console.log("💾 Payment saved to Firestore");
    } catch (error) {
      console.error("Error saving payment:", error);
    }
  };

  // ---------- Original: manual proceed button ----------
  const handleManualProceed = async () => {
    try {
      const user = auth.currentUser;
      if (user && user.email) {
        const paymentsRef = collection(db, "payments");
        const q = query(paymentsRef, where("email", "==", user.email));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          router.push("/Question");
        } else {
          Alert.alert(
            "Payment Required",
            "No payment verification found. Please complete the payment first.",
          );
        }
      }
    } catch (error) {
      console.error("Error checking payment:", error);
      Alert.alert("Error", "Failed to verify payment");
    }
  };

  // ---------- Original: handle image press (vibration + payment) ----------
  const handleImagePress = () => {
    if (Platform.OS !== "web") Vibration.vibrate(1000);
    handlePayment();
  };

  // ---------- Original: get wait time ----------
  const getTimeUntilNextRequest = () => {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTimeRef.current;
    const minTimeBetweenRequests = 30000;
    if (timeSinceLastRequest < minTimeBetweenRequests) {
      return Math.ceil((minTimeBetweenRequests - timeSinceLastRequest) / 1000);
    }
    return 0;
  };

  // ---------- Original: rate limit error handler ----------
  const handleRateLimitError = async (email, account, amount) => {
    retryCountRef.current += 1;
    if (retryCountRef.current >= 3) {
      Alert.alert(
        "Too Many Attempts",
        "Maximum retry attempts reached. Please wait 5 minutes before trying again.",
      );
      setLoading(false);
      setPaymentStatus("rate_limited");
      setCanRetry(false);
      paymentTimeoutRef.current = setTimeout(() => {
        if (isMounted.current) {
          setCanRetry(true);
          retryCountRef.current = 0;
        }
      }, 300000);
      return;
    }
    const waitTime = Math.pow(2, retryCountRef.current) * 10000;
    Alert.alert(
      "System Busy",
      `Too many requests. Retrying in ${waitTime / 1000} seconds... (Attempt ${retryCountRef.current + 1}/3)`,
      [{ text: "OK" }],
    );
    setLoading(false);
    setPaymentStatus("retrying");
    paymentTimeoutRef.current = setTimeout(() => {
      if (isMounted.current) {
        setLoading(true);
        setPaymentStatus("pending");
        initiatePayment(email, phoneNumber, amount, account);
      }
    }, waitTime);
  };

  // ---------- Original: UI (exactly as you had it) ----------
  return (
    <LinearGradient
      colors={["#fff", "#3895d3", "#000000"]}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientContainer}
    >
      <ScrollView style={styles.container}>
        <View style={styles.content}>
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
            style={[styles.input, phoneError && styles.errorInput]}
            placeholder="Phone Number (0712345678)"
            placeholderTextColor="#2c3e50"
            value={phoneNumber}
            onChangeText={handlePhoneChange}
            keyboardType="phone-pad"
            editable={!loading}
          />

          {phoneError ? (
            <Text style={styles.errorText}>{phoneError}</Text>
          ) : (
            <Text style={styles.helperText}>
              Format: 0712345678, 712345678, or 254712345678
            </Text>
          )}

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

          <View style={styles.paymentMethods}>
            <Image
              style={styles.paymentImage}
              source={require("../../assets/images/mastercard.png")}
            />

            <TouchableOpacity
              onPress={handleImagePress}
              disabled={loading || !canRetry}
            >
              <Image
                style={[
                  styles.paymentImage,
                  (loading || !canRetry) && styles.disabledImage,
                ]}
                source={require("../../assets/images/mpesa001.png")}
              />
            </TouchableOpacity>

            <Image
              style={styles.paymentImage}
              source={require("../../assets/images/paypal2.png")}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.payButton,
              loading && styles.disabledButton,
              !canRetry && styles.rateLimitedButton,
            ]}
            onPress={handlePayment}
            disabled={loading || !canRetry}
          >
            <Text style={styles.payButtonText}>
              {loading
                ? "🔄 Processing..."
                : !canRetry
                  ? "⏳ Wait to Retry"
                  : "💰 Pay 2 Ksh"}
            </Text>
          </TouchableOpacity>

          {paymentStatus === "pending" && (
            <Text style={styles.statusText}>⏳ Processing your payment...</Text>
          )}

          {paymentStatus === "retrying" && (
            <Text style={styles.statusRetrying}>
              🔄 Retrying payment... (Attempt {retryCountRef.current + 1}/3)
            </Text>
          )}

          {paymentStatus === "timeout" && (
            <Text style={styles.statusWarning}>
              ⚠️ Payment taking longer than expected. Check your MPESA messages.
            </Text>
          )}

          {paymentStatus === "rate_limited" && (
            <Text style={styles.statusError}>
              🚨 Too many attempts. Please wait 5 minutes.
            </Text>
          )}

          {getTimeUntilNextRequest() > 0 && (
            <Text style={styles.rateLimitText}>
              ⏰ Wait {getTimeUntilNextRequest()}s before next request
            </Text>
          )}

          {showPayExam ? (
            <TouchableOpacity
              style={styles.payExamButton}
              onPress={() => router.push("/Question")}
            >
              <Text style={styles.payExamButtonText}>
                ✅ Payment Verified! Start Exams
              </Text>
            </TouchableOpacity>
          ) : (
            paymentStatus === "timeout" && (
              <TouchableOpacity
                style={styles.manualProceedButton}
                onPress={handleManualProceed}
              >
                <Text style={styles.manualProceedButtonText}>
                  🔄 Proceed to Exams (If Paid)
                </Text>
              </TouchableOpacity>
            )
          )}

          <View style={styles.instructionContainer}>
            <Text style={styles.instructionTitle}>Payment Instructions</Text>
            <Text style={styles.instructionText}>
              1. Fill all fields above{"\n"}
              2. Phone: 07XXXXXXXX (10 digits){"\n"}
              3. Amount: Exactly 2 Ksh (as "2"){"\n"}
              4. Check MPESA for confirmation{"\n"}
              5. Avoid multiple rapid requests
            </Text>

            <Text style={styles.troubleshootText}>
              💡 Important:{"\n"}• API expects amount as string: "2"{'\n'}
              • Not as number: 2{'\n'}
              • Phone will be converted to 254 format
            </Text>

            <Text style={styles.troubleshootText}>
              💡 Rate Limit Info:{"\n"}• Max 1 request per 30 seconds{"\n"}•
              Auto-retry on system busy{"\n"}• Max 3 retry attempts{"\n"}•
              5-minute cooldown if exceeded
            </Text>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingTop: 40,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#C6C6C8",
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
    fontSize: 16,
    color: "#1e3a8a",
    backgroundColor: "white",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  errorInput: {
    borderColor: "#ef4444",
    borderWidth: 2,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 4,
  },
  helperText: {
    color: "#6b7280",
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 4,
    fontStyle: "italic",
  },
  paymentMethods: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 32,
    marginHorizontal: 16,
  },
  paymentImage: {
    width: 100,
    height: 112,
    resizeMode: "contain",
  },
  disabledImage: {
    opacity: 0.3,
  },
  payButton: {
    width: 300,
    height: 50,
    backgroundColor: "#22c55e",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 32,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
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
    backgroundColor: "#9ca3af",
  },
  rateLimitedButton: {
    backgroundColor: "#ef4444",
  },
  payButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  payExamButton: {
    width: 300,
    height: 50,
    backgroundColor: "#10b981",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 16,
    marginBottom: 16,
  },
  payExamButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  manualProceedButton: {
    width: 300,
    height: 50,
    backgroundColor: "#f59e0b",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 16,
    marginBottom: 16,
  },
  manualProceedButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  statusText: {
    textAlign: "center",
    color: "#3b82f6",
    fontSize: 14,
    marginVertical: 8,
    fontWeight: "500",
  },
  statusRetrying: {
    textAlign: "center",
    color: "#f59e0b",
    fontSize: 14,
    marginVertical: 8,
    fontWeight: "500",
    backgroundColor: "#fffbeb",
    padding: 12,
    borderRadius: 8,
  },
  statusWarning: {
    textAlign: "center",
    color: "#f59e0b",
    fontSize: 14,
    marginVertical: 8,
    fontWeight: "500",
    backgroundColor: "#fffbeb",
    padding: 12,
    borderRadius: 8,
  },
  statusError: {
    textAlign: "center",
    color: "#ef4444",
    fontSize: 14,
    marginVertical: 8,
    fontWeight: "500",
    backgroundColor: "#fef2f2",
    padding: 12,
    borderRadius: 8,
  },
  rateLimitText: {
    textAlign: "center",
    color: "#ef4444",
    fontSize: 12,
    marginVertical: 4,
    fontStyle: "italic",
  },
  instructionContainer: {
    alignItems: "center",
    marginTop: 24,
    marginBottom: 40,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 12,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  instructionText: {
    fontSize: 14,
    textAlign: "center",
    color: "white",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    padding: 16,
    borderRadius: 8,
    width: "100%",
    marginBottom: 12,
    lineHeight: 20,
  },
  troubleshootText: {
    fontSize: 12,
    textAlign: "center",
    color: "white",
    backgroundColor: "rgba(239, 68, 68, 0.3)",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    marginBottom: 8,
    lineHeight: 18,
  },
});

export default Pays;