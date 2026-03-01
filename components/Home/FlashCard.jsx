import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Dimensions, Alert, ActivityIndicator, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import { LinearGradient } from 'expo-linear-gradient';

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
    name: "Test Exams",
    image: require("../../assets/images/exams.jpg")
  },
  {
    name: "General Question and Answers",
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
    } else if (optionName === "Test Exams") {
      if (loading) return;
      
      const hasPaid = await checkPaymentStatus();
      
      if (hasPaid) {
        router.push('/Questions');
      } else {
        router.push('/Pay');
      }
    } else if (optionName === "General Question and Answers") {
      router.push('/Revision');
    }
  };

  return (
    <LinearGradient
      colors={['#c98b8b', '#3895d3', '#000000']}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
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
                  resizeMode="cover"
                />
              </View>
              <Text style={styles.optionText}>{option.name}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // ✅ FULL-WIDTH LOGIC:
    width: Platform.OS === "web" ? '100vw' : '100%',
    marginLeft: Platform.OS === "web" ? 'calc(-50vw + 50%)' : 0,
    left: Platform.OS === "web" ? 0 : 'auto',
    right: Platform.OS === "web" ? 0 : 'auto',
    position: Platform.OS === "web" ? 'relative' : 'static',
    alignSelf: "stretch",
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#ffffff', // ✅ CHANGED: White text for better contrast on gradient
    marginVertical: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  optionsContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  optionButton: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)', // ✅ ADDED: Semi-transparent background
    borderColor: 'rgba(255, 255, 255, 0.2)', // ✅ CHANGED: Lighter border
    backdropFilter: 'blur(10px)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  optionImage: {
    width: '100%',
    height: '100%',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#ffffff', // ✅ CHANGED: White text for better contrast
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#ffffff', // ✅ CHANGED: White text for better contrast
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});