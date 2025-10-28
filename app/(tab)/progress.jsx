// app/tabs/progress.js
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from "react-native"
import React, { useState, useEffect } from "react"
import { useRouter, useFocusEffect } from 'expo-router';
import { doc, getDoc, collection, query, where, getDocs, orderBy, onSnapshot, updateDoc, addDoc, setDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, auth } from '../config/firebaseConfig';

// Enhanced Activity Tracking Hook
export const useActivityTracking = () => {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          setCurrentUser(user);
          return user;
        }

        const userEmail = await AsyncStorage.getItem('userEmail');
        const lastUser = await AsyncStorage.getItem('lastLoggedInUser');
        
        if (userEmail || lastUser) {
          const fallbackUser = { 
            email: userEmail || lastUser, 
            uid: `fallback_${userEmail || lastUser}` 
          };
          setCurrentUser(fallbackUser);
          return fallbackUser;
        }
        return null;
      } catch (error) {
        console.error('Error getting current user:', error);
        return null;
      }
    };

    getCurrentUser();
  }, []);

  const trackActivity = async (activityType, duration = 0, details = {}) => {
    if (!currentUser) {
      console.log('❌ No user for activity tracking');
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

      await addDoc(collection(db, 'userActivities'), activityData);
      console.log('✅ Activity tracked:', activityType);
      return true;
    } catch (error) {
      console.error('❌ Error tracking activity:', error);
      return false;
    }
  };

  return { trackActivity, currentUser };
};

// Helper function for engagement points
const calculateEngagementPoints = (activityType, duration) => {
  switch (activityType) {
    case 'search': return Math.min(duration * 2, 10);
    case 'course_creation': return 8;
    case 'ai_session': return Math.min(duration * 1.5, 12);
    case 'exam_completion': return 20;
    case 'exam_attempt': return 5;
    case 'study_session': return Math.min(duration * 0.5, 15);
    case 'navigation': return 1;
    default: return 2;
  }
};

export default function Progress() {
  const [userProgress, setUserProgress] = useState(null);
  const [dailyHistory, setDailyHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [userName, setUserName] = useState('');
  const [userActivities, setUserActivities] = useState([]);
  const [engagementScore, setEngagementScore] = useState(0);
  const [studyTime, setStudyTime] = useState(0);
  const [searchCount, setSearchCount] = useState(0);
  const [courseCreationCount, setCourseCreationCount] = useState(0);
  const [examAttempts, setExamAttempts] = useState(0);
  const [aiSessions, setAiSessions] = useState(0);
  const [lastActivity, setLastActivity] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [liveExamPerformance, setLiveExamPerformance] = useState(null);
  const [recentQuestionResults, setRecentQuestionResults] = useState([]);
  const [debugInfo, setDebugInfo] = useState({});
  const [has80Percent, setHas80Percent] = useState(false);
  const router = useRouter();

  // Enhanced navigation with activity tracking
  const handleTakeExam = async () => {
    console.log('🎯 Navigating to pay page for exam access');
    try {
      // Track navigation activity
      await trackNavigationActivity('exam_navigation');
      router.push('/(tabs)/pay');
    } catch (error) {
      console.error('❌ Navigation error in handleTakeExam:', error);
      Alert.alert('Navigation Error', 'Failed to navigate to exam page');
    }
  };

  const handleCreateCourse = async () => {
    console.log('📚 Navigating to add course page');
    try {
      // Track navigation activity
      await trackNavigationActivity('course_creation_navigation');
      router.push('/(tabs)/addcourse');
    } catch (error) {
      console.error('❌ Navigation error in handleCreateCourse:', error);
      Alert.alert('Navigation Error', 'Failed to navigate to course creation page');
    }
  };

  // Exit to Flashcard function
  const handleProgress = () => {
    if (router) {
        router.push("/FlashCard");
    }
  };

  // Enhanced activity tracking functions
  const trackNavigationActivity = async (destination) => {
    if (!currentUser?.email) return;
    
    try {
      await addDoc(collection(db, 'userActivities'), {
        userEmail: currentUser.email,
        activityType: 'navigation',
        duration: 0,
        details: { destination },
        timestamp: new Date().toISOString(),
        engagementPoints: 1
      });
      console.log('✅ Navigation activity tracked:', destination);
    } catch (error) {
      console.error('❌ Error tracking navigation:', error);
    }
  };

  const trackStudyActivity = async (activityType, duration, details = {}) => {
    if (!currentUser?.email) return;
    
    try {
      await addDoc(collection(db, 'userActivities'), {
        userEmail: currentUser.email,
        activityType,
        duration,
        details,
        timestamp: new Date().toISOString(),
        engagementPoints: calculateEngagementPoints(activityType, duration)
      });
      console.log('✅ Study activity tracked:', activityType);
    } catch (error) {
      console.error('❌ Error tracking study activity:', error);
    }
  };

  // Real-time 80% exam performance check
  useEffect(() => {
    const check80PercentPerformance = () => {
      const hasHighScore = dailyHistory.some(exam => {
        const percentage = (exam.score / 42) * 100;
        return percentage >= 80 && !exam.test;
      });
      setHas80Percent(hasHighScore);
      console.log('🎯 80% Performance Check:', hasHighScore ? 'QUALIFIED FOR NTSA BOOKING' : 'NOT QUALIFIED');
    };

    check80PercentPerformance();
  }, [dailyHistory]);

  // Debug monitoring
  useEffect(() => {
    const debugData = {
      totalActivities: userActivities.length,
      lastActivity: lastActivity?.timestamp,
      engagementScore,
      studyTime,
      searchCount,
      courseCreationCount,
      examAttempts,
      aiSessions,
      has80Percent,
      lastUpdate: new Date().toLocaleTimeString()
    };
    setDebugInfo(debugData);
    console.log('🔄 Real-time Update:', debugData);
  }, [userActivities, engagementScore, studyTime, searchCount, courseCreationCount, examAttempts, aiSessions, has80Percent]);

  // Get current user from Firebase Auth or AsyncStorage
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          console.log('👤 User from auth:', user.email);
          setCurrentUser(user);
          const nameFromEmail = user.email.split('@')[0];
          setUserName(nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1));
          return user;
        }

        const userEmail = await AsyncStorage.getItem('userEmail');
        const lastUser = await AsyncStorage.getItem('lastLoggedInUser');
        
        if (userEmail || lastUser) {
          const email = userEmail || lastUser;
          const fallbackUser = { 
            email: email, 
            uid: `fallback_${email}` 
          };
          console.log('👤 User from storage:', email);
          setCurrentUser(fallbackUser);
          const nameFromEmail = email.split('@')[0];
          setUserName(nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1));
          return fallbackUser;
        }

        console.log('❌ No user found');
        return null;
      } catch (error) {
        console.error('Error getting current user:', error);
        return null;
      }
    };

    getCurrentUser();
  }, []);

  // Reload when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (currentUser) {
        loadUserProgress(currentUser.email);
      }
    }, [currentUser])
  );

  // Set up real-time listeners when user is available - SIMPLIFIED VERSION (No indexes needed)
  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const userEmail = currentUser.email;
    console.log('🎯 Setting up simplified real-time listeners for:', userEmail);

    let unsubscribeActivities = () => {};
    let unsubscribeExams = () => {};
    let unsubscribeQuestionResults = () => {};

    const setupListeners = async () => {
      try {
        // SIMPLIFIED: Remove orderBy to avoid index requirements
        const activitiesQuery = query(
          collection(db, 'userActivities'),
          where('userEmail', '==', userEmail)
        );

        unsubscribeActivities = onSnapshot(activitiesQuery, 
          (snapshot) => {
            console.log('🔄 Activities snapshot received:', snapshot.size, 'activities');
            const activitiesData = [];
            let searchCount = 0;
            let courseCreationCount = 0;
            let aiSessions = 0;
            let totalStudyTime = 0;

            snapshot.forEach((doc) => {
              const activity = { id: doc.id, ...doc.data() };
              if (activity.userEmail === userEmail && !activity.test) {
                activitiesData.push(activity);
                
                if (activity.activityType === 'search') {
                  searchCount++;
                  totalStudyTime += Math.max(activity.duration || 4, 4);
                } else if (activity.activityType === 'course_creation') {
                  courseCreationCount++;
                  totalStudyTime += 10;
                } else if (activity.activityType === 'ai_session') {
                  aiSessions++;
                  totalStudyTime += activity.duration || 10;
                } else if (activity.activityType === 'exam_completion') {
                  totalStudyTime += activity.duration || 30;
                } else if (activity.activityType === 'exam_attempt') {
                  totalStudyTime += 2;
                } else if (activity.activityType === 'study_session') {
                  totalStudyTime += activity.duration || 0;
                }
              }
            });

            // Sort manually instead of using orderBy
            activitiesData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            setUserActivities(activitiesData);
            setSearchCount(searchCount);
            setCourseCreationCount(courseCreationCount);
            setAiSessions(aiSessions);
            setStudyTime(Math.round(totalStudyTime));
            
            if (activitiesData.length > 0) {
              setLastActivity(activitiesData[0]);
            }

            console.log('📊 Updated activity stats:', {
              searches: searchCount,
              courses: courseCreationCount,
              aiSessions: aiSessions,
              studyTime: totalStudyTime,
              totalActivities: activitiesData.length
            });

            calculateEngagementMetrics(userEmail, activitiesData);
          },
          (error) => {
            console.error('❌ Real-time activities error:', error);
          }
        );

        // SIMPLIFIED: Remove orderBy for exams
        const examsQuery = query(
          collection(db, 'exams'),
          where('userEmail', '==', userEmail)
        );

        unsubscribeExams = onSnapshot(examsQuery,
          (snapshot) => {
            console.log('🔄 Exams snapshot received:', snapshot.size, 'exams');
            const historyData = [];
            snapshot.forEach((doc) => {
              const examData = { id: doc.id, ...doc.data() };
              if (examData.userEmail === userEmail && !examData.test) {
                historyData.push(examData);
              }
            });
            
            // Sort manually
            historyData.sort((a, b) => new Date(b.completedAt || b.timestamp) - new Date(a.completedAt || a.timestamp));
            
            setDailyHistory(historyData);
            setExamAttempts(historyData.length);
            
            // Real-time 80% performance check
            const hasHighScore = historyData.some(exam => {
              const percentage = (exam.score / 42) * 100;
              return percentage >= 80 && !exam.test;
            });
            setHas80Percent(hasHighScore);
            console.log('📊 Exam history updated:', historyData.length, 'exams found, 80% qualified:', hasHighScore);
          },
          (error) => {
            console.error('❌ Real-time exams error:', error);
          }
        );

        // SIMPLIFIED: Remove orderBy for question results
        const questionResultsQuery = query(
          collection(db, 'questionResults'),
          where('userEmail', '==', userEmail)
        );

        unsubscribeQuestionResults = onSnapshot(questionResultsQuery,
          (snapshot) => {
            console.log('🔄 Question results snapshot received:', snapshot.size, 'questions');
            const questionResults = [];
            let correctCount = 0;
            let totalCount = 0;

            snapshot.forEach((doc) => {
              const result = { id: doc.id, ...doc.data() };
              if (result.userEmail === userEmail && !result.test) {
                questionResults.push(result);
                
                if (result.isCorrect) {
                  correctCount++;
                }
                totalCount++;
              }
            });

            // Sort manually
            questionResults.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            setRecentQuestionResults(questionResults.slice(0, 10));

            if (totalCount > 0) {
              const accuracy = (correctCount / totalCount) * 100;
              setLiveExamPerformance({
                totalQuestions: totalCount,
                correctAnswers: correctCount,
                accuracy: Math.round(accuracy),
                streak: calculateStreak(questionResults),
                weakAreas: identifyWeakAreas(questionResults)
              });
            }
          },
          (error) => {
            console.error('❌ Real-time question results error:', error);
          }
        );

        await loadUserProgress(userEmail);

      } catch (error) {
        console.error('❌ Error setting up listeners:', error);
        setLoading(false);
      }
    };

    setupListeners();

    return () => {
      unsubscribeActivities();
      unsubscribeExams();
      unsubscribeQuestionResults();
    };
  }, [currentUser]);

  // Manual loading fallbacks - SIMPLIFIED (No indexes needed)
  const loadActivitiesManually = async (userEmail) => {
    try {
      const q = query(
        collection(db, 'userActivities'), 
        where('userEmail', '==', userEmail)
      );
      const snapshot = await getDocs(q);
      const activitiesData = [];
      let searchCount = 0;
      let courseCreationCount = 0;
      let aiSessions = 0;
      let totalStudyTime = 0;

      snapshot.forEach((doc) => {
        const activity = { id: doc.id, ...doc.data() };
        if (activity.userEmail === userEmail && !activity.test) {
          activitiesData.push(activity);
          
          if (activity.activityType === 'search') searchCount++;
          if (activity.activityType === 'course_creation') courseCreationCount++;
          if (activity.activityType === 'ai_session') aiSessions++;
          totalStudyTime += activity.duration || 0;
        }
      });

      // Sort manually
      activitiesData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setUserActivities(activitiesData);
      setSearchCount(searchCount);
      setCourseCreationCount(courseCreationCount);
      setAiSessions(aiSessions);
      setStudyTime(Math.round(totalStudyTime));
      
      if (activitiesData.length > 0) {
        setLastActivity(activitiesData[0]);
      }
    } catch (error) {
      console.error('Error loading activities manually:', error);
    }
  };

  const loadExamsManually = async (userEmail) => {
    try {
      const q = query(
        collection(db, 'exams'), 
        where('userEmail', '==', userEmail)
      );
      const snapshot = await getDocs(q);
      const historyData = [];
      
      snapshot.forEach((doc) => {
        const examData = { id: doc.id, ...doc.data() };
        if (examData.userEmail === userEmail && !examData.test) {
          historyData.push(examData);
        }
      });

      // Sort manually
      historyData.sort((a, b) => new Date(b.completedAt || b.timestamp) - new Date(a.completedAt || a.timestamp));
      
      setDailyHistory(historyData);
      setExamAttempts(historyData.length);
      
      // Check for 80% performance
      const hasHighScore = historyData.some(exam => {
        const percentage = (exam.score / 42) * 100;
        return percentage >= 80 && !exam.test;
      });
      setHas80Percent(hasHighScore);
    } catch (error) {
      console.error('Error loading exams manually:', error);
    }
  };

  const loadQuestionResultsManually = async (userEmail) => {
    try {
      const q = query(
        collection(db, 'questionResults'), 
        where('userEmail', '==', userEmail)
      );
      const snapshot = await getDocs(q);
      const questionResults = [];
      let correctCount = 0;
      let totalCount = 0;

      snapshot.forEach((doc) => {
        const result = { id: doc.id, ...doc.data() };
        if (result.userEmail === userEmail && !result.test) {
          questionResults.push(result);
          if (result.isCorrect) correctCount++;
          totalCount++;
        }
      });

      // Sort manually
      questionResults.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      setRecentQuestionResults(questionResults.slice(0, 10));

      if (totalCount > 0) {
        const accuracy = (correctCount / totalCount) * 100;
        setLiveExamPerformance({
          totalQuestions: totalCount,
          correctAnswers: correctCount,
          accuracy: Math.round(accuracy),
          streak: calculateStreak(questionResults),
          weakAreas: identifyWeakAreas(questionResults)
        });
      }
    } catch (error) {
      console.error('Error loading question results manually:', error);
    }
  };

  // Recalculate engagement score whenever relevant data changes
  useEffect(() => {
    if (currentUser?.email) {
      calculateEngagementMetrics(currentUser.email);
    }
  }, [searchCount, courseCreationCount, aiSessions, studyTime, dailyHistory.length, currentUser]);

  // Function to calculate current streak
  const calculateStreak = (questionResults) => {
    let streak = 0;
    const sortedResults = [...questionResults]
      .filter(result => !result.test)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    for (let result of sortedResults) {
      if (result.isCorrect) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // Function to identify weak areas based on question results
  const identifyWeakAreas = (questionResults) => {
    const topicStats = {};
    
    questionResults
      .filter(result => !result.test)
      .forEach(result => {
        const topic = result.topic || 'General';
        if (!topicStats[topic]) {
          topicStats[topic] = { total: 0, correct: 0 };
        }
        topicStats[topic].total++;
        if (result.isCorrect) {
          topicStats[topic].correct++;
        }
      });

    // Return topics with less than 70% accuracy
    return Object.entries(topicStats)
      .filter(([topic, stats]) => stats.total >= 3 && (stats.correct / stats.total) * 100 < 70)
      .map(([topic, stats]) => ({
        topic,
        accuracy: Math.round((stats.correct / stats.total) * 100),
        totalQuestions: stats.total
      }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 3);
  };

  const loadUserProgress = async (userEmail) => {
    try {
      console.log('📊 Loading user progress for:', userEmail);
      const userDocRef = doc(db, 'userProgress', userEmail);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        console.log('✅ User progress found:', userData);
        setUserProgress(userData);
        if (userData.displayName) {
          setUserName(userData.displayName);
        }
        
        if (userData.engagementScore) {
          setEngagementScore(userData.engagementScore);
        }
      } else {
        console.log('📝 No user progress document found, creating new one');
        // Create initial user progress document using setDoc instead of updateDoc
        const initialProgress = {
          email: userEmail,
          displayName: userName || userEmail.split('@')[0],
          engagementScore: 5,
          totalStudyTime: 0,
          totalSearches: 0,
          totalCoursesCreated: 0,
          totalAiSessions: 0,
          totalQuestions: 0,
          score: 0,
          percentage: "0",
          hasCompletedAllQuestions: false,
          lastUpdated: new Date().toISOString(),
          lastActivity: null,
          livePerformance: null,
          weakAreas: []
        };
        
        try {
          // Use setDoc instead of updateDoc for new documents
          await setDoc(userDocRef, initialProgress);
          setUserProgress(initialProgress);
          console.log('✅ Initial user progress created');
        } catch (error) {
          console.error('❌ Error creating initial progress:', error);
          // Fallback: set local state even if Firebase fails
          setUserProgress(initialProgress);
        }
      }
    } catch (error) {
      console.error('❌ Error loading user progress:', error);
      // Create a local fallback progress object
      const fallbackProgress = {
        email: userEmail,
        displayName: userName || userEmail.split('@')[0],
        engagementScore: 5,
        totalStudyTime: 0,
        totalSearches: 0,
        totalCoursesCreated: 0,
        totalAiSessions: 0,
        totalQuestions: 0,
        score: 0,
        percentage: "0",
        hasCompletedAllQuestions: false,
      };
      setUserProgress(fallbackProgress);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateEngagementMetrics = async (userEmail, activities = userActivities) => {
    try {
      let engagementScore = 0;
      
      // Base score for active users
      const userActivitiesFiltered = activities.filter(activity => !activity.test);
      const userExamsFiltered = dailyHistory.filter(exam => !exam.test);
      
      if (userActivitiesFiltered.length > 0 || userExamsFiltered.length > 0) {
        engagementScore = 10; // Base engagement
      } else {
        engagementScore = 5; // Welcome bonus for new users
      }
      
      // Exam performance (max 40 points) - ONLY FROM USER'S ACTUAL EXAMS
      if (userExamsFiltered.length > 0) {
        const latestExam = userExamsFiltered[0];
        const examPercentage = (latestExam.score / 42) * 100;
        engagementScore += (examPercentage / 100) * 40;
        console.log('📈 Exam contribution:', (examPercentage / 100) * 40, 'points');
      }

      // Live question performance (max 20 points) - ONLY FROM USER'S ACTUAL QUESTIONS
      const userQuestionResults = recentQuestionResults.filter(result => !result.test);
      if (userQuestionResults.length > 0) {
        const correctCount = userQuestionResults.filter(result => result.isCorrect).length;
        const accuracy = (correctCount / userQuestionResults.length) * 100;
        const livePerformancePoints = (accuracy / 100) * 20;
        engagementScore += livePerformancePoints;
        console.log('🎯 Live performance contribution:', livePerformancePoints, 'points');
      }

      // Search activity (max 15 points) - ONLY FROM USER'S ACTUAL SEARCHES
      const userSearches = userActivitiesFiltered.filter(activity => activity.activityType === 'search');
      const searchPoints = Math.min(userSearches.length * 1.5, 15);
      engagementScore += searchPoints;

      // Course creation (max 15 points) - ONLY FROM USER'S ACTUAL COURSES
      const userCourses = userActivitiesFiltered.filter(activity => activity.activityType === 'course_creation');
      const coursePoints = Math.min(userCourses.length * 7, 15);
      engagementScore += coursePoints;

      // AI sessions (max 15 points) - ONLY FROM USER'S ACTUAL SESSIONS
      const userAiSessions = userActivitiesFiltered.filter(activity => activity.activityType === 'ai_session');
      const aiPoints = Math.min(userAiSessions.length * 5, 15);
      engagementScore += aiPoints;

      // Study time (max 10 points) - 1 point per 10 minutes
      const userStudyTime = userActivitiesFiltered.reduce((total, activity) => total + (activity.duration || 0), 0);
      const studyPoints = Math.min(Math.floor(userStudyTime / 10), 10);
      engagementScore += studyPoints;

      // Activity diversity bonus
      const activityTypes = new Set(userActivitiesFiltered.map(activity => activity.activityType));
      if (activityTypes.size >= 3) {
        engagementScore += 5; // Bonus for using multiple features
      }

      const finalScore = Math.min(Math.round(engagementScore), 100);
      console.log('🎯 Final engagement score:', finalScore, {
        searchPoints, coursePoints, aiPoints, studyPoints,
        exams: userExamsFiltered.length,
        activities: userActivitiesFiltered.length
      });
      
      setEngagementScore(finalScore);
      
      // Update user progress with engagement score
      if (userEmail) {
        try {
          const userDocRef = doc(db, 'userProgress', userEmail);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            await updateDoc(userDocRef, {
              engagementScore: finalScore,
              lastUpdated: new Date().toISOString(),
              totalStudyTime: studyTime,
              totalSearches: searchCount,
              totalCoursesCreated: courseCreationCount,
              totalAiSessions: aiSessions,
              lastActivity: lastActivity?.timestamp || null,
              displayName: userName,
              livePerformance: liveExamPerformance || null,
              weakAreas: liveExamPerformance?.weakAreas || []
            });
          } else {
            // Create the document if it doesn't exist
            await setDoc(userDocRef, {
              email: userEmail,
              displayName: userName,
              engagementScore: finalScore,
              totalStudyTime: studyTime,
              totalSearches: searchCount,
              totalCoursesCreated: courseCreationCount,
              totalAiSessions: aiSessions,
              lastUpdated: new Date().toISOString(),
              lastActivity: lastActivity?.timestamp || null,
              livePerformance: liveExamPerformance || null,
              weakAreas: liveExamPerformance?.weakAreas || []
            });
          }
          console.log('✅ Engagement metrics updated in Firebase for:', userEmail);
        } catch (updateError) {
          console.error('❌ Error updating engagement metrics:', updateError);
        }
      }

    } catch (error) {
      console.error('❌ Error calculating engagement:', error);
    }
  };

  // Function to record a question result
  const recordQuestionResult = async (questionId, isCorrect, topic = 'General', questionText = '') => {
    if (!currentUser) {
      console.error('❌ No user logged in to record question result');
      return;
    }

    try {
      const questionResult = {
        userEmail: currentUser.email,
        questionId: questionId,
        isCorrect: isCorrect,
        topic: topic,
        questionText: questionText.substring(0, 100),
        timestamp: new Date().toISOString(),
        sessionId: `session_${Date.now()}`,
        isRealData: true
      };

      await addDoc(collection(db, 'questionResults'), questionResult);
      console.log('✅ Question result recorded:', { questionId, isCorrect, topic });
      
      await trackStudyActivity('exam_attempt', 2, { 
        questionId, 
        isCorrect, 
        topic 
      });
      
    } catch (error) {
      console.error('❌ Error recording question result:', error);
    }
  };

  // Calculate performance metrics
  const calculateMetrics = () => {
    const realExams = dailyHistory.filter(exam => !exam.test);
    
    if (realExams.length === 0) {
      return {
        totalExams: 0,
        averageScore: 0,
        bestScore: 0,
        improvement: 0,
        lastScore: 0,
        performanceTrend: 'neutral',
        consistency: 0
      };
    }

    const scores = realExams.map(exam => exam.score || 0);
    const totalExams = realExams.length;
    const averageScore = scores.reduce((a, b) => a + b, 0) / totalExams;
    const bestScore = Math.max(...scores);
    const lastScore = scores[0] || 0;
    const firstScore = scores[scores.length - 1] || 0;
    const improvement = lastScore - firstScore;
    
    // Calculate trend
    const recentScores = scores.slice(0, Math.min(3, scores.length));
    let trend = 'neutral';
    if (recentScores.length >= 2) {
      if (recentScores[0] > recentScores[recentScores.length - 1]) {
        trend = 'up';
      } else if (recentScores[0] < recentScores[recentScores.length - 1]) {
        trend = 'down';
      }
    }

    // Calculate consistency
    const variance = scores.reduce((acc, score) => acc + Math.pow(score - averageScore, 2), 0) / scores.length;
    const consistency = Math.max(0, 100 - (Math.sqrt(variance) / 42 * 100));

    return {
      totalExams,
      averageScore: Math.round(averageScore),
      bestScore,
      improvement,
      lastScore,
      performanceTrend: trend,
      consistency: Math.round(consistency)
    };
  };

  const metrics = calculateMetrics();

  // Trading-style color based on performance percentage
  const getTradingColor = (percentage, trend = 'neutral') => {
    if (percentage >= 75) return '#10b981';
    if (percentage >= 50) return '#3b82f6';
    if (percentage >= 25) return '#f59e0b';
    return '#ef4444';
  };

  // Get trading-style emoji based on performance
  const getTradingEmoji = (percentage, trend) => {
    if (percentage >= 75) return trend === 'up' ? '🚀' : '📈';
    if (percentage >= 50) return trend === 'up' ? '📊' : '➡️';
    if (percentage >= 25) return trend === 'down' ? '📉' : '⚠️';
    return '🔻';
  };

  // Format date for display
  const formatTradingDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Unknown date';
    }
  };

  // Render trading-style progress bar
  const renderTradingProgressBar = (score, totalQuestions = 42, trend = 'neutral') => {
    const percentage = (score / totalQuestions) * 100;
    const barColor = getTradingColor(percentage, trend);
    const emoji = getTradingEmoji(percentage, trend);

    return (
      <View style={styles.tradingBarContainer}>
        <View style={styles.tradingBarBackground}>
          <View 
            style={[
              styles.tradingBarFill, 
              { 
                width: `${percentage}%`,
                backgroundColor: barColor
              }
            ]} 
          />
          <View style={styles.gridLine25} />
          <View style={styles.gridLine50} />
          <View style={styles.gridLine75} />
        </View>
        
        <View style={styles.tradingInfo}>
          <View style={styles.performanceIndicator}>
            <Text style={styles.performanceText}>
              {score}/{totalQuestions}
            </Text>
            <View style={[styles.trendDot, { backgroundColor: barColor }]} />
          </View>
          <View style={styles.performanceDetails}>
            <Text style={[styles.percentageText, { color: barColor }]}>
              {Math.round(percentage)}% {emoji}
            </Text>
            <Text style={styles.trendText}>
              {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Render engagement progress bar
  const renderEngagementBar = (score, maxScore = 100) => {
    const percentage = Math.min((score / maxScore) * 100, 100);
    const barColor = getTradingColor(percentage);

    return (
      <View style={styles.engagementContainer}>
        <Text style={styles.engagementLabel}>Overall Engagement Score</Text>
        <View style={styles.engagementBarBackground}>
          <View 
            style={[
              styles.engagementBarFill, 
              { 
                width: `${percentage}%`,
                backgroundColor: barColor
              }
            ]} 
          />
        </View>
        <Text style={styles.engagementScore}>{score}% Commitment Level</Text>
      </View>
    );
  };

  // Refresh progress data
  const refreshProgress = async () => {
    if (!currentUser) return;
    
    setRefreshing(true);
    try {
      const userEmail = currentUser.email;
      await loadUserProgress(userEmail);
      
      // Reload all data manually
      await loadActivitiesManually(userEmail);
      await loadExamsManually(userEmail);
      await loadQuestionResultsManually(userEmail);
      
      Alert.alert('Success', 'Progress data refreshed!');
    } catch (error) {
      console.error('Error refreshing progress:', error);
      Alert.alert('Error', 'Failed to refresh progress data');
    } finally {
      setRefreshing(false);
    }
  };

  // Test function to add sample activities
  const addTestActivity = async (activityType) => {
    if (!currentUser) {
      Alert.alert('Error', 'No user logged in');
      return;
    }

    try {
      const durations = {
        'search': 5,
        'course_creation': 0,
        'ai_session': 15,
        'exam_completion': 30,
        'study_session': 25
      };

      const activityData = {
        userEmail: currentUser.email,
        activityType: activityType,
        duration: durations[activityType] || 2,
        details: { 
          test: true, 
          type: activityType,
          ...(activityType === 'search' && { query: 'Test search query' }),
          ...(activityType === 'course_creation' && { topic: 'Test Course', topicsGenerated: 5 }),
          ...(activityType === 'ai_session' && { topic: 'Driving Rules', questionsAsked: 3 })
        },
        timestamp: new Date().toISOString(),
        engagementPoints: calculateEngagementPoints(activityType, durations[activityType] || 2),
        test: true
      };

      await addDoc(collection(db, 'userActivities'), activityData);
      Alert.alert('Success', `Test ${activityType} activity added!`);
    } catch (error) {
      console.error('Error adding test activity:', error);
      Alert.alert('Error', 'Failed to add test activity');
    }
  };

  // Test function to simulate exam completion
  const addTestExam = async () => {
    if (!currentUser) {
      Alert.alert('Error', 'No user logged in');
      return;
    }

    try {
      const score = Math.floor(Math.random() * 42) + 1;
      const examData = {
        userEmail: currentUser.email,
        score: score,
        totalQuestions: 42,
        percentage: Math.round((score / 42) * 100),
        completedAt: new Date().toISOString(),
        passed: score >= 32,
        test: true
      };

      await addDoc(collection(db, 'exams'), examData);
      Alert.alert('Success', `Test exam added! Score: ${score}/42`);
    } catch (error) {
      console.error('Error adding test exam:', error);
      Alert.alert('Error', 'Failed to add test exam');
    }
  };

  // Helper functions for activity display
  const getActivityEmoji = (activityType) => {
    switch (activityType) {
      case 'search': return '🔍';
      case 'course_creation': return '📚';
      case 'ai_session': return '🤖';
      case 'exam_completion': return '📝';
      case 'exam_attempt': return '❓';
      case 'study_session': return '📖';
      case 'navigation': return '🧭';
      default: return '📊';
    }
  };

  const formatActivityType = (activityType, details = {}) => {
    const types = {
      'search': `Search: ${details.query || 'Topic Search'}`,
      'course_creation': 'Course Created', 
      'ai_session': 'Learning Session',
      'exam_completion': 'Exam Completed',
      'exam_attempt': 'Question Attempted',
      'study_session': 'Study Session',
      'navigation': 'App Navigation'
    };
    return types[activityType] || 'Activity';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0075ff" />
        <Text style={styles.loadingText}>Loading your progress data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} refreshControl={
      <RefreshControl refreshing={refreshing} onRefresh={refreshProgress} />
    }>
      {/* Enhanced Debug Section */}
      <View style={styles.debugContainer}>
        <Text style={styles.debugTitle}>Debug Tools - Test Data (Marked as Test)</Text>
        <View style={styles.debugSection}>
          <Text style={styles.debugSectionTitle}>Activities</Text>
          <View style={styles.debugButtons}>
            <TouchableOpacity onPress={() => addTestActivity('search')} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>🔍 Search</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => addTestActivity('course_creation')} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>📚 Course</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => addTestActivity('ai_session')} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>🤖 Active Session</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.debugSection}>
          <Text style={styles.debugSectionTitle}>Exams & Questions</Text>
          <View style={styles.debugButtons}>
            <TouchableOpacity onPress={addTestExam} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>📝 Test Exam</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => recordQuestionResult(`test_${Date.now()}`, true, 'Traffic Signs')} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>✅ Correct Q</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => recordQuestionResult(`test_${Date.now()}`, false, 'Road Rules')} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>❌ Wrong Q</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Debug Info Display */}
        <View style={styles.debugInfo}>
          <Text style={styles.debugInfoTitle}>Current Stats (Real Data Only):</Text>
          <Text style={styles.debugInfoText}>Real Activities: {userActivities.filter(a => !a.test).length}</Text>
          <Text style={styles.debugInfoText}>Real Exams: {dailyHistory.filter(e => !e.test).length}</Text>
          <Text style={styles.debugInfoText}>Real Questions: {recentQuestionResults.filter(q => !q.test).length}</Text>
          <Text style={styles.debugInfoText}>Engagement: {engagementScore}%</Text>
          <Text style={styles.debugInfoText}>Study Time: {studyTime}m</Text>
          <Text style={styles.debugInfoText}>80% Qualified: {has80Percent ? '✅ YES' : '❌ NO'}</Text>
        </View>
      </View>

      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{userName || 'Student'} 👋</Text>
          <Text style={styles.userEmail}>{currentUser?.email}</Text>
        </View>
        
        <TouchableOpacity style={styles.exitButton} onPress={handleProgress}>
          <Text style={styles.exitButtonText}>Exit</Text>
        </TouchableOpacity>
        
        <View style={styles.marketStatus}>
          <Text style={styles.marketStatusText}>📊 LIVE PERFORMANCE</Text>
          <Text style={styles.lastUpdate}>Last update: {new Date().toLocaleTimeString()}</Text>
        </View>

        {lastActivity && !lastActivity.test && (
          <View style={styles.lastActivity}>
            <Text style={styles.lastActivityText}>
              Last Activity: {formatActivityType(lastActivity.activityType, lastActivity.details)} • {formatTradingDate(lastActivity.timestamp)}
            </Text>
          </View>
        )}

        {/* 80% Qualification Status */}
        {has80Percent && (
          <View style={styles.qualificationBadge}>
            <Text style={styles.qualificationText}>🎉 QUALIFIED FOR NTSA EXAMS!</Text>
            <Text style={styles.qualificationSubtext}>
              You've achieved 80% or higher in practice exams. You can now book your official NTSA exams.
            </Text>
          </View>
        )}
      </View>

      {/* Live Exam Performance - ONLY SHOWS REAL DATA */}
      {liveExamPerformance && liveExamPerformance.totalQuestions > 0 && (
        <View style={styles.livePerformanceContainer}>
          <Text style={styles.livePerformanceTitle}>🎯 LIVE EXAM PERFORMANCE</Text>
          <View style={styles.livePerformanceGrid}>
            <View style={styles.livePerformanceItem}>
              <Text style={styles.livePerformanceValue}>{liveExamPerformance.totalQuestions}</Text>
              <Text style={styles.livePerformanceLabel}>Total Questions</Text>
            </View>
            <View style={styles.livePerformanceItem}>
              <Text style={styles.livePerformanceValue}>{liveExamPerformance.correctAnswers}</Text>
              <Text style={styles.livePerformanceLabel}>Correct</Text>
            </View>
            <View style={styles.livePerformanceItem}>
              <Text style={[styles.livePerformanceValue, { color: getTradingColor(liveExamPerformance.accuracy) }]}>
                {liveExamPerformance.accuracy}%
              </Text>
              <Text style={styles.livePerformanceLabel}>Accuracy</Text>
            </View>
            <View style={styles.livePerformanceItem}>
              <Text style={[styles.livePerformanceValue, { color: liveExamPerformance.streak > 2 ? '#10b981' : '#f59e0b' }]}>
                {liveExamPerformance.streak}🔥
              </Text>
              <Text style={styles.livePerformanceLabel}>Streak</Text>
            </View>
          </View>

          {/* Weak Areas */}
          {liveExamPerformance.weakAreas && liveExamPerformance.weakAreas.length > 0 && (
            <View style={styles.weakAreasContainer}>
              <Text style={styles.weakAreasTitle}>⚠️ NEEDS IMPROVEMENT</Text>
              {liveExamPerformance.weakAreas.map((area, index) => (
                <View key={index} style={styles.weakAreaItem}>
                  <Text style={styles.weakAreaTopic}>{area.topic}</Text>
                  <Text style={styles.weakAreaAccuracy}>{area.accuracy}% accuracy</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Engagement Score */}
      {renderEngagementBar(engagementScore)}

      {/* Trading Dashboard */}
      <View style={styles.dashboard}>
        <Text style={styles.dashboardTitle}>Performance Dashboard</Text>
        
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics.totalExams}</Text>
            <Text style={styles.metricLabel}>Total Exams</Text>
            <View style={styles.metricTrend}>
              <Text style={styles.trendIndicator}>📈</Text>
            </View>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics.averageScore}</Text>
            <Text style={styles.metricLabel}>Avg. Score</Text>
            <View style={styles.metricTrend}>
              <Text style={styles.trendIndicator}>⚡</Text>
            </View>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics.bestScore}</Text>
            <Text style={styles.metricLabel}>Best Score</Text>
            <View style={styles.metricTrend}>
              <Text style={styles.trendIndicator}>🎯</Text>
            </View>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={[styles.metricValue, { color: metrics.improvement >= 0 ? '#10b981' : '#ef4444' }]}>
              {metrics.improvement >= 0 ? '+' : ''}{metrics.improvement}
            </Text>
            <Text style={styles.metricLabel}>Improvement</Text>
            <View style={styles.metricTrend}>
              <Text style={styles.trendIndicator}>
                {metrics.improvement >= 0 ? '💹' : '🔻'}
              </Text>
            </View>
          </View>
        </View>

        {/* Activity Metrics */}
        <View style={styles.activityMetrics}>
          <Text style={styles.activityTitle}>Activity Analytics</Text>
          <View style={styles.activityGrid}>
            <View style={styles.activityItem}>
              <Text style={styles.activityValue}>{studyTime}m</Text>
              <Text style={styles.activityLabel}>Study Time</Text>
            </View>
            <View style={styles.activityItem}>
              <Text style={styles.activityValue}>{searchCount}</Text>
              <Text style={styles.activityLabel}>Searches</Text>
            </View>
            <View style={styles.activityItem}>
              <Text style={styles.activityValue}>{courseCreationCount}</Text>
              <Text style={styles.activityLabel}>Courses</Text>
            </View>
            <View style={styles.activityItem}>
              <Text style={styles.activityValue}>{aiSessions}</Text>
              <Text style={styles.activityLabel}>AI Sessions</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Completion Status */}
      {userProgress?.hasCompletedAllQuestions && (
        <View style={styles.completionBadge}>
          <Text style={styles.completionText}>✅ PORTFOLIO COMPLETE</Text>
          <Text style={styles.completionSubtext}>
            All 42 questions mastered • Score: {userProgress.score}/42 ({userProgress.percentage}%)
          </Text>
          {userProgress.completedOn && (
            <Text style={styles.completionDate}>Completed: {userProgress.completedOn}</Text>
          )}
        </View>
      )}

      {/* Recent Question Results - ONLY REAL QUESTIONS */}
      {recentQuestionResults.filter(q => !q.test).length > 0 && (
        <View style={styles.recentQuestionsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.activitiesTitle}>📝 RECENT QUESTION RESULTS</Text>
            <Text style={styles.historyCount}>{recentQuestionResults.filter(q => !q.test).length} questions</Text>
          </View>
          {recentQuestionResults
            .filter(q => !q.test)
            .slice(0, 5)
            .map((result, index) => (
            <View key={result.id} style={[
              styles.questionResultCard,
              result.isCorrect ? styles.correctQuestion : styles.incorrectQuestion
            ]}>
              <Text style={styles.questionResultText}>
                {result.isCorrect ? '✅' : '❌'} Q{index + 1}: {result.topic || 'General'}
              </Text>
              <Text style={styles.questionResultTime}>
                {formatTradingDate(result.timestamp)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Trading History Section - ONLY REAL EXAMS */}
      <View style={styles.tradingHistory}>
        <View style={styles.sectionHeader}>
          <Text style={styles.historyTitle}>📈 EXAM HISTORY</Text>
          <Text style={styles.historyCount}>{dailyHistory.filter(e => !e.test).length} attempts</Text>
        </View>
        
        {dailyHistory.filter(e => !e.test).length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No exam history yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Complete your first exam to see your performance history
            </Text>
            <TouchableOpacity 
              style={styles.startTradeButton}
              onPress={handleTakeExam}
              disabled={!currentUser}
            >
              <Text style={styles.startTradeButtonText}>
                {currentUser ? 'Take First Exam' : 'Please Login First'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          dailyHistory
            .filter(exam => !exam.test)
            .map((exam, index) => {
            const realExams = dailyHistory.filter(e => !e.test);
            const trend = index > 0 && realExams[index - 1] ? 
              (exam.score > realExams[index - 1].score ? 'up' : 
               exam.score < realExams[index - 1].score ? 'down' : 'neutral') : 'neutral';
            
            return (
              <View key={exam.id || index} style={styles.tradeCard}>
                <View style={styles.tradeHeader}>
                  <Text style={styles.tradeDate}>
                    {formatTradingDate(exam.completedAt || exam.timestamp)}
                  </Text>
                  <Text style={styles.tradeId}>#{realExams.length - index}</Text>
                </View>
                
                {renderTradingProgressBar(exam.score, 42, trend)}
                
                <View style={styles.tradeMetrics}>
                  <View style={styles.metricPair}>
                    <Text style={styles.metricLabelSmall}>Questions</Text>
                    <Text style={styles.metricValueSmall}>42 total</Text>
                  </View>
                  <View style={styles.metricPair}>
                    <Text style={styles.metricLabelSmall}>Result</Text>
                    <Text style={[
                      styles.metricValueSmall, 
                      { color: exam.score >= 32 ? '#10b981' : '#ef4444' }
                    ]}>
                      {exam.score >= 32 ? 'PASSED' : 'FAILED'}
                    </Text>
                  </View>
                  <View style={styles.metricPair}>
                    <Text style={styles.metricLabelSmall}>Status</Text>
                    <Text style={[
                      styles.tradeStatus,
                      { color: getTradingColor((exam.score / 42) * 100) }
                    ]}>
                      {exam.score >= 32 ? 'WIN' : 'LOSS'}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Recent Activities - ONLY REAL ACTIVITIES */}
      {userActivities.filter(a => !a.test).length > 0 && (
        <View style={styles.activitiesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.activitiesTitle}>📋 RECENT ACTIVITIES</Text>
            <Text style={styles.historyCount}>{userActivities.filter(a => !a.test).length} total</Text>
          </View>
          {userActivities
            .filter(a => !a.test)
            .slice(0, 10)
            .map((activity, index) => {
            const realActivities = userActivities.filter(a => !a.test);
            const isRepeated = realActivities.slice(0, index).some((prevActivity, prevIndex) => 
              prevIndex < index && 
              prevActivity.activityType === activity.activityType &&
              new Date(activity.timestamp).getTime() - new Date(prevActivity.timestamp).getTime() < 3600000
            );
            
            return (
              <View key={activity.id} style={[
                styles.activityCard,
                isRepeated && styles.repeatedActivityCard
              ]}>
                <Text style={[
                  styles.activityType,
                  isRepeated && styles.repeatedActivityText
                ]}>
                  {getActivityEmoji(activity.activityType)} {formatActivityType(activity.activityType, activity.details)}
                  {isRepeated && ' 🔁'}
                </Text>
                <Text style={styles.activityTime}>
                  {formatTradingDate(activity.timestamp)} • {activity.duration || 0}m
                </Text>
                {activity.details?.query && (
                  <Text style={styles.activityDetails}>
                    Search: "{activity.details.query}"
                  </Text>
                )}
                {activity.details?.topic && (
                  <Text style={styles.activityDetails}>
                    Topic: "{activity.details.topic}"
                  </Text>
                )}
                {isRepeated && (
                  <Text style={styles.repeatedWarning}>
                    ⚠️ You've done this activity recently
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Study Recommendations */}
      {(metrics.lastScore < 32 && metrics.totalExams > 0) || (liveExamPerformance?.weakAreas && liveExamPerformance.weakAreas.length > 0) && (
        <View style={styles.signalsContainer}>
          <Text style={styles.signalsTitle}>💡 STUDY RECOMMENDATIONS</Text>
          {liveExamPerformance?.weakAreas && liveExamPerformance.weakAreas.length > 0 && (
            <>
              <Text style={styles.signalText}>• Focus on: {liveExamPerformance.weakAreas.map(area => area.topic).join(', ')}</Text>
              <Text style={styles.signalText}>• Review questions you got wrong in these topics</Text>
            </>
          )}
          <Text style={styles.signalText}>• Practice with AI instructor sessions</Text>
          <Text style={styles.signalText}>• Search for specific driving topics you're struggling with</Text>
          <Text style={styles.signalText}>• Create custom study courses for weak areas</Text>
        </View>
      )}

              {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[
            styles.tradeButton,
            !currentUser && styles.disabledButton
          ]}
          onPress={handleTakeExam}
          disabled={!currentUser}
        >
          <Text style={styles.tradeButtonText}>
            {currentUser ? '📊 Take Exam' : '📊 Please Login'}
          </Text>
        </TouchableOpacity>
        
        {/* UPDATED BUTTON - ALWAYS NAVIGATES TO ECITIZEN */}
        <TouchableOpacity 
          style={[
            styles.tradeButton, 
            styles.secondaryButton
          ]}
          onPress={() => {
            // Always navigate to Ecitizen screen for NTSA booking
            console.log('🎯 Navigating to Ecitizen for NTSA booking');
            router.push('/Ecitizen');
          }}
        >
          <Text style={styles.tradeButtonText}>
            📋 Book for Your NTSA Exams Here.
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* System Status */}
      <View style={styles.marketFooter}>
        <Text style={styles.marketFooterText}>
          🔥 Real-time tracking active • Engagement: {engagementScore}%
        </Text>
        <Text style={styles.marketFooterSubtext}>
          Total Activities: {userActivities.filter(a => !a.test).length} • Study Time: {studyTime}m • Questions: {liveExamPerformance?.totalQuestions || 0}
        </Text>
        <Text style={styles.marketFooterSubtext}>
          80% Qualification: {has80Percent ? '✅ QUALIFIED' : '❌ NOT QUALIFIED'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#cbd5e1',
  },
  debugContainer: {
    backgroundColor: '#1e293b',
    margin: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  debugTitle: {
    fontSize: 12,
    color: '#fbbf24',
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  debugSection: {
    marginBottom: 12,
  },
  debugSectionTitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 6,
    fontWeight: '500',
  },
  debugButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  debugButton: {
    backgroundColor: '#334155',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  debugButtonText: {
    fontSize: 9,
    color: '#f1f5f9',
    fontWeight: '600',
    textAlign: 'center',
  },
  debugInfo: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#0f172a',
    borderRadius: 6,
  },
  debugInfoTitle: {
    fontSize: 10,
    color: '#fbbf24',
    fontWeight: '600',
    marginBottom: 4,
  },
  debugInfoText: {
    fontSize: 9,
    color: '#cbd5e1',
    marginBottom: 2,
  },
  header: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  userInfo: {
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  exitButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#f87171',
  },
  exitButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  marketStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  marketStatusText: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  lastUpdate: {
    fontSize: 10,
    color: '#64748b',
  },
  lastActivity: {
    padding: 8,
    backgroundColor: '#334155',
    borderRadius: 6,
    marginTop: 8,
  },
  lastActivityText: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
  },
  qualificationBadge: {
    backgroundColor: '#064e3b',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 2,
    borderColor: '#10b981',
  },
  qualificationText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#10b981',
    textAlign: 'center',
    marginBottom: 4,
  },
  qualificationSubtext: {
    fontSize: 12,
    color: '#34d399',
    textAlign: 'center',
  },
  livePerformanceContainer: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  livePerformanceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3b82f6',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  livePerformanceGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  livePerformanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  livePerformanceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  livePerformanceLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
  },
  weakAreasContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  weakAreasTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f59e0b',
    marginBottom: 8,
  },
  weakAreaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  weakAreaTopic: {
    fontSize: 11,
    color: '#fbbf24',
    fontWeight: '500',
  },
  weakAreaAccuracy: {
    fontSize: 10,
    color: '#f59e0b',
    fontWeight: '600',
  },
  recentQuestionsContainer: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  questionResultCard: {
    padding: 10,
    borderRadius: 6,
    marginBottom: 6,
    borderLeftWidth: 4,
  },
  correctQuestion: {
    backgroundColor: '#064e3b',
    borderLeftColor: '#10b981',
  },
  incorrectQuestion: {
    backgroundColor: '#7f1d1d',
    borderLeftColor: '#ef4444',
  },
  questionResultText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 2,
  },
  questionResultTime: {
    fontSize: 9,
    color: '#94a3b8',
  },
  engagementContainer: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  engagementLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 12,
    textAlign: 'center',
  },
  engagementBarBackground: {
    height: 20,
    backgroundColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 8,
  },
  engagementBarFill: {
    height: '100%',
    borderRadius: 10,
  },
  engagementScore: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f1f5f9',
    textAlign: 'center',
  },
  dashboard: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  dashboardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3b82f6',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
    marginBottom: 8,
  },
  metricTrend: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  trendIndicator: {
    fontSize: 12,
  },
  activityMetrics: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 12,
  },
  activityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityItem: {
    alignItems: 'center',
    flex: 1,
  },
  activityValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 4,
  },
  activityLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
  },
  completionBadge: {
    backgroundColor: '#064e3b',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  completionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  completionSubtext: {
    fontSize: 12,
    color: '#34d399',
    marginBottom: 4,
  },
  completionDate: {
    fontSize: 10,
    color: '#34d399',
    fontStyle: 'italic',
  },
  tradingHistory: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f1f5f9',
    letterSpacing: 0.5,
  },
  historyCount: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 16,
  },
  startTradeButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  startTradeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  tradeCard: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  tradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tradeDate: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  tradeId: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
  },
  tradingBarContainer: {
    marginBottom: 12,
  },
  tradingBarBackground: {
    height: 24,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    position: 'relative',
  },
  tradingBarFill: {
    height: '100%',
    borderRadius: 3,
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 1,
  },
  gridLine25: {
    position: 'absolute',
    left: '25%',
    width: 1,
    height: '100%',
    backgroundColor: '#334155',
    zIndex: 0,
  },
  gridLine50: {
    position: 'absolute',
    left: '50%',
    width: 1,
    height: '100%',
    backgroundColor: '#334155',
    zIndex: 0,
  },
  gridLine75: {
    position: 'absolute',
    left: '75%',
    width: 1,
    height: '100%',
    backgroundColor: '#334155',
    zIndex: 0,
  },
  tradingInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  performanceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  performanceText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  trendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  performanceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '700',
  },
  trendText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  tradeMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  metricPair: {
    alignItems: 'center',
  },
  metricLabelSmall: {
    fontSize: 9,
    color: '#64748b',
    marginBottom: 2,
  },
  metricValueSmall: {
    fontSize: 10,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  tradeStatus: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activitiesSection: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  activitiesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f1f5f9',
    letterSpacing: 0.5,
  },
  activityCard: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  activityType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 10,
    color: '#94a3b8',
    marginBottom: 2,
  },
  activityDetails: {
    fontSize: 10,
    color: '#64748b',
    fontStyle: 'italic',
  },
  repeatedActivityCard: {
    borderLeftColor: '#f59e0b',
    borderLeftWidth: 4,
    backgroundColor: '#1e1e00',
  },
  repeatedActivityText: {
    color: '#f59e0b',
    fontWeight: '700',
  },
  repeatedWarning: {
    fontSize: 9,
    color: '#f59e0b',
    fontStyle: 'italic',
    marginTop: 4,
  },
  signalsContainer: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  signalsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f59e0b',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  signalText: {
    fontSize: 12,
    color: '#fbbf24',
    marginBottom: 4,
  },
  actionsContainer: {
    padding: 16,
    gap: 12,
  },
  tradeButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#60a5fa',
  },
  secondaryButton: {
    backgroundColor: '#10b981',
    borderColor: '#34d399',
  },
  qualifiedButton: {
    backgroundColor: '#f59e0b',
    borderColor: '#fbbf24',
  },
  disabledButton: {
    backgroundColor: '#64748b',
    borderColor: '#94a3b8',
    opacity: 0.6,
  },
  tradeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  marketFooter: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  marketFooterText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 4,
  },
  marketFooterSubtext: {
    fontSize: 10,
    color: '#475569',
  },
});