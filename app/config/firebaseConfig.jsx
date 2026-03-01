// config/firebaseConfig.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc } from 'firebase/firestore';   // (unchanged)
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

// ✅ Initialize Firebase safely (avoids duplicate-app error)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// ✅ Initialize Auth with AsyncStorage persistence
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  console.log('Auth already initialized, using getAuth');
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);

// ======================
// USER & ACTIVITY TRACKING - ENHANCED DEBUGGING (no logic change)
// ======================

// Get current user dynamically every time
const getCurrentUser = async () => {
  try {
    const user = auth.currentUser;
    if (user) {
      console.log('✅ Current user from Firebase Auth:', user.email);
      return user;
    }

    console.log('⚠️ No user in Firebase Auth, checking AsyncStorage...');
    const userEmail = await AsyncStorage.getItem('userEmail');
    const lastUser = await AsyncStorage.getItem('lastLoggedInUser');

    if (userEmail || lastUser) {
      const email = userEmail || lastUser;
      console.log('✅ Current user from AsyncStorage:', email);
      return {
        email: email,
        uid: `fallback_${email}`
      };
    }

    console.log('❌ No user found anywhere');
    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Helper function for engagement points (unchanged)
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
    'exam_exit': 2
  };
  return points[activityType] || 2;
};

// ✅ Centralized activity recorder – LOGGING ENHANCED (logic unchanged)
export const recordActivity = async (activityType, duration = 0, details = {}) => {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.log('❌ No user found for activity tracking');
      return false;
    }

    const activityData = {
      userEmail: currentUser.email,
      activityType,
      duration,
      details,
      timestamp: new Date().toISOString(),
      engagementPoints: calculateEngagementPoints(activityType, duration)
    };

    console.log('📝 Recording activity for:', currentUser.email, '- Type:', activityType);
    const docRef = await addDoc(collection(db, 'userActivities'), activityData);  // unchanged
    console.log('✅ Activity recorded successfully, document ID:', docRef.id);   // 🔧 ADDED: log the auto‑generated ID

    return true;
  } catch (error) {
    // 🔧 ENHANCED ERROR LOGGING – helps pinpoint the real cause
    console.error('❌ Error recording activity:', {
      code: error.code,
      message: error.message,
      stack: error.stack,
      activityType,
      details
    });

    // 🔧 ADDED: specific warning for "already exists" error
    if (error.code === 'already-exists') {
      console.warn(
        '⚠️ "Document already exists" error caught. This indicates that somewhere ' +
        'else in your codebase you are using setDoc/updateDoc with a fixed ID. ' +
        'Please search your project for "userActivities" and check for any ' +
        'usage of setDoc or doc(db, "userActivities", <fixedId>).'
      );
    }

    return false;
  }
};

// ======================
// Specialized Trackers (completely unchanged)
// ======================
export const trackExamActivity = {
  start: (examType = 'driving_theory_test') => recordActivity('exam_start', 0, { examType }),

  attempt: (questionIndex, selectedAnswer, isCorrect, timeSpent) =>
    recordActivity('question_attempt', 0, {
      questionIndex,
      selectedAnswer: selectedAnswer?.substring(0, 50),
      isCorrect,
      timeSpent
    }),

  complete: (score, totalQuestions, duration, passed) =>
    recordActivity('exam_completion', duration, {
      score,
      totalQuestions,
      percentage: ((score / totalQuestions) * 100).toFixed(2),
      passed,
      examType: 'driving_theory_test'
    }),

  exit: (currentQuestion, score, totalQuestions, duration) =>
    recordActivity('exam_exit', duration, {
      currentQuestion: currentQuestion + 1,
      totalQuestions,
      score,
      progress: `${currentQuestion + 1}/${totalQuestions}`,
      percentage: (((currentQuestion + 1) / totalQuestions) * 100).toFixed(2),
      examType: 'driving_theory_test'
    })
};

export const trackCourseActivity = {
  search: (query, resultLength) =>
    recordActivity('search', 0, { query: query?.substring(0, 100), resultLength }),

  create: (topic, topicsGenerated, topicsSelected = []) =>
    recordActivity('course_creation', 0, {
      topic: topic?.substring(0, 100),
      topicsGenerated,
      topicsSelected: topicsSelected.length,
      selectedTopics: topicsSelected
    }),

  aiSession: (duration, topic) =>
    recordActivity('ai_session', duration, { topic: topic?.substring(0, 100) })
};

export const trackStudyActivity = {
  start: (topic, duration) =>
    recordActivity('study_session', duration, { topic: topic?.substring(0, 100) }),

  navigation: (screenName) =>
    recordActivity('navigation', 0, { screen: screenName }),

  profileUpdate: (fieldUpdated) =>
    recordActivity('profile_update', 0, { fieldUpdated })
};

// ======================
// User Management Functions (unchanged)
// ======================
export const setCurrentUser = async (user) => {
  try {
    if (user && user.email) {
      console.log('👤 Setting current user:', user.email);
      await AsyncStorage.setItem('userEmail', user.email);
      await AsyncStorage.setItem('lastLoggedInUser', user.email);
      console.log('✅ User stored in AsyncStorage');
    }
  } catch (error) {
    console.error('Error setting current user:', error);
  }
};

export const clearCurrentUser = async () => {
  try {
    console.log('👤 Clearing current user');
    await AsyncStorage.removeItem('userEmail');
    console.log('✅ User cleared from AsyncStorage');
  } catch (error) {
    console.error('Error clearing current user:', error);
  }
};

// Debug function (unchanged)
export const debugCurrentUser = async () => {
  try {
    const authUser = auth.currentUser;
    const userEmail = await AsyncStorage.getItem('userEmail');
    const lastUser = await AsyncStorage.getItem('lastLoggedInUser');

    console.log('🔍 DEBUG User Info:');
    console.log('  Firebase Auth User:', authUser ? authUser.email : 'NO USER');
    console.log('  AsyncStorage userEmail:', userEmail);
    console.log('  AsyncStorage lastLoggedInUser:', lastUser);

    return {
      authUser: authUser ? authUser.email : null,
      storageEmail: userEmail,
      lastUser: lastUser
    };
  } catch (error) {
    console.error('Debug error:', error);
    return null;
  }
};

// Auth state listener (unchanged)
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('👤 Auth state changed - User logged in:', user.email);
    AsyncStorage.setItem('userEmail', user.email);
    AsyncStorage.setItem('lastLoggedInUser', user.email);
  } else {
    console.log('👤 Auth state changed - User logged out');
  }
});

export default app;