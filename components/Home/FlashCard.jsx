import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';

const auth = getAuth();
const db = getFirestore();
const { width } = Dimensions.get('window');

const flashcardOptions = [
  {
    name: "Courses We Offer", 
    image: require("../../assets/images/cose.jpg")
  },
  {
    name: "Revision Paper",
    image: require("../../assets/images/free07.jpg")
  },
  {
    name: "Let's Do Exams",
    image: require("../../assets/images/exams.jpg")
  },
  {
    name: "Revision For The Questions",
    image: require("../../assets/images/roads.jpg")
  }
];

export default function Flashcard() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = auth.currentUser;
    setUser(currentUser);
  }, []);

  const checkPaymentStatus = async () => {
    try {
      setLoading(true);
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
        Alert.alert('Login Required', 'Please log in to access questions.');
        return false;
      }

      const paymentsRef = collection(db, 'payments');
      const paymentQuery = query(
        paymentsRef, 
        where('email', '==', currentUser.email),
        where('status', 'in', ['success', 'completed', 'paid'])
      );
      
      const querySnapshot = await getDocs(paymentQuery);
      return !querySnapshot.empty;
      
    } catch (error) {
      console.error('Error checking payment status:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleOptionPress = async (optionName) => {
    if (optionName === "Courses We Offer") {
      router.push('/Courses');
    } else if (optionName === "Revision Paper") {
      router.push('/PaperRevision');
    } else if (optionName === "Let's Do Exams") {
      if (loading) return;
      
      const hasPaid = await checkPaymentStatus();
      
      if (hasPaid) {
        router.push('/Question');
      } else {
        router.push('/Pay');
      }
    } else if (optionName === "Revision For The Questions") {
      router.push('/Revision');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Study Materials</Text>
      
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0075ff" />
          <Text style={styles.loadingText}>Checking payment status...</Text>
        </View>
      )}
      
      <ScrollView 
        style={styles.optionsContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {flashcardOptions.map((option, index) => (
          <TouchableOpacity 
            key={index}
            style={[
              styles.optionButton,
              loading && styles.disabledButton
            ]}
            onPress={() => handleOptionPress(option.name)}
            disabled={loading}
          >
            <View style={styles.buttonContent}>
              <View style={styles.imageContainer}>
                <Image 
                  source={option.image} 
                  style={styles.optionImage} 
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.optionText}>{option.name}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#002D04',
    marginVertical: 20,
  },
  optionsContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  optionButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonContent: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  imageContainer: {
    width: '100%',
    height: 150,
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  optionImage: {
    width: '100%',
    height: '100%',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#002D04',
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});

