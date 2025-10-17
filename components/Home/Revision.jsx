import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const RevisionScreen = () => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [examCompleted, setExamCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // Navigation function to FlashCard screen
  const handleCreateCourse = () => {
    if (router) {
      router.push("/FlashCard");
    }
  };

  // Complete list of 42 driving test questions and answers
  const allQuestions = [
    {
      id: 1,
      question: "What does a red traffic light mean?",
      options: ["Stop", "Proceed with caution", "Speed up", "Turn left"],
      correctAnswer: "Stop",
      explanation: "A red traffic light means you must come to a complete stop before the intersection.",
      category: "traffic_lights"
    },
    {
      id: 2,
      question: "What is the speed limit in residential areas?",
      options: ["25 mph", "35 mph", "45 mph", "55 mph"],
      correctAnswer: "25 mph",
      explanation: "The speed limit in residential areas is typically 25 mph for safety.",
      category: "speed_limits"
    },
    // ... rest of your questions array (I've included the first 2 for brevity)
    // You should keep all 42 questions here
  ];

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);
      
      const userEmail = await AsyncStorage.getItem('userEmail');
      setCurrentUser(userEmail ? { email: userEmail } : null);

      if (userEmail) {
        const isCompleted = await checkExamCompleted(userEmail);
        
        if (!isCompleted) {
          showToast('You need to complete all questions before accessing the revision page.');
          setTimeout(() => {
            router.back();
          }, 3000);
        } else {
          setExamCompleted(true);
          setQuestions(allQuestions);
        }
      } else {
        showToast('User not authenticated. Please login again.');
        router.push('/login');
      }
    } catch (error) {
      console.error('Initialization error:', error);
      showToast('Error initializing revision screen');
    } finally {
      setLoading(false);
    }
  };

  const checkExamCompleted = async (email) => {
    try {
      const key = `UserHistory_${email}`;
      const storedData = await AsyncStorage.getItem(key);
      
      if (storedData) {
        const userData = JSON.parse(storedData);
        return userData.isExamCompleted || false;
      }
      return false;
    } catch (error) {
      console.error('Error checking exam completion:', error);
      return false;
    }
  };

  const showToast = (message) => {
    Alert.alert('Info', message);
  };

  const filteredQuestions = questions.filter(q => {
    const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory;
    const matchesSearch = q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         q.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'traffic_lights', name: 'Traffic Lights' },
    { id: 'speed_limits', name: 'Speed Limits' },
    { id: 'road_signs', name: 'Road Signs' },
    { id: 'road_markings', name: 'Road Markings' },
    { id: 'parking', name: 'Parking' },
    { id: 'turning', name: 'Turning' },
    { id: 'safe_driving', name: 'Safe Driving' },
    { id: 'weather', name: 'Weather' },
    { id: 'emergency', name: 'Emergency' }
  ];

  const openQuestionModal = (question) => {
    setSelectedQuestion(question);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedQuestion(null);
  };

  // Add a button to navigate to FlashCard in your UI
  const renderFlashCardButton = () => (
    <TouchableOpacity 
      style={styles.flashCardButton}
      onPress={handleCreateCourse}
    >
      <Ionicons name="flash" size={20} color="white" />
      <Text style={styles.flashCardButtonText}>Flash Cards</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading Revision Materials...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!examCompleted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Ionicons name="warning" size={64} color="#ff4444" />
          <Text style={styles.messageText}>
            You need to complete all questions before accessing the revision page.
          </Text>
          <Text style={styles.redirectText}>
            Redirecting back...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>📚 Driving Test Revision</Text>
        <Text style={styles.subtitle}>42 Questions & Answers</Text>
        {renderFlashCardButton()}
      </View>

      {/* Rest of your existing UI remains the same */}
      {/* Search and Filter */}
      <View style={styles.controls}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search questions..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {categories.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory === category.id && styles.categoryButtonActive
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextActive
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Questions List */}
      <ScrollView 
        style={styles.questionsContainer}
        showsVerticalScrollIndicator={false}
      >
        {filteredQuestions.map((question, index) => (
          <TouchableOpacity
            key={question.id}
            style={styles.questionCard}
            onPress={() => openQuestionModal(question)}
          >
            <View style={styles.questionHeader}>
              <Text style={styles.questionNumber}>Q{question.id}</Text>
              <Text style={styles.questionCategory}>{question.category.replace('_', ' ')}</Text>
            </View>
            <Text style={styles.questionText}>{question.question}</Text>
            <View style={styles.answerPreview}>
              <Text style={styles.answerLabel}>Correct Answer:</Text>
              <Text style={styles.answerText}>{question.correctAnswer}</Text>
            </View>
            <View style={styles.moreInfo}>
              <Text style={styles.moreInfoText}>Tap to view details</Text>
              <Ionicons name="chevron-forward" size={16} color="#007AFF" />
            </View>
          </TouchableOpacity>
        ))}
        
        {filteredQuestions.length === 0 && (
          <View style={styles.noResults}>
            <Ionicons name="search-off" size={48} color="#666" />
            <Text style={styles.noResultsText}>No questions found</Text>
            <Text style={styles.noResultsSubtext}>Try adjusting your search or filter</Text>
          </View>
        )}
      </ScrollView>

      {/* Question Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedQuestion && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Question {selectedQuestion.id}</Text>
                  <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalBody}>
                  <Text style={styles.modalQuestion}>{selectedQuestion.question}</Text>
                  
                  <View style={styles.optionsContainer}>
                    {selectedQuestion.options.map((option, index) => (
                      <View
                        key={index}
                        style={[
                          styles.option,
                          option === selectedQuestion.correctAnswer && styles.correctOption
                        ]}
                      >
                        <Text style={[
                          styles.optionText,
                          option === selectedQuestion.correctAnswer && styles.correctOptionText
                        ]}>
                          {String.fromCharCode(65 + index)}. {option}
                        </Text>
                        {option === selectedQuestion.correctAnswer && (
                          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                        )}
                      </View>
                    ))}
                  </View>
                  
                  <View style={styles.explanationContainer}>
                    <Text style={styles.explanationTitle}>Explanation:</Text>
                    <Text style={styles.explanationText}>{selectedQuestion.explanation}</Text>
                  </View>
                  
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryLabel}>Category:</Text>
                    <Text style={styles.categoryValue}>
                      {selectedQuestion.category.replace('_', ' ')}
                    </Text>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    color: '#666',
  },
  messageText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#ff4444',
    marginBottom: 16,
    lineHeight: 24,
    marginTop: 16,
  },
  redirectText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 12,
  },
  flashCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  flashCardButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  // ... rest of your existing styles remain the same
  controls: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  categoryScroll: {
    marginHorizontal: -16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    marginHorizontal: 4,
  },
  categoryButtonActive: {
    backgroundColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  categoryTextActive: {
    color: 'white',
  },
  questionsContainer: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  questionCategory: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    lineHeight: 22,
    marginBottom: 12,
  },
  answerPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  answerLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 6,
  },
  answerText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  moreInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
  },
  moreInfoText: {
    fontSize: 12,
    color: '#007AFF',
  },
  noResults: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  noResultsText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalQuestion: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    lineHeight: 24,
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  correctOption: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4CAF50',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  correctOptionText: {
    color: '#2e7d32',
    fontWeight: '500',
  },
  explanationContainer: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1565c0',
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginRight: 8,
  },
  categoryValue: {
    fontSize: 14,
    color: '#333',
    textTransform: 'capitalize',
  },
});

export default RevisionScreen;