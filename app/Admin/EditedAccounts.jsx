import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

const db = getFirestore();

export default function EditedAccounts() {
  const router = useRouter();
  const [editedUsers, setEditedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch users with edited account numbers
  const fetchEditedAccounts = async () => {
    setLoading(true);
    try {
      const paymentsRef = collection(db, 'payments');
      const editedQuery = query(
        paymentsRef,
        where('accountNumber', '!=', ''),
        where('fullName', '!=', '')
      );
      
      const querySnapshot = await getDocs(editedQuery);
      const users = [];
      
      querySnapshot.forEach((doc) => {
        const userData = doc.data();
        // Only include users who have both account number and full name
        if (userData.accountNumber && userData.fullName) {
          users.push({
            id: doc.id,
            ...userData
          });
        }
      });
      
      setEditedUsers(users);
    } catch (error) {
      console.error('Error fetching edited accounts:', error);
      Alert.alert('Error', 'Failed to fetch edited accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEditedAccounts();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edited Accounts</Text>
        <View style={styles.headerSpacer} />
      </View>

      <Text style={styles.subtitle}>
        Users with corrected account numbers ({editedUsers.length})
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0075ff" style={styles.loader} />
      ) : editedUsers.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No edited accounts found</Text>
          <Text style={styles.emptyStateSubtext}>
            Accounts edited by admin will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={editedUsers}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.accountCard}>
              <View style={styles.accountHeader}>
                <Text style={styles.userName}>{item.fullName}</Text>
                <Text style={styles.amount}>KSh {item.amount || 'N/A'}</Text>
              </View>
              
              <View style={styles.accountDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Account Number:</Text>
                  <Text style={styles.detailValue}>{item.accountNumber}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{item.email}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, styles.statusPaid]}>
                    {item.status || 'paid'}
                  </Text>
                </View>
                
                {item.timestamp && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Last Updated:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(item.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#0075ff',
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    flex: 1,
  },
  headerSpacer: {
    width: 60,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  loader: {
    marginTop: 50,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  accountCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  accountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
  accountDetails: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '400',
  },
  statusPaid: {
    color: '#28a745',
    fontWeight: '600',
  },
});
