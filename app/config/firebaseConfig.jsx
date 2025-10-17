// app/config/firebaseConfig.js - UPDATED WITH EXIT FUNCTION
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

// Activity Tracking - Single consolidated version
let currentUser = null;

const initializeUserTracking = async () => {
  try {
    const user = auth.currentUser;
    if (user) {
      currentUser = user;
      return user;
    }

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

const calculateEngagementPoints = (activityType, duration) => {
  const points = {
    'search': Math.min(duration * 2, 10),
    'course_creation': 8,
    'ai_session': Math.min(duration * 1.5, 12),
    'exam_completion': 20,
    'exam_attempt': 5,
    'study_session': Math.min(duration * 0.5, 15),
    'navigation': 1,
    'question_attempt': 2,
    'exam_start': 3,
    'profile_update': 4,
    'exam_exit': 2 // ✅ ADDED FOR EXIT FUNCTION
  };
  return points[activityType] || 2;
};

// Main activity recording function
export const recordActivity = async (activityType, duration = 0, details = {}) => {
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
      engagementPoints: calculateEngagementPoints(activityType, duration)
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

// Specialized activity functions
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
  },

  // ✅ ADD THE MISSING EXIT FUNCTION
  exit: (currentQuestion, score, totalQuestions, duration) => {
    return recordActivity('exam_exit', duration, {
      currentQuestion: currentQuestion + 1,
      totalQuestions,
      score,
      progress: `${currentQuestion + 1}/${totalQuestions}`,
      percentage: ((currentQuestion + 1) / totalQuestions * 100).toFixed(2),
      examType: 'driving_theory_test'
    });
  }
};

export const trackCourseActivity = {
  search: (query, resultLength) => {
    return recordActivity('search', 0, { 
      query: query?.substring(0, 100),
      resultLength 
    });
  },
  
  create: (topic, topicsGenerated, topicsSelected = []) => {
    return recordActivity('course_creation', 0, {
      topic: topic?.substring(0, 100),
      topicsGenerated,
      topicsSelected: topicsSelected.length,
      selectedTopics: topicsSelected
    });
  },
  
  aiSession: (duration, topic) => {
    return recordActivity('ai_session', duration, { 
      topic: topic?.substring(0, 100)
    });
  }
};

export const trackStudyActivity = {
  start: (topic, duration) => {
    return recordActivity('study_session', duration, { 
      topic: topic?.substring(0, 100)
    });
  },
  
  navigation: (screenName) => {
    return recordActivity('navigation', 0, { 
      screen: screenName 
    });
  },
  
  profileUpdate: (fieldUpdated) => {
    return recordActivity('profile_update', 0, { 
      fieldUpdated 
    });
  }
};

// Update user function
export const updateCurrentUser = (user) => {
  currentUser = user;
};

// Initialize
initializeUserTracking();

export default app;