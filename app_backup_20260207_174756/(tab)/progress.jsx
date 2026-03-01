// app/tabs/progress.js
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from "react-native"
import React, { useState, useEffect } from "react"
import { useRouter, useFocusEffect } from 'expo-router';
import { doc, getDoc, collection, query, where, getDocs, orderBy, onSnapshot, updateDoc, addDoc, setDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, auth, trackExamActivity, trackCourseActivity, trackStudyActivity, recordActivity } from '../config/firebaseConfig';

// Enhanced Activity Tracking Hook with SEARCH tracking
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
      if (activityType === 'search' && details.query) {
        const searchDetails = {
          ...details,
          query: details.query.substring(0, 100),
          timestamp: new Date().toISOString()
        };
        
        await recordActivity(activityType, Math.max(duration, 4), searchDetails);
        console.log('✅ Search activity tracked:', details.query);
      } else {
        await recordActivity(activityType, duration, details);
        console.log('✅ Activity tracked:', activityType);
      }
      return true;
    } catch (error) {
      console.error('❌ Error tracking activity:', error);
      return false;
    }
  };

  const trackSearch = async (searchQuery, duration = 4) => {
    return await trackActivity('search', duration, {
      query: searchQuery,
      source: 'user_search',
      isRealData: true
    });
  };

  return { trackActivity, trackSearch, currentUser };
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
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  // NEW: Student recommendation states
  const [studyRecommendations, setStudyRecommendations] = useState([]);
  const [personalizedGoals, setPersonalizedGoals] = useState([]);
  const [studyPattern, setStudyPattern] = useState(null);
  const router = useRouter();

  // Initialize activity tracking hook
  const { trackSearch, trackActivity } = useActivityTracking();

  // Enhanced navigation with activity tracking
  const handleTakeExam = async () => {
    console.log('🎯 Navigating to pay page for exam access');
    try {
      await trackActivity('navigation', 1, { destination: 'exam_page' });
      router.push('/(tabs)/pay');
    } catch (error) {
      console.error('❌ Navigation error in handleTakeExam:', error);
      Alert.alert('Navigation Error', 'Failed to navigate to exam page');
    }
  };

  const handleCreateCourse = async () => {
    console.log('📚 Navigating to add course page');
    try {
      await trackActivity('navigation', 1, { destination: 'course_creation' });
      router.push('/(tabs)/addcourse');
    } catch (error) {
      console.error('❌ Navigation error in handleCreateCourse:', error);
      Alert.alert('Navigation Error', 'Failed to navigate to course creation page');
    }
  };

  const handleProgress = async () => {
    try {
      await trackActivity('navigation', 1, { destination: 'flashcards' });
      if (router) {
        router.push("/FlashCard");
      }
    } catch (error) {
      console.error('Navigation tracking error:', error);
      if (router) {
        router.push("/FlashCard");
      }
    }
  };

  const recordSearchActivity = async (searchQuery) => {
    if (!currentUser) {
      console.log('❌ No user logged in for search tracking');
      return;
    }

    try {
      await trackSearch(searchQuery, 4);
      
      const newSearchActivity = {
        id: `search_${Date.now()}`,
        userEmail: currentUser.email,
        activityType: 'search',
        duration: 4,
        details: { 
          query: searchQuery,
          source: 'user_search',
          isRealData: true
        },
        timestamp: new Date().toISOString(),
        test: false
      };
      
      setUserActivities(prev => [newSearchActivity, ...prev]);
      setSearchCount(prev => prev + 1);
      setLastActivity(newSearchActivity);
      
      console.log('✅ Search recorded:', searchQuery);
    } catch (error) {
      console.error('❌ Error recording search:', error);
    }
  };

  // Function to validate exam data
  const validateExamHistory = (exams) => {
    return exams.filter(exam => {
      if (!exam.score || !exam.totalQuestions || exam.totalQuestions !== 42) {
        console.warn('Invalid exam data:', exam);
        return false;
      }
      
      if (exam.score < 0 || exam.score > 42) {
        console.warn('Invalid exam score:', exam.score);
        return false;
      }
      
      if (!exam.completedAt && !exam.timestamp) {
        console.warn('Missing timestamp for exam:', exam);
        return false;
      }
      
      return true;
    });
  };

  // NEW: Function to analyze study patterns
  const analyzeStudyPatterns = () => {
    if (userActivities.length === 0) return null;
    
    const realActivities = userActivities.filter(a => !a.test);
    
    const dayStats = {};
    const hourStats = {};
    const activityTypes = {};
    let totalStudyMinutes = 0;
    
    realActivities.forEach(activity => {
      const date = new Date(activity.timestamp);
      const day = date.getDay();
      const hour = date.getHours();
      
      dayStats[day] = (dayStats[day] || 0) + 1;
      hourStats[hour] = (hourStats[hour] || 0) + 1;
      activityTypes[activity.activityType] = (activityTypes[activity.activityType] || 0) + 1;
      totalStudyMinutes += activity.duration || 0;
    });
    
    const mostActiveDay = Object.entries(dayStats).reduce((max, [day, count]) => 
      count > max.count ? { day: parseInt(day), count } : max, 
      { day: 0, count: 0 }
    );
    
    const mostActiveHour = Object.entries(hourStats).reduce((max, [hour, count]) => 
      count > max.count ? { hour: parseInt(hour), count } : max, 
      { hour: 0, count: 0 }
    );
    
    const daysWithActivities = Object.keys(dayStats).length;
    const averageDailyStudyTime = daysWithActivities > 0 ? 
      Math.round(totalStudyMinutes / daysWithActivities) : 0;
    
    return {
      mostActiveDay: {
        day: mostActiveDay.day,
        name: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][mostActiveDay.day],
        count: mostActiveDay.count
      },
      mostActiveHour: {
        hour: mostActiveHour.hour,
        period: mostActiveHour.hour < 12 ? 'morning' : mostActiveHour.hour < 17 ? 'afternoon' : 'evening',
        count: mostActiveHour.count
      },
      averageDailyStudyTime,
      totalStudyMinutes,
      activityDistribution: activityTypes,
      hasConsistentPattern: daysWithActivities >= 3 && mostActiveDay.count > daysWithActivities * 0.5,
      daysWithActivities
    };
  };

  // NEW: Function to generate personalized recommendations
  const generateStudyRecommendations = () => {
    const recommendations = [];
    const validatedExams = validateExamHistory(dailyHistory);
    const pattern = analyzeStudyPatterns();
    
    if (pattern) {
      setStudyPattern(pattern);
    }
    
    // 1. Exam Performance Based Recommendations
    if (validatedExams.length > 0) {
      const latestExam = validatedExams[0];
      const examPercentage = (latestExam.score / 42) * 100;
      
      if (examPercentage < 50) {
        recommendations.push({
          type: 'priority',
          title: '🚨 Foundation Building Required',
          description: `Your score is ${Math.round(examPercentage)}%. Focus on basic concepts first.`,
          action: 'Review driving fundamentals',
          priority: 1
        });
      } else if (examPercentage < 75) {
        recommendations.push({
          type: 'improvement',
          title: '📈 Need Practice',
          description: `Score: ${Math.round(examPercentage)}%. Practice more questions to reach 75%+.`,
          action: 'Take more practice exams',
          priority: 2
        });
      } else if (examPercentage >= 80) {
        recommendations.push({
          type: 'excellent',
          title: '🎯 Ready for NTSA Exams!',
          description: `Excellent score: ${Math.round(examPercentage)}%! You can book your official exam.`,
          action: 'Schedule NTSA exam',
          priority: 1
        });
      }
      
      // Check consistency
      if (validatedExams.length >= 3) {
        const scores = validatedExams.map(exam => exam.score);
        const variance = Math.max(...scores) - Math.min(...scores);
        if (variance > 10) {
          recommendations.push({
            type: 'consistency',
            title: '⚠️ Inconsistent Performance',
            description: 'Your scores vary by ' + variance + ' points. Aim for consistent results.',
            action: 'Focus on weak areas',
            priority: 2
          });
        }
      }
    }
    
    // 2. Weak Areas Recommendations
    if (liveExamPerformance?.weakAreas && liveExamPerformance.weakAreas.length > 0) {
      liveExamPerformance.weakAreas.forEach((area, index) => {
        recommendations.push({
          type: 'weak_area',
          title: `📉 Weak: ${area.topic}`,
          description: `Accuracy: ${area.accuracy}% (${area.correctCount}/${area.totalQuestions} correct)`,
          action: `Practice ${area.topic} questions`,
          priority: index === 0 ? 1 : 2
        });
      });
    }
    
    // 3. Study Habit Recommendations
    if (pattern) {
      if (pattern.averageDailyStudyTime < 30) {
        recommendations.push({
          type: 'study_time',
          title: '⏰ Increase Study Time',
          description: `You study ${pattern.averageDailyStudyTime}m daily. Aim for at least 45 minutes.`,
          action: 'Schedule daily study sessions',
          priority: 3
        });
      } else if (pattern.averageDailyStudyTime > 120) {
        recommendations.push({
          type: 'study_time',
          title: '🔄 Balance Study Sessions',
          description: `You study ${pattern.averageDailyStudyTime}m daily. Take regular breaks.`,
          action: 'Use Pomodoro technique',
          priority: 3
        });
      }
      
      const activityTypes = Object.keys(pattern.activityDistribution || {});
      if (activityTypes.length < 2) {
        recommendations.push({
          type: 'diversity',
          title: '🔄 Try Different Study Methods',
          description: 'You mostly use ' + (activityTypes[0] || 'one method') + '. Try AI sessions or flashcards.',
          action: 'Explore all learning features',
          priority: 3
        });
      }
      
      if (pattern.hasConsistentPattern) {
        recommendations.push({
          type: 'pattern',
          title: '✅ Great Study Routine!',
          description: `You study most on ${pattern.mostActiveDay.name}s. Keep it up!`,
          action: 'Maintain your routine',
          priority: 4
        });
      } else if (validatedExams.length > 0 && pattern.daysWithActivities < 3) {
        recommendations.push({
          type: 'pattern',
          title: '📅 Establish Regular Study',
          description: 'Study at least 3 times a week for better retention.',
          action: 'Set weekly study schedule',
          priority: 2
        });
      }
    }
    
    // 4. Engagement Level Recommendations
    if (engagementScore < 30) {
      recommendations.push({
        type: 'engagement',
        title: '🔋 Boost Your Engagement',
        description: `Engagement: ${engagementScore}%. Try more activities to improve.`,
        action: 'Explore all app features',
        priority: 3
      });
    } else if (engagementScore > 70) {
      recommendations.push({
        type: 'engagement',
        title: '🔥 High Engagement!',
        description: `Great job! ${engagementScore}% engagement. Share your progress.`,
        action: 'Invite friends to study',
        priority: 4
      });
    }
    
    // 5. Activity Gap Recommendations
    if (lastActivity) {
      const lastActivityDate = new Date(lastActivity.timestamp);
      const daysSinceLastActivity = Math.floor((new Date() - lastActivityDate) / (1000 * 60 * 60 * 24));
      
      if (daysSinceLastActivity > 3) {
        recommendations.push({
          type: 'activity_gap',
          title: '⏳ Time to Study!',
          description: `It's been ${daysSinceLastActivity} days since your last study session.`,
          action: 'Start a study session now',
          priority: 1
        });
      }
    }
    
    // 6. Goal Achievement Status
    if (!has80Percent && validatedExams.length > 0) {
      const highestScore = Math.max(...validatedExams.map(e => e.score));
      const highestPercentage = (highestScore / 42) * 100;
      
      if (highestPercentage >= 70 && highestPercentage < 80) {
        recommendations.push({
          type: 'goal',
          title: '🎯 Almost There!',
          description: `Your best is ${Math.round(highestPercentage)}%. Just ${Math.round(80 - highestPercentage)}% more to qualify!`,
          action: 'Focus on consistent 80%+ scores',
          priority: 2
        });
      }
    }
    
    // 7. Search Activity Recommendations
    if (searchCount === 0 && userActivities.length > 0) {
      recommendations.push({
        type: 'feature',
        title: '🔍 Try Search Feature',
        description: 'Search for specific topics to get personalized explanations.',
        action: 'Search a driving topic',
        priority: 3
      });
    }
    
    // 8. AI Session Recommendations
    if (aiSessions === 0 && validatedExams.length > 0) {
      recommendations.push({
        type: 'feature',
        title: '🤖 Try AI Instructor',
        description: 'Get personalized explanations from AI for difficult questions.',
        action: 'Start AI learning session',
        priority: 3
      });
    }
    
    // Sort by priority and limit to 5 recommendations
    const sortedRecommendations = recommendations
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 5);
    
    setStudyRecommendations(sortedRecommendations);
    generatePersonalizedGoals(sortedRecommendations);
    
    return sortedRecommendations;
  };

  // NEW: Function to generate personalized goals
  const generatePersonalizedGoals = (recommendations) => {
    const goals = [];
    
    recommendations.forEach(rec => {
      switch (rec.type) {
        case 'weak_area':
          goals.push({
            type: 'topic_mastery',
            title: `Master ${rec.title.split(': ')[1]}`,
            description: `Achieve 80% accuracy in ${rec.title.split(': ')[1]} questions`,
            target: 'Complete 20 practice questions',
            timeframe: 'This week'
          });
          break;
        
        case 'study_time':
          goals.push({
            type: 'study_habit',
            title: 'Establish Daily Study',
            description: 'Study for 45 minutes daily for 5 days',
            target: 'Log 225 minutes of study time',
            timeframe: 'This week'
          });
          break;
        
        case 'improvement':
          goals.push({
            type: 'exam_score',
            title: 'Improve Exam Score',
            description: 'Achieve 75% or higher on next practice exam',
            target: 'Score 32/42 or better',
            timeframe: 'Next 3 days'
          });
          break;
        
        case 'consistency':
          goals.push({
            type: 'performance',
            title: 'Improve Consistency',
            description: 'Keep exam scores within 5-point range',
            target: 'Next 3 exams within 5 points',
            timeframe: 'Next week'
          });
          break;
      }
    });
    
    if (goals.length === 0) {
      if (dailyHistory.length === 0) {
        goals.push({
          type: 'starter',
          title: 'Take First Practice Exam',
          description: 'Complete your first 42-question practice test',
          target: 'Score at least 25/42',
          timeframe: 'Today'
        });
      } else {
        const bestScore = Math.max(...dailyHistory.map(e => e.score || 0));
        goals.push({
          type: 'improvement',
          title: 'Beat Your Best Score',
          description: `Your best is ${bestScore}/42. Can you do better?`,
          target: 'Increase by 2 points',
          timeframe: 'Next exam'
        });
      }
    }
    
    setPersonalizedGoals(goals.slice(0, 3));
  };

  // Real-time 80% exam performance check
  useEffect(() => {
    const check80PercentPerformance = () => {
      const validatedExams = validateExamHistory(dailyHistory);
      const hasHighScore = validatedExams.some(exam => {
        const percentage = (exam.score / 42) * 100;
        return percentage >= 80 && !exam.test;
      });
      setHas80Percent(hasHighScore);
      console.log('🎯 80% Performance Check:', hasHighScore ? 'QUALIFIED FOR NTSA BOOKING' : 'NOT QUALIFIED');
    };

    check80PercentPerformance();
  }, [dailyHistory]);

  // NEW: Generate recommendations when data changes
  useEffect(() => {
    if (currentUser && !loading) {
      generateStudyRecommendations();
    }
  }, [dailyHistory, liveExamPerformance, userActivities, engagementScore, currentUser, loading]);

  // Debug monitoring
  useEffect(() => {
    const debugData = {
      totalActivities: userActivities.filter(a => !a.test).length,
      lastActivity: lastActivity?.timestamp,
      lastActivityType: lastActivity?.activityType,
      engagementScore,
      studyTime,
      searchCount,
      courseCreationCount,
      examAttempts,
      aiSessions,
      has80Percent,
      lastUpdate: new Date().toLocaleTimeString(),
      recommendationsCount: studyRecommendations.length,
      goalsCount: personalizedGoals.length
    };
    setDebugInfo(debugData);
    console.log('🔄 Real-time Update:', debugData);
  }, [userActivities, engagementScore, studyTime, searchCount, courseCreationCount, examAttempts, aiSessions, has80Percent, studyRecommendations, personalizedGoals]);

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

  // Set up real-time listeners
  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const userEmail = currentUser.email;
    console.log('🎯 Setting up optimized real-time listeners for:', userEmail);

    let unsubscribeActivities = () => {};
    let unsubscribeExams = () => {};
    let unsubscribeQuestionResults = () => {};

    const setupListeners = async () => {
      try {
        // Activities listener
        try {
          const activitiesQuery = query(
            collection(db, 'userActivities'),
            where('userEmail', '==', userEmail),
            where('test', '==', false)
          );

          unsubscribeActivities = onSnapshot(activitiesQuery, 
            (snapshot) => {
              console.log('🔄 Activities snapshot received:', snapshot.size, 'real activities');
              const activitiesData = [];
              let searchCount = 0;
              let courseCreationCount = 0;
              let aiSessions = 0;
              let totalStudyTime = 0;

              snapshot.forEach((doc) => {
                const activity = { id: doc.id, ...doc.data() };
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
              });

              activitiesData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

              setUserActivities(activitiesData);
              setSearchCount(searchCount);
              setCourseCreationCount(courseCreationCount);
              setAiSessions(aiSessions);
              setStudyTime(Math.round(totalStudyTime));
              
              if (activitiesData.length > 0) {
                setLastActivity(activitiesData[0]);
              }

              calculateEngagementMetrics(userEmail, activitiesData);
            },
            (error) => {
              console.error('❌ Real-time activities error:', error);
              if (error.code === 'failed-precondition') {
                console.log('⚠️ Falling back to simple activities query');
                loadActivitiesManually(userEmail);
              }
            }
          );
        } catch (activityError) {
          console.error('❌ Error setting up activities listener:', activityError);
        }

        // Exams listener
        try {
          const examsQuery = query(
            collection(db, 'exams'),
            where('userEmail', '==', userEmail),
            where('test', '==', false)
          );

          unsubscribeExams = onSnapshot(examsQuery,
            (snapshot) => {
              console.log('🔄 Exams snapshot received:', snapshot.size, 'real exams');
              const historyData = [];
              snapshot.forEach((doc) => {
                const examData = { id: doc.id, ...doc.data() };
                historyData.push(examData);
              });
              
              historyData.sort((a, b) => {
                const dateA = a.completedAt || a.timestamp;
                const dateB = b.completedAt || b.timestamp;
                return new Date(dateB) - new Date(dateA);
              });
              
              const validatedExams = validateExamHistory(historyData);
              setDailyHistory(validatedExams);
              setExamAttempts(validatedExams.length);
              
              const hasHighScore = validatedExams.some(exam => {
                const percentage = (exam.score / 42) * 100;
                return percentage >= 80;
              });
              setHas80Percent(hasHighScore);
            },
            (error) => {
              console.error('❌ Real-time exams error:', error);
              if (error.code === 'failed-precondition') {
                console.log('⚠️ Falling back to simple exams query');
                loadExamsManually(userEmail);
              }
            }
          );
        } catch (examError) {
          console.error('❌ Error setting up exams listener:', examError);
        }

        // Question results listener
        try {
          const questionResultsQuery = query(
            collection(db, 'questionResults'),
            where('userEmail', '==', userEmail),
            where('test', '==', false)
          );

          unsubscribeQuestionResults = onSnapshot(questionResultsQuery,
            (snapshot) => {
              console.log('🔄 Question results snapshot received:', snapshot.size, 'real questions');
              const questionResults = [];
              let correctCount = 0;
              let totalCount = 0;

              snapshot.forEach((doc) => {
                const result = { id: doc.id, ...doc.data() };
                questionResults.push(result);
                
                if (result.isCorrect) {
                  correctCount++;
                }
                totalCount++;
              });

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
              if (error.code === 'failed-precondition') {
                console.log('⚠️ Falling back to simple question results query');
                loadQuestionResultsManually(userEmail);
              }
            }
          );
        } catch (questionError) {
          console.error('❌ Error setting up question results listener:', questionError);
        }

        await loadUserProgress(userEmail);
        setLoading(false);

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

  // Manual loading fallbacks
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

      activitiesData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setUserActivities(activitiesData);
      setSearchCount(searchCount);
      setCourseCreationCount(courseCreationCount);
      setAiSessions(aiSessions);
      setStudyTime(Math.round(totalStudyTime));
      
      if (activitiesData.length > 0) {
        setLastActivity(activitiesData[0]);
      }
      
      return activitiesData;
    } catch (error) {
      console.error('Error loading activities manually:', error);
      return [];
    }
  };

  const loadExamsManually = async (userEmail) => {
    setHistoryLoading(true);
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

      historyData.sort((a, b) => {
        const dateA = a.completedAt || a.timestamp;
        const dateB = b.completedAt || b.timestamp;
        return new Date(dateB) - new Date(dateA);
      });
      
      const validatedExams = validateExamHistory(historyData);
      setDailyHistory(validatedExams);
      setExamAttempts(validatedExams.length);
      
      const hasHighScore = validatedExams.some(exam => {
        const percentage = (exam.score / 42) * 100;
        return percentage >= 80;
      });
      setHas80Percent(hasHighScore);
      
      return validatedExams;
    } catch (error) {
      console.error('Error loading exams manually:', error);
      return [];
    } finally {
      setHistoryLoading(false);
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
      
      return questionResults;
    } catch (error) {
      console.error('Error loading question results manually:', error);
      return [];
    }
  };

  // Recalculate engagement score
  useEffect(() => {
    if (currentUser?.email) {
      calculateEngagementMetrics(currentUser.email);
    }
  }, [searchCount, courseCreationCount, aiSessions, studyTime, dailyHistory.length, currentUser]);

  // Function to calculate current streak
  const calculateStreak = (questionResults) => {
    const sortedResults = questionResults
      .filter(result => !result.test && result.isCorrect !== undefined)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    let streak = 0;
    for (let result of sortedResults) {
      if (result.isCorrect) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // Function to identify weak areas
  const identifyWeakAreas = (questionResults) => {
    const topicStats = {};
    
    questionResults
      .filter(result => !result.test && result.isCorrect !== undefined)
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

    return Object.entries(topicStats)
      .filter(([topic, stats]) => stats.total >= 3 && (stats.correct / stats.total) * 100 < 70)
      .map(([topic, stats]) => ({
        topic,
        accuracy: Math.round((stats.correct / stats.total) * 100),
        totalQuestions: stats.total,
        correctCount: stats.correct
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
          await setDoc(userDocRef, initialProgress);
          setUserProgress(initialProgress);
          console.log('✅ Initial user progress created');
        } catch (error) {
          console.error('❌ Error creating initial progress:', error);
          setUserProgress(initialProgress);
        }
      }
    } catch (error) {
      console.error('❌ Error loading user progress:', error);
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
      
      const userActivitiesFiltered = activities.filter(activity => !activity.test);
      const userExamsFiltered = dailyHistory.filter(exam => !exam.test);
      
      if (userActivitiesFiltered.length > 0 || userExamsFiltered.length > 0) {
        engagementScore = 10;
      } else {
        engagementScore = 5;
      }
      
      if (userExamsFiltered.length > 0) {
        const latestExam = userExamsFiltered[0];
        const examPercentage = (latestExam.score / 42) * 100;
        engagementScore += (examPercentage / 100) * 40;
      }

      const userQuestionResults = recentQuestionResults.filter(result => !result.test);
      if (userQuestionResults.length > 0) {
        const correctCount = userQuestionResults.filter(result => result.isCorrect).length;
        const accuracy = (correctCount / userQuestionResults.length) * 100;
        const livePerformancePoints = (accuracy / 100) * 20;
        engagementScore += livePerformancePoints;
      }

      const userSearches = userActivitiesFiltered.filter(activity => activity.activityType === 'search');
      const searchPoints = Math.min(userSearches.length * 1.5, 15);
      engagementScore += searchPoints;

      const userCourses = userActivitiesFiltered.filter(activity => activity.activityType === 'course_creation');
      const coursePoints = Math.min(userCourses.length * 7, 15);
      engagementScore += coursePoints;

      const userAiSessions = userActivitiesFiltered.filter(activity => activity.activityType === 'ai_session');
      const aiPoints = Math.min(userAiSessions.length * 5, 15);
      engagementScore += aiPoints;

      const userStudyTime = userActivitiesFiltered.reduce((total, activity) => total + (activity.duration || 0), 0);
      const studyPoints = Math.min(Math.floor(userStudyTime / 10), 10);
      engagementScore += studyPoints;

      const activityTypes = new Set(userActivitiesFiltered.map(activity => activity.activityType));
      if (activityTypes.size >= 3) {
        engagementScore += 5;
      }

      const finalScore = Math.min(Math.round(engagementScore), 100);
      
      setEngagementScore(finalScore);
      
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
      
      await trackActivity('exam_attempt', 2, { 
        questionId, 
        isCorrect, 
        topic 
      });
      
    } catch (error) {
      console.error('❌ Error recording question result:', error);
    }
  };

  // Calculate performance metrics - FIXED VERSION
  const calculateMetrics = (exams = dailyHistory) => {
    const realExams = exams.filter(exam => !exam.test && exam.score && exam.totalQuestions);
    
    if (realExams.length === 0) {
      return {
        totalExams: 0,
        averageScore: 0,
        bestScore: 0,
        improvement: 0,
        lastScore: 0,
        performanceTrend: 'neutral',
        consistency: 0,
        recentAverage: 0,
        passingStreak: 0,
        passingRate: 0
      };
    }

    const scores = realExams.map(exam => exam.score || 0);
    const totalExams = realExams.length;
    const averageScore = scores.reduce((a, b) => a + b, 0) / totalExams;
    const bestScore = Math.max(...scores);
    const lastScore = scores[0] || 0;
    
    const recentScores = scores.slice(0, Math.min(3, scores.length));
    const recentAverage = recentScores.length > 0 ? 
      recentScores.reduce((a, b) => a + b, 0) / recentScores.length : 0;
    
    const improvement = Math.round(recentAverage - averageScore);
    
    let trend = 'neutral';
    if (scores.length >= 2) {
      if (scores[0] > scores[1]) trend = 'up';
      else if (scores[0] < scores[1]) trend = 'down';
    }
    
    let passingStreak = 0;
    for (let score of scores) {
      if (score >= 32) {
        passingStreak++;
      } else {
        break;
      }
    }
    
    const passingExams = scores.filter(score => score >= 32).length;
    const passingRate = Math.round((passingExams / totalExams) * 100);
    
    const variance = scores.reduce((acc, score) => acc + Math.pow(score - averageScore, 2), 0) / scores.length;
    const consistency = Math.max(0, 100 - (Math.sqrt(variance) / 42 * 100));

    return {
      totalExams,
      averageScore: Math.round(averageScore),
      bestScore,
      improvement,
      lastScore,
      performanceTrend: trend,
      consistency: Math.round(consistency),
      recentAverage: Math.round(recentAverage),
      passingStreak,
      passingRate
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

  // NEW: Function to get recommendation style
  const getRecommendationStyle = (type) => {
    switch (type) {
      case 'priority':
      case 'weak_area':
      case 'activity_gap':
        return { emoji: '🔴', color: '#ef4444', bgColor: '#7f1d1d' };
      case 'improvement':
      case 'consistency':
      case 'study_time':
        return { emoji: '🟡', color: '#f59e0b', bgColor: '#78350f' };
      case 'excellent':
      case 'pattern':
      case 'engagement':
        return { emoji: '🟢', color: '#10b981', bgColor: '#064e3b' };
      case 'goal':
      case 'feature':
      case 'diversity':
        return { emoji: '🔵', color: '#3b82f6', bgColor: '#1e3a8a' };
      default:
        return { emoji: '⚪', color: '#94a3b8', bgColor: '#334155' };
    }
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

  // NEW: Refresh recommendations
  const refreshRecommendations = () => {
    console.log('🔄 Refreshing study recommendations');
    generateStudyRecommendations();
    Alert.alert('Updated', 'Study recommendations refreshed!');
  };

  // Refresh progress data
  const refreshProgress = async () => {
    if (!currentUser) return;
    
    setRefreshing(true);
    setDashboardLoading(true);
    setHistoryLoading(true);
    
    try {
      const userEmail = currentUser.email;
      await loadUserProgress(userEmail);
      
      await Promise.all([
        loadActivitiesManually(userEmail),
        loadExamsManually(userEmail),
        loadQuestionResultsManually(userEmail)
      ]);
      
      Alert.alert('Success', 'Progress data refreshed!');
    } catch (error) {
      console.error('Error refreshing progress:', error);
      Alert.alert('Error', 'Failed to refresh progress data');
    } finally {
      setRefreshing(false);
      setDashboardLoading(false);
      setHistoryLoading(false);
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

  // Test function to simulate search
  const addTestSearch = async () => {
    if (!currentUser) {
      Alert.alert('Error', 'No user logged in');
      return;
    }

    const testQueries = [
      'Traffic signs meanings',
      'Defensive driving techniques',
      'Road rules Kenya',
      'Parking regulations',
      'Speed limits'
    ];
    
    const randomQuery = testQueries[Math.floor(Math.random() * testQueries.length)];
    
    try {
      await recordSearchActivity(randomQuery);
      Alert.alert('Success', `Test search added: "${randomQuery}"`);
    } catch (error) {
      console.error('Error adding test search:', error);
      Alert.alert('Error', 'Failed to add test search');
    }
  };

  // Test dashboard metrics function
  const testDashboardMetrics = () => {
    console.log('🧪 Testing Dashboard Metrics:');
    console.log('- Total exams:', metrics.totalExams);
    console.log('- Average score:', metrics.averageScore);
    console.log('- Improvement:', metrics.improvement);
    console.log('- Trend:', metrics.performanceTrend);
    console.log('- Recent average:', metrics.recentAverage);
    console.log('- Passing streak:', metrics.passingStreak);
    console.log('- Passing rate:', metrics.passingRate + '%');
    
    Alert.alert(
      'Dashboard Test',
      `Metrics Summary:\n\n` +
      `Total Exams: ${metrics.totalExams}\n` +
      `Avg Score: ${metrics.averageScore}/42\n` +
      `Improvement: ${metrics.improvement >= 0 ? '+' : ''}${metrics.improvement}\n` +
      `Trend: ${metrics.performanceTrend}\n` +
      `Passing Streak: ${metrics.passingStreak}\n` +
      `Passing Rate: ${metrics.passingRate}%`
    );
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
            <TouchableOpacity onPress={addTestSearch} style={styles.debugButton}>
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
            <TouchableOpacity onPress={testDashboardMetrics} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>🧪 Test Metrics</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.debugInfo}>
          <Text style={styles.debugInfoTitle}>Current Stats (Real Data Only):</Text>
          <Text style={styles.debugInfoText}>Real Activities: {userActivities.filter(a => !a.test).length}</Text>
          <Text style={styles.debugInfoText}>Real Exams: {dailyHistory.filter(e => !e.test).length}</Text>
          <Text style={styles.debugInfoText}>Real Questions: {recentQuestionResults.filter(q => !q.test).length}</Text>
          <Text style={styles.debugInfoText}>Real Searches: {userActivities.filter(a => !a.test && a.activityType === 'search').length}</Text>
          <Text style={styles.debugInfoText}>Engagement: {engagementScore}%</Text>
          <Text style={styles.debugInfoText}>Study Time: {studyTime}m</Text>
          <Text style={styles.debugInfoText}>80% Qualified: {has80Percent ? '✅ YES' : '❌ NO'}</Text>
          <Text style={styles.debugInfoText}>Recommendations: {studyRecommendations.length}</Text>
          <Text style={styles.debugInfoText}>Goals: {personalizedGoals.length}</Text>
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

        {has80Percent && (
          <View style={styles.qualificationBadge}>
            <Text style={styles.qualificationText}>🎉 QUALIFIED FOR NTSA EXAMS!</Text>
            <Text style={styles.qualificationSubtext}>
              You've achieved 80% or higher in practice exams. You can now book your official NTSA exams.
            </Text>
          </View>
        )}
      </View>

      {/* Live Exam Performance */}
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

          {liveExamPerformance.weakAreas && liveExamPerformance.weakAreas.length > 0 && (
            <View style={styles.weakAreasContainer}>
              <Text style={styles.weakAreasTitle}>⚠️ NEEDS IMPROVEMENT</Text>
              {liveExamPerformance.weakAreas.map((area, index) => (
                <View key={index} style={styles.weakAreaItem}>
                  <Text style={styles.weakAreaTopic}>{area.topic}</Text>
                  <Text style={styles.weakAreaAccuracy}>{area.accuracy}% accuracy ({area.correctCount}/{area.totalQuestions})</Text>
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
        
        {dashboardLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color="#3b82f6" />
            <Text style={styles.loadingText}>Calculating metrics...</Text>
          </View>
        ) : (
          <>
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
          </>
        )}
      </View>

      {/* Enhanced Student Recommendations Section */}
      {studyRecommendations.length > 0 && (
        <View style={styles.recommendationsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.recommendationsTitle}>🎯 PERSONALIZED STUDY RECOMMENDATIONS</Text>
            <TouchableOpacity onPress={refreshRecommendations} style={styles.refreshButton}>
              <Text style={styles.refreshButtonText}>🔄</Text>
            </TouchableOpacity>
          </View>
          
          {studyRecommendations.map((rec, index) => {
            const style = getRecommendationStyle(rec.type);
            return (
              <View 
                key={index} 
                style={[
                  styles.recommendationCard,
                  { borderLeftColor: style.color, backgroundColor: style.bgColor }
                ]}
              >
                <View style={styles.recommendationHeader}>
                  <Text style={[styles.recommendationTitle, { color: style.color }]}>
                    {style.emoji} {rec.title}
                  </Text>
                  <View style={[styles.priorityBadge, { backgroundColor: style.color }]}>
                    <Text style={styles.priorityText}>P{rec.priority}</Text>
                  </View>
                </View>
                <Text style={styles.recommendationDescription}>
                  {rec.description}
                </Text>
                <View style={styles.recommendationAction}>
                  <Text style={styles.recommendationActionText}>
                    💡 {rec.action}
                  </Text>
                </View>
              </View>
            );
          })}
          
          {/* Study Pattern Insights */}
          {studyPattern && (
            <View style={styles.patternContainer}>
              <Text style={styles.patternTitle}>📊 YOUR STUDY PATTERN</Text>
              <View style={styles.patternGrid}>
                <View style={styles.patternItem}>
                  <Text style={styles.patternValue}>{studyPattern.mostActiveDay.name}s</Text>
                  <Text style={styles.patternLabel}>Most Active Day</Text>
                </View>
                <View style={styles.patternItem}>
                  <Text style={styles.patternValue}>{studyPattern.mostActiveHour.period}</Text>
                  <Text style={styles.patternLabel}>Best Study Time</Text>
                </View>
                <View style={styles.patternItem}>
                  <Text style={styles.patternValue}>{studyPattern.averageDailyStudyTime}m</Text>
                  <Text style={styles.patternLabel}>Daily Average</Text>
                </View>
              </View>
            </View>
          )}
          
          {/* Personalized Goals */}
          {personalizedGoals.length > 0 && (
            <View style={styles.goalsContainer}>
              <Text style={styles.goalsTitle}>🎯 YOUR LEARNING GOALS</Text>
              {personalizedGoals.map((goal, index) => (
                <View key={index} style={styles.goalCard}>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  <Text style={styles.goalDescription}>{goal.description}</Text>
                  <View style={styles.goalDetails}>
                    <Text style={styles.goalTarget}>🎯 {goal.target}</Text>
                    <Text style={styles.goalTimeframe}>⏰ {goal.timeframe}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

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

      {/* Recent Question Results */}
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

      {/* Trading History Section */}
      <View style={styles.tradingHistory}>
        <View style={styles.sectionHeader}>
          <Text style={styles.historyTitle}>📈 EXAM HISTORY</Text>
          <Text style={styles.historyCount}>
            {dailyHistory.filter(e => !e.test).length} attempts
            {historyLoading && ' (Loading...)'}
          </Text>
        </View>
        
        {historyLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color="#3b82f6" />
            <Text style={styles.loadingText}>Loading exam history...</Text>
          </View>
        ) : dailyHistory.filter(e => !e.test).length === 0 ? (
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
            
            let trend = 'neutral';
            if (index > 0 && realExams[index - 1]) {
              if (exam.score > realExams[index - 1].score) trend = 'up';
              else if (exam.score < realExams[index - 1].score) trend = 'down';
            }
            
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

      {/* Recent Activities */}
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
        
        <TouchableOpacity 
          style={[
            styles.tradeButton, 
            styles.secondaryButton
          ]}
          onPress={() => {
            console.log('🎯 Navigating to Ecitizen for NTSA booking');
            trackActivity('navigation', 1, { destination: 'ntsa_booking' });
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
          80% Qualification: {has80Percent ? '✅ QUALIFIED' : '❌ NOT QUALIFIED'} • Passing Rate: {metrics.passingRate}% • Recommendations: {studyRecommendations.length}
        </Text>
      </View>
    </ScrollView>
  );
}

// COMPLETE STYLES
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
  loadingState: {
    alignItems: 'center',
    padding: 20,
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
    marginTop: 30,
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
    flexWrap: 'wrap',
  },
  debugButton: {
    backgroundColor: '#334155',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    margin: 2,
    minWidth: '22%',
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
    minHeight: 200,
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
    minHeight: 150,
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
  recommendationsContainer: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f59e0b',
    letterSpacing: 0.5,
    flex: 1,
  },
  refreshButton: {
    padding: 6,
    backgroundColor: '#334155',
    borderRadius: 6,
    marginLeft: 10,
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#fbbf24',
  },
  recommendationCard: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  recommendationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  recommendationTitle: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  priorityText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
  recommendationDescription: {
    fontSize: 12,
    color: '#e2e8f0',
    marginBottom: 8,
    lineHeight: 16,
  },
  recommendationAction: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  recommendationActionText: {
    fontSize: 11,
    color: '#fbbf24',
    fontWeight: '600',
  },
  patternContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#0f172a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  patternTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3b82f6',
    marginBottom: 12,
    textAlign: 'center',
  },
  patternGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  patternItem: {
    alignItems: 'center',
    flex: 1,
  },
  patternValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  patternLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
  },
  goalsContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#0f172a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  goalsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10b981',
    marginBottom: 12,
    textAlign: 'center',
  },
  goalCard: {
    padding: 10,
    backgroundColor: '#1e293b',
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  goalTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 11,
    color: '#cbd5e1',
    marginBottom: 8,
    lineHeight: 14,
  },
  goalDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  goalTarget: {
    fontSize: 10,
    color: '#fbbf24',
    fontWeight: '500',
  },
  goalTimeframe: {
    fontSize: 10,
    color: '#94a3b8',
    fontStyle: 'italic',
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