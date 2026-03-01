import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore,
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  addDoc,
  query, 
  where,
  orderBy,
  Timestamp 
} from 'firebase/firestore';

// Firebase configuration - Integrated directly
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
let app;
let db;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  console.log('✅ Firebase initialized successfully in AdminPortal');
} catch (error) {
  console.error('❌ Error initializing Firebase:', error);
}

// Admin credentials
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'
};

const { width: screenWidth } = Dimensions.get('window');

export default function AdminPortal() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [allPayments, setAllPayments] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editedDetails, setEditedDetails] = useState({});
  const [newUserDetails, setNewUserDetails] = useState({
    fullName: '',
    email: '',
    accountNumber: '',
    amount: '',
    phoneNumber: '',
    status: 'completed'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [firebaseError, setFirebaseError] = useState(null);
  const [indexError, setIndexError] = useState(false);
  const [viewMode, setViewMode] = useState('all'); // 'all', 'paid', 'incomplete'

  // Check if Firebase is initialized
  useEffect(() => {
    if (!db) {
      setFirebaseError('Firebase not initialized. Please check your configuration.');
    } else {
      console.log('✅ Firebase is ready in AdminPortal');
    }
  }, []);

  // Login function
  const handleLogin = () => {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setIsAuthenticated(true);
      fetchAllPayments();
      Alert.alert('Success', 'Admin access granted');
    } else {
      Alert.alert('Error', 'Invalid admin credentials');
    }
  };

  // Fetch ALL payments from Firestore - FIXED COLLECTION NAME
  const fetchAllPayments = async () => {
    if (!db) {
      Alert.alert('Error', 'Database not initialized. Please restart the app.');
      return;
    }

    setLoading(true);
    setFirebaseError(null);
    setIndexError(false);
    try {
      console.log('📡 Fetching ALL data from Firestore...');
      
      // ✅ FIXED: Changed from 'users' to 'user' collection to match your sign-up
      const usersRef = collection(db, 'user'); // CHANGED FROM 'users' TO 'user'
      const usersQuery = query(usersRef);
      const usersSnapshot = await getDocs(usersQuery);
      const usersMap = new Map();
      
      usersSnapshot.forEach((doc) => {
        const userData = doc.data();
        console.log(`👤 User ${doc.id}:`, userData);
        
        // ENHANCED USER MAPPING: Capture all possible name fields
        usersMap.set(doc.id, {
          id: doc.id,
          email: userData.email || '',
          // CAPTURE ALL POSSIBLE NAME FIELDS FROM USER ACCOUNT
          name: userData.name || userData.displayName || userData.fullName || userData.userName || '',
          displayName: userData.name || userData.displayName || userData.fullName || userData.userName || '',
          phoneNumber: userData.phoneNumber || userData.phone || userData.mobileNumber || '',
          photoURL: userData.photoURL || '',
          createdAt: userData.createdAt || userData.timestamp || userData.dateCreated || '',
          ...userData
        });
      });
      
      console.log(`✅ Found ${usersMap.size} users in 'user' collection`);
      // Debug: log all users to see what we're getting
      usersMap.forEach((user, id) => {
        console.log(`📋 User ${id}: ${user.name} (${user.email})`);
      });

      // Fetch payments collection
      const paymentsRef = collection(db, 'payments');
      const allPaymentsQuery = query(paymentsRef, orderBy('timestamp', 'desc'));
      const paymentsSnapshot = await getDocs(allPaymentsQuery);
      const payments = [];
      
      paymentsSnapshot.forEach((doc) => {
        const data = doc.data();
        
        // ENHANCED USER MATCHING: Multiple fallback methods to find user data
        let userData = null;
        
        // 1. Primary match by userId (most reliable)
        if (data.userId && usersMap.has(data.userId)) {
          userData = usersMap.get(data.userId);
          console.log(`🔗 Found user by userId: ${data.userId} -> ${userData.name || userData.displayName}`);
        } 
        // 2. Fallback match by email - THIS IS CRITICAL FOR YOUR CASE
        else if (data.email) {
          for (let [userId, user] of usersMap) {
            if (user.email && user.email.toLowerCase() === data.email.toLowerCase()) {
              userData = user;
              console.log(`🔗 Found user by email: ${data.email} -> ${user.name || user.displayName}`);
              break;
            }
          }
        }
        // 3. Fallback: Check if payment doc ID matches user email (your sign-up stores users by email)
        else if (!userData) {
          for (let [userEmail, user] of usersMap) {
            if (userEmail.toLowerCase() === doc.id.toLowerCase()) {
              userData = user;
              console.log(`🔗 Found user by document ID: ${doc.id} -> ${user.name || user.displayName}`);
              break;
            }
          }
        }

        // CRITICAL FIX: Enhanced data mapping with USER ACCOUNT DATA PRIORITY
        const paymentData = {
          id: doc.id,
          
          // USER INFORMATION - ACCOUNT CREATION DATA TAKES PRIORITY OVER PAYMENT DATA
          // This ensures "Erick Olela" from user account shows instead of "Gggggg123" from payment
          fullName: userData?.name || userData?.displayName || 
                   data.fullName || data.name || data.userName || data.customerName || 
                   data.account || data.user?.displayName || data.user?.name || '',
          
          email: userData?.email || 
                data.email || data.userEmail || data.customerEmail || 
                data.user?.email || data.user?.userEmail || '',
          
          // Phone and Account - User account data first
          phoneNumber: userData?.phoneNumber || 
                      data.phoneNumber || data.mobileNumber || data.phone || 
                      data.contact || data.user?.phoneNumber || data.user?.phone || '',
          
          accountNumber: data.accountNumber || data.account || data.phoneNumber || 
                        data.mobileNumber || data.user?.accountNumber || '',
          
          // Payment Details (remain from payment data)
          amount: data.amount || data.transactionAmount || data.paymentAmount || 
                 data.total || data.amountPaid || '0',
          
          status: typeof data.status === 'number' ? 
                 (data.status === 0 ? 'pending' : data.status === 1 ? 'success' : 'failed') :
                 (data.status || data.paymentStatus || 'unknown'),
          
          timestamp: data.timestamp || data.paymentDate || data.createdAt || data.date || new Date(),
          
          transactionId: data.transactionId || data.reference || data.id || 
                        data.transactionID || data.paymentReference || '',
          
          paymentMethod: data.paymentMethod || data.method || data.paymentType || 
                        data.channel || data.provider || 'unknown',
          
          // User account creation info (for reference)
          userCreatedAt: userData?.createdAt,
          userPhotoURL: userData?.photoURL,
          userId: data.userId || userData?.id || '',
          userAccountData: userData, // Store full user data for reference
          
          // Additional fields from payment data
          message: data.message || '',
          retryCount: data.retryCount || 0,
          
          // Include all original data for debugging
          ...data
        };

        payments.push(paymentData);
      });
      
      console.log(`✅ Found ${payments.length} total payments`);
      if (payments.length > 0) {
        console.log('Sample processed payment with user data:', payments[0]);
        if (payments[0].userAccountData) {
          console.log('User account data found:', payments[0].userAccountData);
        }
      }
      setAllPayments(payments);
      
    } catch (error) {
      console.error('❌ Error fetching data:', error);
      
      if (error.message.includes('index') || error.code === 'failed-precondition') {
        setIndexError(true);
      } else {
        setFirebaseError(error.message);
        Alert.alert('Error', 'Failed to fetch data: ' + error.message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Filter payments based on view mode and search
  const getFilteredPayments = () => {
    let filtered = allPayments;

    // Filter by view mode
    if (viewMode === 'paid') {
      filtered = filtered.filter(payment => 
        payment.status && ['success', 'completed', 'paid', '1'].includes(payment.status.toString().toLowerCase())
      );
    } else if (viewMode === 'incomplete') {
      filtered = filtered.filter(payment => 
        !payment.fullName?.trim() || 
        !payment.accountNumber?.trim() || 
        !payment.phoneNumber?.trim() ||
        !payment.amount || 
        payment.amount === '0' ||
        !['success', 'completed', 'paid', '1'].includes(payment.status.toString().toLowerCase())
      );
    }

    // Enhanced search with alphabetical matching - ONLY SHOWS STARTS WITH
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(payment => {
        // Check if any field starts with the search query (exact start matching only)
        const fieldsToSearch = [
          payment.fullName,
          payment.email,
          payment.accountNumber,
          payment.phoneNumber,
          payment.transactionId,
          payment.paymentMethod
        ];
        
        return fieldsToSearch.some(field => 
          field && field.toLowerCase().startsWith(query)
        );
      });
    }

    return filtered;
  };

  // Check if payment has missing information
  const hasMissingInfo = (payment) => {
    const paidStatuses = ['success', 'completed', 'paid', '1'];
    const isPaid = paidStatuses.includes(payment.status.toString().toLowerCase());
    
    return !payment.fullName?.trim() || 
           !payment.accountNumber?.trim() || 
           !payment.phoneNumber?.trim() ||
           !payment.amount || 
           payment.amount === '0' ||
           !isPaid;
  };

  // Count statistics
  const stats = {
    total: allPayments.length,
    paid: allPayments.filter(p => 
      ['success', 'completed', 'paid', '1'].includes(p.status.toString().toLowerCase())
    ).length,
    incomplete: allPayments.filter(hasMissingInfo).length,
    totalRevenue: allPayments.reduce((sum, payment) => sum + (parseFloat(payment.amount) || 0), 0),
    usersWithPayments: new Set(allPayments.map(p => p.userId).filter(id => id)).size,
  };

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchAllPayments();
  };

  // Open edit modal for payment
  const openEditModal = (payment) => {
    setSelectedUser(payment);
    setEditedDetails({
      fullName: payment.fullName || '',
      email: payment.email || '',
      accountNumber: payment.accountNumber || '',
      amount: payment.amount?.toString() || '',
      phoneNumber: payment.phoneNumber || '',
      status: payment.status || 'completed',
      transactionId: payment.transactionId || '',
      paymentMethod: payment.paymentMethod || ''
    });
    setEditModalVisible(true);
  };

  // Open add new payment modal
  const openAddModal = () => {
    setNewUserDetails({
      fullName: '',
      email: '',
      accountNumber: '',
      amount: '',
      phoneNumber: '',
      status: 'completed',
      transactionId: '',
      paymentMethod: 'manual'
    });
    setAddModalVisible(true);
  };

  // Update payment details
  const updatePaymentDetails = async () => {
    if (!selectedUser || !db) {
      Alert.alert('Error', 'Database not available');
      return;
    }

    // Validation
    if (!editedDetails.fullName.trim()) {
      Alert.alert('Error', 'Full name is required');
      return;
    }

    if (!editedDetails.accountNumber.trim()) {
      Alert.alert('Error', 'Account number is required');
      return;
    }

    setLoading(true);
    setFirebaseError(null);
    try {
      const paymentRef = doc(db, 'payments', selectedUser.id);
      const updateData = {
        fullName: editedDetails.fullName.trim(),
        email: editedDetails.email.trim(),
        accountNumber: editedDetails.accountNumber.trim(),
        amount: editedDetails.amount ? parseFloat(editedDetails.amount) : 0,
        phoneNumber: editedDetails.phoneNumber.trim(),
        status: editedDetails.status,
        transactionId: editedDetails.transactionId.trim(),
        paymentMethod: editedDetails.paymentMethod.trim(),
        lastUpdated: Timestamp.now(),
        correctedByAdmin: true
      };
      
      console.log('📝 Updating payment:', selectedUser.id, updateData);
      await updateDoc(paymentRef, updateData);
      
      // Update local state
      setAllPayments(prevPayments =>
        prevPayments.map(payment =>
          payment.id === selectedUser.id
            ? { ...payment, ...updateData }
            : payment
        )
      );
      
      Alert.alert('Success', 'Payment details updated successfully');
      setEditModalVisible(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('❌ Error updating payment:', error);
      setFirebaseError(error.message);
      Alert.alert('Error', 'Failed to update payment details: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Add new payment manually
  const addNewPayment = async () => {
    if (!db) {
      Alert.alert('Error', 'Database not initialized');
      return;
    }

    // Validation
    if (!newUserDetails.fullName.trim()) {
      Alert.alert('Error', 'Full name is required');
      return;
    }

    if (!newUserDetails.accountNumber.trim()) {
      Alert.alert('Error', 'Account number is required');
      return;
    }

    setLoading(true);
    setFirebaseError(null);
    try {
      const newPaymentData = {
        fullName: newUserDetails.fullName.trim(),
        email: newUserDetails.email.trim(),
        accountNumber: newUserDetails.accountNumber.trim(),
        amount: newUserDetails.amount ? parseFloat(newUserDetails.amount) : 0,
        phoneNumber: newUserDetails.phoneNumber.trim(),
        status: newUserDetails.status,
        transactionId: newUserDetails.transactionId.trim(),
        paymentMethod: newUserDetails.paymentMethod || 'manual',
        timestamp: Timestamp.now(),
        createdManually: true,
        lastUpdated: Timestamp.now()
      };

      console.log('➕ Adding new payment:', newPaymentData);
      const docRef = await addDoc(collection(db, 'payments'), newPaymentData);
      
      // Add to local state
      setAllPayments(prevPayments => [
        { id: docRef.id, ...newPaymentData },
        ...prevPayments
      ]);
      
      Alert.alert('Success', 'Payment added successfully');
      setAddModalVisible(false);
      setNewUserDetails({
        fullName: '',
        email: '',
        accountNumber: '',
        amount: '',
        phoneNumber: '',
        status: 'completed',
        transactionId: '',
        paymentMethod: 'manual'
      });
    } catch (error) {
      console.error('❌ Error adding payment:', error);
      setFirebaseError(error.message);
      Alert.alert('Error', 'Failed to add payment: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
    setAllPayments([]);
    setSearchQuery('');
    setFirebaseError(null);
    setIndexError(false);
  };

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  // Get status color
  const getStatusColor = (status) => {
    const statusStr = status.toString().toLowerCase();
    switch (statusStr) {
      case 'success':
      case 'completed':
      case 'paid':
      case '1':
        return '#28a745';
      case 'pending':
      case '0':
        return '#ffc107';
      case 'failed':
      case 'cancelled':
      case '2':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  // Enhanced payment information display - Now shows REAL NAME from account creation
  const renderPaymentInfo = (item) => {
    // Get student name from account creation (highest priority) - THIS IS THE FIX
    const studentName = item.userAccountData?.displayName || item.fullName || 'Unknown Student';
    
    return (
      <View style={styles.paymentDetails}>
        {/* Student Information - NOW SHOWS REAL NAME "Erick Olela" instead of "Gggggg123" */}
        <Text style={styles.detailText}>
          <Text style={styles.label}>👤 Student Name: </Text>
          <Text style={styles.highlightText}>{studentName}</Text>
        </Text>

        {/* Payment Information */}
        <View style={styles.divider} />
        <Text style={styles.detailText}>
          <Text style={styles.label}>💳 Payment Account: </Text>
          <Text style={styles.highlightText}>{item.accountNumber || 'N/A'}</Text>
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.label}>💰 Amount: </Text>
          <Text style={styles.amountText}>KSh {item.amount || '0'}</Text>
        </Text>
        {item.transactionId && (
          <Text style={styles.detailText}>
            <Text style={styles.label}>🆔 Transaction: </Text>
            {item.transactionId}
          </Text>
        )}
        {item.paymentMethod && (
          <Text style={styles.detailText}>
            <Text style={styles.label}>💳 Method: </Text>
            {item.paymentMethod}
          </Text>
        )}
        <Text style={styles.detailText}>
          <Text style={styles.label}>📅 Payment Date: </Text>
          {formatDate(item.timestamp)}
        </Text>
        {item.userId && (
          <Text style={styles.detailText}>
            <Text style={styles.label}>👤 User ID: </Text>
            {item.userId}
          </Text>
        )}
      </View>
    );
  };

  const filteredPayments = getFilteredPayments();

  // Show index creation instructions
  if (indexError) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Index Required</Text>
        <Text style={styles.errorText}>
          Firebase needs to create an index for your query. This is automatic and usually takes 2-5 minutes.
        </Text>
        
        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>To fix this:</Text>
          <Text style={styles.instruction}>1. Click the link below to create the index</Text>
          <Text style={styles.instruction}>2. Wait 2-5 minutes for indexing to complete</Text>
          <Text style={styles.instruction}>3. Come back and try again</Text>
        </View>

        <TouchableOpacity 
          style={styles.linkButton}
          onPress={() => Linking.openURL('https://console.firebase.google.com/v1/r/project/harmflow-driving-school-test/firestore/indexes?create_composite=Cl1wcm9qZWN0cy9oYXJtZmxvdy1kcml2aW5nLXNjaG9vbC10ZXN0L2RhdGFiYXNlcy8oZGVmYXVsdCkvY29sbGVjdGlvbkdyb3Vwcy9wYXltZW50cy9pbmRleGVzL18QARoKCgZzdGF0dXMQARoNCgl0aW1lc3RhbXAQAhoMCghfX25hbWVfXxAC')}
        >
          <Text style={styles.linkButtonText}>Create Index Now</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.retryButton}
          onPress={fetchAllPayments}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show error if Firebase not initialized
  if (firebaseError && !indexError) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Firebase Configuration Error</Text>
        <Text style={styles.errorText}>{firebaseError}</Text>
        <Text style={styles.errorHelp}>
          Please restart the application. If the problem persists, check your Firebase configuration.
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => window.location.reload()}>
          <Text style={styles.retryButtonText}>Restart App</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Text style={styles.title}>Admin Portal</Text>
        <Text style={styles.subtitle}>Secure Access Required</Text>
        
        <View style={styles.loginForm}>
          <TextInput
            style={styles.input}
            placeholder="Admin Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholderTextColor="#999"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Admin Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            placeholderTextColor="#999"
          />
          
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Payment Management</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <Text style={styles.addButtonText}>Add Payment</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchAllPayments}>
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Row - Single line horizontally */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, {color: '#28a745'}]}>{stats.paid}</Text>
          <Text style={styles.statLabel}>Paid</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, {color: '#dc3545'}]}>{stats.incomplete}</Text>
          <Text style={styles.statLabel}>Incomplete</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, {color: '#17a2b8'}]}>{stats.usersWithPayments}</Text>
          <Text style={styles.statLabel}>Users</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, {color: '#ff6b00'}]}>KSh {stats.totalRevenue.toFixed(0)}</Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
      </View>

      {/* View Mode Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, viewMode === 'all' && styles.activeTab]}
          onPress={() => setViewMode('all')}
        >
          <Text style={[styles.tabText, viewMode === 'all' && styles.activeTabText]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, viewMode === 'paid' && styles.activeTab]}
          onPress={() => setViewMode('paid')}
        >
          <Text style={[styles.tabText, viewMode === 'paid' && styles.activeTabText]}>
            Paid
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, viewMode === 'incomplete' && styles.activeTab]}
          onPress={() => setViewMode('incomplete')}
        >
          <Text style={[styles.tabText, viewMode === 'incomplete' && styles.activeTabText]}>
            Incomplete
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search (starts with letters only)..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery ? (
          <TouchableOpacity 
            style={styles.clearSearchButton}
            onPress={() => setSearchQuery('')}
          >
            <Text style={styles.clearSearchText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.sectionTitle}>
        {viewMode === 'all' ? 'All Payments' : 
         viewMode === 'paid' ? 'Paid Payments' : 'Incomplete Payments'} 
        ({filteredPayments.length})
        {searchQuery && ` - Filtered`}
      </Text>

      {/* Payment List */}
      {loading && !refreshing ? (
        <ActivityIndicator size="large" color="#0075ff" style={styles.loader} />
      ) : (
        <FlatList
          data={filteredPayments}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <View style={[
              styles.paymentCard,
              hasMissingInfo(item) && styles.incompleteCard
            ]}>
              <View style={styles.paymentHeader}>
                {/* NOW SHOWS REAL NAME FROM ACCOUNT CREATION */}
                <Text style={styles.userName}>
                  {item.userAccountData?.displayName || item.fullName || '❌ No Name'}
                </Text>
                <View style={[styles.statusBadge, {backgroundColor: getStatusColor(item.status)}]}>
                  <Text style={styles.statusBadgeText}>{item.status}</Text>
                </View>
              </View>

              {renderPaymentInfo(item)}
              
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => openEditModal(item)}
              >
                <Text style={styles.editButtonText}>
                  {hasMissingInfo(item) ? 'Complete Info' : 'Edit Details'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                {searchQuery ? 'No payments found starting with your search' : 
                 viewMode === 'incomplete' ? 'No incomplete payments found' : 'No payments found'}
              </Text>
              <TouchableOpacity style={styles.addFirstButton} onPress={openAddModal}>
                <Text style={styles.addFirstButtonText}>Add First Payment</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Edit Payment Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {selectedUser && hasMissingInfo(selectedUser) ? 'Complete Payment Info' : 'Edit Payment Details'}
            </Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Full Name *"
              value={editedDetails.fullName}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, fullName: text }))}
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Email"
              value={editedDetails.email}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, email: text }))}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Phone Number *"
              value={editedDetails.phoneNumber}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, phoneNumber: text }))}
              keyboardType="phone-pad"
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Account Number *"
              value={editedDetails.accountNumber}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, accountNumber: text }))}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Amount Paid *"
              value={editedDetails.amount}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, amount: text }))}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Transaction ID"
              value={editedDetails.transactionId}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, transactionId: text }))}
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Payment Method"
              value={editedDetails.paymentMethod}
              onChangeText={(text) => setEditedDetails(prev => ({ ...prev, paymentMethod: text }))}
              placeholderTextColor="#999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.updateButton]}
                onPress={updatePaymentDetails}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#880a0aff" />
                ) : (
                  <Text style={styles.updateButtonText}>
                    {selectedUser && hasMissingInfo(selectedUser) ? 'Complete Info' : 'Update'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add New Payment Modal */}
      <Modal
        visible={addModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Payment</Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Full Name *"
              value={newUserDetails.fullName}
              onChangeText={(text) => setNewUserDetails(prev => ({ ...prev, fullName: text }))}
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Email"
              value={newUserDetails.email}
              onChangeText={(text) => setNewUserDetails(prev => ({ ...prev, email: text }))}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Phone Number *"
              value={newUserDetails.phoneNumber}
              onChangeText={(text) => setNewUserDetails(prev => ({ ...prev, phoneNumber: text }))}
              keyboardType="phone-pad"
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Account Number *"
              value={newUserDetails.accountNumber}
              onChangeText={(text) => setNewUserDetails(prev => ({ ...prev, accountNumber: text }))}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Amount Paid *"
              value={newUserDetails.amount}
              onChangeText={(text) => setNewUserDetails(prev => ({ ...prev, amount: text }))}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Transaction ID"
              value={newUserDetails.transactionId}
              onChangeText={(text) => setNewUserDetails(prev => ({ ...prev, transactionId: text }))}
              placeholderTextColor="#999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setAddModalVisible(false)}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.updateButton]}
                onPress={addNewPayment}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.updateButtonText}>Add Payment</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: Math.min(12, screenWidth * 0.03),
  },
  errorTitle: {
    fontSize: Math.min(20, screenWidth * 0.05),
    fontWeight: 'bold',
    color: '#dc3545',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorText: {
    fontSize: Math.min(16, screenWidth * 0.04),
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 22,
  },
  errorHelp: {
    fontSize: Math.min(14, screenWidth * 0.035),
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  instructions: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  instructionsTitle: {
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  instruction: {
    fontSize: Math.min(14, screenWidth * 0.035),
    color: '#666',
    marginBottom: 4,
    lineHeight: 20,
  },
  linkButton: {
    backgroundColor: '#0075ff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  linkButtonText: {
    color: '#fff',
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
  },
  title: {
  fontSize: Math.min(20, screenWidth * 0.05),
  fontWeight: 'bold',
  color: '#333',
  textAlign: 'center',
  marginBottom: 8,
  marginTop: 40, // Add this to push it down
},
  subtitle: {
    fontSize: Math.min(14, screenWidth * 0.035),
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
     marginTop: 100, // Add this to push it down
  },
loginForm: {
  backgroundColor: 'rgba(59, 130, 246, 0.15)', // Blue tint glass
  padding: 25,
  borderRadius: 20,
  
  shadowColor: '#1e40af',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.25,
  shadowRadius: 16,
  elevation: 12,
  
  borderWidth: 1,
  borderColor: 'rgba(243, 41, 5, 0.97)',
  
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  
  overflow: 'hidden',
},
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: Math.min(16, screenWidth * 0.04),
    color: '#333',
  },
  loginButton: {
    backgroundColor: '#0075ff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  addButton: {
    backgroundColor: '#28a745',
    padding: Math.min(8, screenWidth * 0.02),
    borderRadius: 6,
    minWidth: Math.min(70, screenWidth * 0.18),
  },
  addButtonText: {
    color: '#fff',
    fontSize: Math.min(11, screenWidth * 0.028),
    fontWeight: '600',
    textAlign: 'center',
  },
  refreshButton: {
    backgroundColor: '#17a2b8',
    padding: Math.min(8, screenWidth * 0.02),
    borderRadius: 6,
    minWidth: Math.min(70, screenWidth * 0.18),
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: Math.min(11, screenWidth * 0.028),
    fontWeight: '600',
    textAlign: 'center',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    padding: Math.min(8, screenWidth * 0.02),
    borderRadius: 6,
    minWidth: Math.min(70, screenWidth * 0.18),
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: Math.min(11, screenWidth * 0.028),
    fontWeight: '600',
    textAlign: 'center',
  },
  // Stats Row - Single line
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
    color: '#0075ff',
  },
  statLabel: {
    fontSize: Math.min(10, screenWidth * 0.025),
    color: '#666',
    marginTop: 2,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    padding: Math.min(8, screenWidth * 0.02),
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#0075ff',
  },
  tabText: {
    fontSize: Math.min(12, screenWidth * 0.03),
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  activeTabText: {
    color: '#fff',
  },
  searchContainer: {
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: Math.min(14, screenWidth * 0.035),
    color: '#333',
    minHeight: 40,
  },
  clearSearchButton: {
    position: 'absolute',
    right: 10,
    padding: 4,
  },
  clearSearchText: {
    color: '#999',
    fontSize: Math.min(14, screenWidth * 0.035),
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  loader: {
    marginTop: 50,
  },
  listContent: {
    paddingBottom: 20,
  },
  paymentCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  incompleteCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#dc3545',
    backgroundColor: '#fff8f8',
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: Math.min(16, screenWidth * 0.04),
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    minWidth: Math.min(70, screenWidth * 0.18),
  },
  statusBadgeText: {
    fontSize: Math.min(10, screenWidth * 0.025),
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'capitalize',
    textAlign: 'center',
  },
  paymentDetails: {
    marginBottom: 10,
  },
  detailText: {
    fontSize: Math.min(12, screenWidth * 0.03),
    color: '#555',
    marginBottom: 4,
    lineHeight: 16,
  },
  label: {
    fontWeight: '600',
    color: '#333',
  },
  highlightText: {
    fontWeight: 'bold',
    color: '#0075ff',
  },
  amountText: {
    fontWeight: 'bold',
    color: '#28a745',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 6,
  },
  editButton: {
    backgroundColor: '#0075ff',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  editButtonText: {
    color: '#fff',
    fontSize: Math.min(12, screenWidth * 0.03),
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 30,
  },
  emptyStateText: {
    fontSize: Math.min(14, screenWidth * 0.035),
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  addFirstButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 6,
  },
  addFirstButtonText: {
    color: '#fff',
    fontSize: Math.min(12, screenWidth * 0.03),
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: Math.min(18, screenWidth * 0.045),
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    fontSize: Math.min(14, screenWidth * 0.035),
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#6c757d',
  },
  updateButton: {
    backgroundColor: '#0075ff',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: Math.min(14, screenWidth * 0.035),
  },
  updateButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: Math.min(14, screenWidth * 0.035),
  },
});