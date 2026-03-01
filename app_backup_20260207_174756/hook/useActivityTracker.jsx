// app/config/firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
export const auth = getAuth(app);
export const db = getFirestore(app);

// Activity Tracking Functions - Available globally
let currentUser = null;

// Initialize user tracking
const initializeUserTracking = async () => {
  try {
    // First try to get from Firebase Auth
    const user = auth.currentUser;
    if (user) {
      currentUser = user;
      return user;
    }

    // If no auth user, try to get from AsyncStorage (fallback)
    const userEmail = await AsyncStorage.getItem('userEmail');
    const lastUser = await AsyncStorage.getItem('lastLoggedInUser');
    
    if (userEmail || lastUser) {
      currentUser = {
        email: userEmail || lastUser,
        uid: `fallback_${userEmail || lastUser}`
      };
      return currentUser;
    }

    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Calculate engagement points
const calculateEngagementPoints = (activityType, duration) => {
  switch (activityType) {
    case 'search':
      return Math.min(duration * 2, 10);
    case 'course_creation':
      return 8;
    case 'ai_session':
      return Math.min(duration * 1.5, 12);
    case 'exam_completion':
      return 20;
    case 'exam_attempt':
      return 5;
    case 'study_session':
      return Math.min(duration * 0.5, 15);
    case 'navigation':
      return 1;
    case 'question_attempt':
      return 2;
    case 'exam_start':
      return 3;
    case 'profile_update':
      return 4;
    default:
      return 2;
  }
};

// Main activity recording function
export const recordActivity = async (activityType, duration = 0, details = {}) => {
  // Ensure user is initialized
  if (!currentUser) {
    await initializeUserTracking();
  }

  if (!currentUser) {
    console.log('❌ No user found for activity tracking');
    return false;
  }

  try {
    const activityData = {
      userEmail: currentUser.email,
      activityType: activityType,
      duration: duration,
      details: details,
      timestamp: new Date().toISOString(),
      engagementPoints: calculateEngagementPoints(activityType, duration),
      date: new Date().toLocaleDateString('en-US'),
      time: new Date().toLocaleTimeString('en-US')
    };

    console.log('📝 Recording activity:', activityType, activityData);
    
    await addDoc(collection(db, 'userActivities'), activityData);
    console.log('✅ Activity recorded successfully:', activityType);
    
    return true;
  } catch (error) {
    console.error('❌ Error recording activity:', error);
    return false;
  }
};

// Specialized activity functions for common actions
export const trackExamActivity = {
  start: (examType = 'driving_theory_test') => {
    return recordActivity('exam_start', 0, { examType });
  },
  
  attempt: (questionIndex, selectedAnswer, isCorrect, timeSpent) => {
    return recordActivity('question_attempt', 0, {
      questionIndex,
      selectedAnswer: selectedAnswer?.substring(0, 50),
      isCorrect,
      timeSpent
    });
  },
  
  complete: (score, totalQuestions, duration, passed) => {
    return recordActivity('exam_completion', duration, {
      score,
      totalQuestions,
      percentage: ((score / totalQuestions) * 100).toFixed(2),
      passed,
      examType: 'driving_theory_test'
    });
  }
};

export const trackCourseActivity = {
  search: (query, resultLength) => {
    return recordActivity('search', 0, { query, resultLength });
  },
  
  create: (topic, topicsGenerated, topicsSelected = []) => {
    return recordActivity('course_creation', 0, {
      topic,
      topicsGenerated,
      topicsSelected: topicsSelected.length,
      selectedTopics: topicsSelected
    });
  },
  
  aiSession: (duration, topic) => {
    return recordActivity('ai_session', duration, { topic });
  }
};

export const trackStudyActivity = {
  start: (topic, duration) => {
    return recordActivity('study_session', duration, { topic });
  },
  
  navigation: (screenName) => {
    return recordActivity('navigation', 0, { screen: screenName });
  },
  
  profileUpdate: (fieldUpdated) => {
    return recordActivity('profile_update', 0, { fieldUpdated });
  }
};

// Session timer function
export const startSessionTimer = (activityType) => {
  const startTime = Date.now();
  
  return () => {
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 60000); // Convert to minutes
    recordActivity(activityType, duration);
  };
};

// Update user function (call this when user logs in or changes)
export const updateCurrentUser = (user) => {
  currentUser = user;
};

// Initialize user tracking when module loads
initializeUserTracking();

export default app;