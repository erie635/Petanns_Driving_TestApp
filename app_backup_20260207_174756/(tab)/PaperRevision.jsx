import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  BackHandler,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { LinearGradient } from 'expo-linear-gradient';

const PaperRevision = () => {
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [userData, setUserData] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const router = useRouter();
  const auth = getAuth();

  // ✅ SIMPLIFIED NAVIGATION FUNCTION - WORKS THE SAME ON ALL DEVICES
  const handleNavigateToFlashCard = () => {
    console.log('🔄 Navigating to Explore/FlashCard...');
    // Use router.replace for consistent navigation behavior
    router.push({pathname:"/home", params:{showQuestions: "false"}});
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    handleNavigateToFlashCard();
    return true; // Prevent default back behavior
  };

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, []);

  // ✅ CHECK CURRENT AUTHENTICATED USER
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('🔥 Authenticated user:', user.email);
        setCurrentUser(user);
        setUserEmail(user.email);
        // Store current user email immediately
        AsyncStorage.setItem('userEmail', user.email);
      } else {
        console.log('❌ No user authenticated');
        setCurrentUser(null);
        setUserEmail('');
      }
    });

    return () => unsubscribe();
  }, []);

  // ✅ STRICT FIREBASE FUNCTION TO CHECK COMPLETION STATUS
  const checkExamCompletionFromFirebase = async (email) => {
    try {
      if (!email) {
        console.log('❌ No email provided for Firebase check');
        return { completed: false, userData: null };
      }

      console.log('🔍 STRICT Checking completion status in Firebase for:', email);
      
      const userDocRef = doc(db, 'userProgress', email);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        console.log('📊 Firebase completion status:', userData.hasCompletedAllQuestions);
        console.log('👤 Full user data from Firebase:', userData);
        
        return { 
          completed: userData.hasCompletedAllQuestions === true, 
          userData: userData 
        };
      } else {
        console.log('📊 User not found in Firebase - NO ACCESS');
        return { completed: false, userData: null };
      }
    } catch (error) {
      console.error('❌ Error checking user completion status in Firebase:', error);
      return { completed: false, userData: null };
    }
  };

  useEffect(() => {
    checkExamCompletion();
  }, [currentUser]);

  const checkExamCompletion = async () => {
    try {
      setIsLoading(true);
      
      // Get user email from multiple sources with priority
      let email = '';
      
      // Priority 1: Currently authenticated user
      if (currentUser && currentUser.email) {
        email = currentUser.email;
        console.log('👤 Using authenticated user:', email);
      } 
      // Priority 2: Stored user email
      else {
        email = await AsyncStorage.getItem('userEmail');
        console.log('📧 Using stored user email:', email);
      }
      
      setUserEmail(email || 'Unknown User');
      
      if (email) {
        // STRICT Check if this specific user has completed all questions from Firebase
        const { completed, userData } = await checkExamCompletionFromFirebase(email);
        
        console.log('🔍 STRICT Checking PaperRevision access for:', email);
        console.log('📊 Final access status:', completed);
        
        if (completed && userData) {
          console.log('✅ Access GRANTED - User has completed all questions in Firebase');
          setIsExamCompleted(true);
          setUserData(userData);
          
          // Set up real-time listener for user data updates
          const userDocRef = doc(db, 'userProgress', email);
          const unsubscribe = onSnapshot(userDocRef, (doc) => {
            if (doc.exists()) {
              const updatedUserData = doc.data();
              console.log('🔥 Real-time user data update in PaperRevision:', updatedUserData);
              setUserData(updatedUserData);
              
              // Double-check completion status on real-time updates
              if (updatedUserData.hasCompletedAllQuestions !== true) {
                console.log('❌ Access REVOKED - User no longer has completion status');
                setIsExamCompleted(false);
                Alert.alert(
                  'Access Revoked',
                  'Your access to PaperRevision has been revoked. Please complete all questions again.',
                  [
                    { 
                      text: 'Go to Questions', 
                      onPress: () => {
                        handleNavigateToFlashCard();
                      }
                    }
                  ]
                );
              }
            } else {
              console.log('❌ Access REVOKED - User document deleted');
              setIsExamCompleted(false);
              Alert.alert(
                'Access Revoked',
                'Your access to PaperRevision has been revoked. Please complete all questions again.',
                [
                  { 
                    text: 'Go to Questions', 
                    onPress: () => {
                      handleNavigateToFlashCard();
                    }
                  }
                ]
              );
            }
          });

          return () => unsubscribe();
        } else {
          console.log('❌ Access DENIED - User has not completed all questions');
          setIsExamCompleted(false);
          setUserData(null);
          
          // Show access denied immediately
          Alert.alert(
            'Access Denied',
            `Hello ${email.split('@')[0]}, you need to complete all 42 questions before accessing the revision page.\n\nYour current status: NOT COMPLETED\n\nPlease complete the exam first.`,
            [
              { 
                text: 'Go to Questions', 
                onPress: () => {
                  handleNavigateToFlashCard();
                }
              }
            ]
          );
        }
      } else {
        console.log('❌ No user email found - NO ACCESS');
        setIsExamCompleted(false);
        Alert.alert(
          'Access Denied',
          'User not identified. Please log in and complete the exam first to access revision materials.',
          [
            { 
              text: 'OK', 
              onPress: () => {
                handleNavigateToFlashCard();
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error checking exam completion:', error);
      Alert.alert('Error', 'Failed to check exam status. Please try again.');
      setIsExamCompleted(false);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ STRICT ACCESS CONTROL - Show loading until verification complete
  if (isLoading) {
    return (
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={styles.loadingContainer}
      >
        <ActivityIndicator size="large" color="#0075ff" />
        <Text style={styles.loadingText}>Verifying your access...</Text>
        <Text style={styles.loadingSubText}>Checking completion status in Firebase</Text>
      </LinearGradient>
    );
  }

  // ✅ STRICT ACCESS CONTROL - Only show content if user has completed questions
  if (!isExamCompleted || !userData) {
    const displayName = userEmail ? userEmail.split('@')[0] : 'Student';
    
    return (
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={styles.accessDeniedContainer}
      >
        <Text style={styles.accessDeniedTitle}>📚 Test Revision</Text>
        <Text style={styles.accessDeniedText}>
          Hello {displayName}, access to PaperRevision is strictly restricted.
        </Text>
        
        <View style={styles.accessInfo}>
          <Text style={styles.accessInfoTitle}>Access Requirements:</Text>
          <Text style={styles.accessInfoItem}>✅ Complete all 42 questions</Text>
          <Text style={styles.accessInfoItem}>✅ Pass the exam</Text>
          <Text style={styles.accessInfoItem}>✅ Your progress saved in Firebase</Text>
        </View>

        {userEmail && (
          <Text style={styles.userEmailText}>
            Current User: {userEmail}
          </Text>
        )}
        
        <Text style={styles.accessDeniedSubText}>
          Your current status: ❌ NOT COMPLETED
        </Text>
        
        <TouchableOpacity 
          style={styles.goToQuestionsButton}
          onPress={handleNavigateToFlashCard}
        >
          <Text style={styles.goToQuestionsText}>Go to Questions</Text>
        </TouchableOpacity>

        {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBackPress}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  // ✅ Only show content if user has completed questions and data is available
  const displayName = userData?.displayName || userEmail.split('@')[0] || 'Student';
  const userScore = userData?.score || 0;
  const userPercentage = userData?.percentage || '0';
  const completedDate = userData?.completedOn || userData?.completedAt ? new Date(userData.completedAt).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : 'Unknown date';

  return (
    <LinearGradient
      colors={['#fff', '#3895d3', '#000000']}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Header with User Info */}
          <View style={styles.header}>
            {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
            <TouchableOpacity 
              style={styles.backButton}
              onPress={handleBackPress}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.headerText}>📚 Test Revision</Text>
            {userEmail && (
              <View style={styles.userInfoSection}>
                <Text style={styles.userInfo}>
                  ✅ Access granted for: {displayName}
                </Text>
                <Text style={styles.userEmail}>
                  📧 {userEmail}
                </Text>
                <Text style={styles.userScore}>
                  📊 Score: {userScore}/42 ({userPercentage}%)
                </Text>
                <Text style={styles.completionDate}>
                  📅 Completed: {completedDate}
                </Text>
              </View>
            )}
            <Text style={styles.firebaseStatus}>
        
            </Text>
          </View>

          {/* Completion Status */}
          <View style={styles.completionBanner}>
            <Text style={styles.completionText}>
              🎉 Congratulations {displayName}! You have completed all 42 questions! ✅
            </Text>
          </View>

          {/* Question 1 */}
          <Text style={styles.questionText}>1: What is the traffic rule that drivers must follow in Kenya?</Text>
          <Text style={styles.correctAnswer}>✓ Keeping left.</Text>
          <Text style={styles.wrongAnswer}>✗ Heading to the left.</Text>
          <Text style={styles.wrongAnswer}>✗ Keeping left unless overtaking.</Text>

          {/* Question 2 */}
          <Text style={styles.questionText}>2: Describe this road sign?</Text>
          <Text style={styles.correctAnswer}>✓ Stop sign</Text>
          <Text style={styles.wrongAnswer}>✗ Yield</Text>
          <Text style={styles.wrongAnswer}>✗ No Entry</Text>

          {/* Question 3 */}
          <Text style={styles.questionText}>3: Under what circumstances are you allowed to overtake another vehicle on the left?</Text>
          <Text style={styles.correctAnswer}>✓ When instructed by the police officer in uniform to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left.</Text>
          <Text style={styles.wrongAnswer}>✗ When instructed by the police officer to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left.</Text>
          <Text style={styles.wrongAnswer}>✗ When instructed by the police officer to do so, on one way traffic road and when your car has problem.</Text>

          {/* Question 4 */}
          <Text style={styles.questionText}>4: Why is it important to look right when approaching a junction?</Text>
          <Text style={styles.correctAnswer}>✓ Because it is where the danger comes from.</Text>
          <Text style={styles.wrongAnswer}>✗ Because it is close us.</Text>
          <Text style={styles.wrongAnswer}>✗ Because we always keep left.</Text>

          {/* Question 5 */}
          <Text style={styles.questionText}>5: Under what circumstances are you not required to drive with your lights on during the day</Text>
          <Text style={styles.wrongAnswer}>✗ When it is foggy.</Text>
          <Text style={styles.correctAnswer}>✓ When driving on a one way traffic road.</Text>
          <Text style={styles.wrongAnswer}>✗ During heavy rainfall.</Text>

          {/* Question 6 */}
          <Text style={styles.questionText}>6: Give the main reason why the vehicles are taken for inspection?</Text>
          <Text style={styles.wrongAnswer}>✗ To detect potential dangerous effects and issues before vehicle get on the road and make sure the car is easy to drive.</Text>
          <Text style={styles.wrongAnswer}>✗ To detect potential dangerous effects and issues before vehicle get on the road and increase the performance of the car.</Text>
          <Text style={styles.correctAnswer}>✓ To detect potential dangerous effects and issues before vehicle get on the road.</Text>

          {/* Question 7 */}
          <Text style={styles.questionText}>7: What is the maximum speed limit for a saloon car on a highway?</Text>
          <Text style={styles.wrongAnswer}>✗ 80Kph</Text>
          <Text style={styles.correctAnswer}>✓ 110Kph.</Text>
          <Text style={styles.wrongAnswer}>✗ 50Kph</Text>

          {/* Question 8 */}
          <Text style={styles.questionText}>8: What types of parking are represented on a model town board?</Text>
          <Text style={styles.correctAnswer}>✓ Flash parking and angle parking zone.</Text>
          <Text style={styles.wrongAnswer}>✗ Angle parking, controlled parking and flash parking zone.</Text>
          <Text style={styles.wrongAnswer}>✗ Flash parking, ample parking and uncontrolled parking.</Text>

          {/* Question 9 */}
          <Text style={styles.questionText}>9: In a traffic light, what does the amber signal indicate (STOP), and under what circumstances are you allowed to proceed instead of stopping?</Text>
          <Text style={styles.wrongAnswer}>✗ Unless you are driving fire machine vehicles.</Text>
          <Text style={styles.correctAnswer}>✓ Unless you have crossed the white line.</Text>
          <Text style={styles.wrongAnswer}>✗ Unless the road is clear.</Text>

          {/* Question 10 */}
          <Text style={styles.questionText}>10: What is a life saver in the context of driving?</Text>
          <Text style={styles.correctAnswer}>✓ It is a special Portable warning sign carried in vehicle placed 50mts in front or behind the car in case of brake down.</Text>
          <Text style={styles.wrongAnswer}>✗ A portable warning sign placed 50mts in front and behind the car in case of brake down.</Text>
          <Text style={styles.wrongAnswer}>✗ A warning sign placed 50mts in front and behind the car in case of accident.</Text>

          {/* Question 11 */}
          <Text style={styles.questionText}>11: What are the major road signs?</Text>
          <Text style={styles.wrongAnswer}>✗ A drift and Hazard ahead sigh.</Text>
          <Text style={styles.correctAnswer}>✓ Stop sign and Give Way Sign.</Text>
          <Text style={styles.wrongAnswer}>✗ No stopping, No waiting and No parking sign.</Text>

          {/* Question 12 */}
          <Text style={styles.questionText}>12: What are the important tools needed to be carried in a vehicle while driving?</Text>
          <Text style={styles.correctAnswer}>✓ Wheel spanner, Jack and Spare wheel.</Text>
          <Text style={styles.wrongAnswer}>✗ Wheel spanner, Insurance certificate and Jack.</Text>
          <Text style={styles.wrongAnswer}>✗ Spare wheel, Wheel spanner and Road licence.</Text>

          {/* Question 13 */}
          <Text style={styles.questionText}>13: What is the difference between turning left and passing on the left?</Text>
          <Text style={styles.wrongAnswer}>✗ Turning left is automatically going to the same direction while passing left is going to the same direction but using left side.</Text>
          <Text style={styles.wrongAnswer}>✗ Turning left is automatically changing lanes while passing left is going to the same direction but using left side.</Text>
          <Text style={styles.correctAnswer}>✓ Turning left is automatically changing direction while passing left is going to the same direction but using left side.</Text>

          {/* Question 14 */}
          <Text style={styles.questionText}>14: What is the procedure when turning to the right or left?</Text>
          <Text style={styles.wrongAnswer}>✗ Be on the extreme right when checking the vehicles from left.</Text>
          <Text style={styles.wrongAnswer}>✗ Check both side if the road is clear then proceed.</Text>
          <Text style={styles.correctAnswer}>✓ Be on the extreme left for going to the left and extreme right when going to the right.</Text>

          {/* Question 15 */}
          <Text style={styles.questionText}>15: Into how many groups are road signs categorized? Name them.</Text>
          <Text style={styles.wrongAnswer}>✗ 3_Mandatory signs, Informatory Signs and Advance road signs.</Text>
          <Text style={styles.correctAnswer}>✓ 3_Mandatory signs, Informatory Signs and hazard informative signs.</Text>
          <Text style={styles.wrongAnswer}>✗ 3_Mandatory signs, Informatory Signs and No entry sign.</Text>

          {/* Question 16 */}
          <Text style={styles.questionText}>16: How should you park a vehicle on a downhill?</Text>
          <Text style={styles.wrongAnswer}>✗ I slow down the car, stop turn the wheels facing the cub engage revers gear switch off the car and get out from the car.</Text>
          <Text style={styles.wrongAnswer}>✗ I slow down the car, stop turn the wheels facing the cub I switch off the car and look over my shoulder then I get out from the car.</Text>
          <Text style={styles.correctAnswer}>✓ I slow down the car, stop turn the wheels facing the cub, engage revers gear I switch off the car then look over my shoulder and get out from the car.</Text>

          {/* Question 17 */}
          <Text style={styles.questionText}>17: What is the definition of the term 'highway code'?</Text>
          <Text style={styles.wrongAnswer}>✗ It is the booklet checked and passed by the NTSA for the safe use of road users.</Text>
          <Text style={styles.correctAnswer}>✓ It is the booklet checked and passed by the parliament for the safe use of road users.</Text>
          <Text style={styles.wrongAnswer}>✗ It is the booklet that defines the rules and regulation of driving.</Text>

          {/* Question 18 */}
          <Text style={styles.questionText}>18: A saloon car has seven lights; what are the specific types?</Text>
          <Text style={styles.correctAnswer}>✓ Parking light, Dim light, Reverse light, Hazard light, Full light, Indicator light and Number plate light.</Text>
          <Text style={styles.wrongAnswer}>✗ Parking light, Dim light, Sport light, Revers light, Indicator light, Hazard light and Full light.</Text>
          <Text style={styles.wrongAnswer}>✗ Parking light, Dim light, Reverse light, Hazard light, Full light, Dashboard light and Number plate light.</Text>

          {/* Question 19 */}
          <Text style={styles.questionText}>19: What does the term 'creeping' mean in driving?</Text>
          <Text style={styles.correctAnswer}>✓ It is the movement of the vehicle without driver's notice.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving a car at high speed when clutch is pressed in.</Text>
          <Text style={styles.wrongAnswer}>✗ It is driving a car at a high speed when brake pedals are pressed in.</Text>

          {/* Question 20 */}
          <Text style={styles.questionText}>20: What are the four effect of alcohol in driving?</Text>
          <Text style={styles.wrongAnswer}>✗ Being too accurate, Coordination, Difficulty in concentration and Slow reaction time.</Text>
          <Text style={styles.correctAnswer}>✓ Vision, Coordination, Difficulty concentration and Slow reaction time.</Text>
          <Text style={styles.wrongAnswer}>✗ Coordination, Vision, Excess energy appliance and Over exited.</Text>

          {/* Question 21 */}
          <Text style={styles.questionText}>21: What are the three major causes of road accidents in Kenya?</Text>
          <Text style={styles.correctAnswer}>✓ Over loading, Careless driving and Over speeding.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving slowly, Over loading and Careless driving.</Text>
          <Text style={styles.wrongAnswer}>✗ Over loading, Condition of the road and driving slowly.</Text>

          {/* Question 22 */}
          <Text style={styles.questionText}>22: What is the function of the clutch pedal in a manual vehicle?</Text>
          <Text style={styles.wrongAnswer}>✗ It's used for connecting the gearbox and the Engine.</Text>
          <Text style={styles.wrongAnswer}>✗ It is used for changing gears.</Text>
          <Text style={styles.correctAnswer}>✓ It's used for connecting and disconnecting the gearbox from the engine.</Text>

          {/* Question 23 */}
          <Text style={styles.questionText}>23: Provide five ways to keep your vehicle roadworthy.</Text>
          <Text style={styles.wrongAnswer}>✗ Regularly checkup on oil, tires, brake lights and prayer.</Text>
          <Text style={styles.correctAnswer}>✓ Regularly checkup on oil, tires, brake lights and lights.</Text>
          <Text style={styles.wrongAnswer}>✗ Regularly checkup on oil, lanes, brake lights and lights.</Text>

          {/* Question 24 */}
          <Text style={styles.questionText}>24: Why is it important to use coolant instead of water to cool the vehicle engine?</Text>
          <Text style={styles.wrongAnswer}>✗ Coolant has higher heat capacity than water.</Text>
          <Text style={styles.correctAnswer}>✓ Coolant has a higher boiling point and can better withstand high temperatures.</Text>
          <Text style={styles.wrongAnswer}>✗ Coolant keeps you off from checking your radiator everyday.</Text>

          {/* Question 25 */}
          <Text style={styles.questionText}>25: What is a lane?</Text>
          <Text style={styles.wrongAnswer}>✗ It is divided by the lines.</Text>
          <Text style={styles.correctAnswer}>✓ It is the path followed by the vehicles.</Text>
          <Text style={styles.wrongAnswer}>✗ It is found on a one way traffic road.</Text>

          {/* Question 26 */}
          <Text style={styles.questionText}>26: How many eyes does the driver have?</Text>
          <Text style={styles.correctAnswer}>✓ Three (two natural eyes and mirrors).</Text>
          <Text style={styles.wrongAnswer}>✗ Three (two natural and artificial).</Text>
          <Text style={styles.wrongAnswer}>✗ Three (one natural and two side mirrors).</Text>

          {/* Question 27 */}
          <Text style={styles.questionText}>27: Which one is the MOST important road sign?</Text>
          <Text style={styles.wrongAnswer}>✗ Mandatory signs.</Text>
          <Text style={styles.wrongAnswer}>✗ Stop sign</Text>
          <Text style={styles.correctAnswer}>✓ The road sign right in front of you.</Text>

          {/* Question 28 */}
          <Text style={styles.questionText}>28: Which of the following is not a 'don't' when holding the steering wheel clockwise?</Text>
          <Text style={styles.wrongAnswer}>✗ Controlling with elbow.</Text>
          <Text style={styles.correctAnswer}>✓ Holding steering ten to two or quarter to three.</Text>
          <Text style={styles.wrongAnswer}>✗ Holding steering with one hand.</Text>

          {/* Question 29 */}
          <Text style={styles.questionText}>29: In one-way traffic, what does a continuous white line down the center signify?</Text>
          <Text style={styles.wrongAnswer}>✗ It means no changing lanes.</Text>
          <Text style={styles.wrongAnswer}>✗ It means you can change lanes only it is safe to do so.</Text>
          <Text style={styles.correctAnswer}>✓ It means no changing lanes or overtaking.</Text>

          {/* Question 30 */}
          <Text style={styles.questionText}>30: What is the meaning of yellow line down the road?</Text>
          <Text style={styles.wrongAnswer}>✗ It means there is no overtaking.</Text>
          <Text style={styles.correctAnswer}>✓ It divides the two way traffic into equal.</Text>
          <Text style={styles.wrongAnswer}>✗ It means there is no overtaking or crossing.</Text>

          {/* Question 31 */}
          <Text style={styles.questionText}>31: What is the traffic light sequence?</Text>
          <Text style={styles.wrongAnswer}>✗ Green, Green and Amber back to Red.</Text>
          <Text style={styles.correctAnswer}>✓ Red, Red and Amber, Green, Amber back to Red.</Text>
          <Text style={styles.wrongAnswer}>✗ Red, Red and Green then Amber.</Text>

          {/* Question 32 */}
          <Text style={styles.questionText}>32: What are the three rules of the Model Theory Board?</Text>
          <Text style={styles.wrongAnswer}>✗ Use the shortest route, use longest route and never revers the car on model town board.</Text>
          <Text style={styles.wrongAnswer}>✗ Use the shortest route, use the longest route and enter the parking through entrance and leave by the exit.</Text>
          <Text style={styles.correctAnswer}>✓ Use the shortest route, use the longest route and use the parking as the last option.</Text>

          {/* Question 33 */}
          <Text style={styles.questionText}>33: The following are the reasons why we use side mirror when driving except?</Text>
          <Text style={styles.correctAnswer}>✓ When another car is coming from behind.</Text>
          <Text style={styles.wrongAnswer}>✗ When overtaking or changing lanes.</Text>
          <Text style={styles.wrongAnswer}>✗ When stopping.</Text>

          {/* Question 34 */}
          <Text style={styles.questionText}>34: What are the four common mistakes made when approaching a roundabout?</Text>
          <Text style={styles.wrongAnswer}>✗ Changing lanes on the round about.</Text>
          <Text style={styles.correctAnswer}>✓ Observing the traffic from left,changing lanes, exit and entering through wrong lane.</Text>
          <Text style={styles.wrongAnswer}>✗ Exit using wrong lane.</Text>

          {/* Question 35 */}
          <Text style={styles.questionText}>35: What does ABS stand for?</Text>
          <Text style={styles.wrongAnswer}>✗ Airbag Breaking System.</Text>
          <Text style={styles.wrongAnswer}>✗ Automobile Breaking System.</Text>
          <Text style={styles.correctAnswer}>✓ Automatic Braking System.</Text>

          {/* Question 36 */}
          <Text style={styles.questionText}>36: Under what circumstances are you not allowed to drive, even if you have the valid required documents?</Text>
          <Text style={styles.wrongAnswer}>✗ When licence expired, when Drunk and when Under drugs fatigue.</Text>
          <Text style={styles.wrongAnswer}>✗ When sick, when you involve in accident and when Under drugs fatigue.</Text>
          <Text style={styles.correctAnswer}>✓ When sick, when Drunk and when Under drugs fatigue.</Text>

          {/* Question 37 */}
          <Text style={styles.questionText}>37: Which vehicles have the right of way?</Text>
          <Text style={styles.wrongAnswer}>✗ Ambulance, Fire engine, Presidential escort and Police car.</Text>
          <Text style={styles.wrongAnswer}>✗ Ambulance, Fire engine, Presidential escort with police motorbikes around and Police car.</Text>
          <Text style={styles.correctAnswer}>✓ Ambulance, Fire engine, presidential escort and police car when the siren is on.</Text>

          {/* Question 38 */}
          <Text style={styles.questionText}>38: Name three documents which must be valid before you are allowed to drive.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving licence, Insurance and Road licence.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving licence, Insurance and Inspection certificate.</Text>
          <Text style={styles.correctAnswer}>✓ Valid Driving licence, Valid Insurance and Valid Inspection certificate.</Text>

          {/* Question 39 */}
          <Text style={styles.questionText}>39: What is a three-point turn?</Text>
          <Text style={styles.correctAnswer}>✓ It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear.</Text>
          <Text style={styles.wrongAnswer}>✗ It is the standard method of turning a vehicle around to face the opposite direction using forwarding and reverse gear.</Text>
          <Text style={styles.wrongAnswer}>✗ It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear and car camera.</Text>

          {/* Question 40 */}
          <Text style={styles.questionText}>40: Why should we observe regulatory signs?</Text>
          <Text style={styles.wrongAnswer}>✗ Because they warn us of the danger.</Text>
          <Text style={styles.correctAnswer}>✓ Because they are signs to be observed.</Text>
          <Text style={styles.wrongAnswer}>✗ Because they are circular in shape.</Text>

          {/* Question 41 */}
          <Text style={styles.questionText}>41: Why are the headlights of motorbikes always on, even during the daytime?</Text>
          <Text style={styles.wrongAnswer}>✗ For their safety.</Text>
          <Text style={styles.wrongAnswer}>✗ Because they are always on reflector jacket.</Text>
          <Text style={styles.correctAnswer}>✓ To make them visible by other road users.</Text>

          {/* Question 42 */}
          <Text style={styles.questionText}>42: What is the speed limit in urban areas?</Text>
          <Text style={styles.wrongAnswer}>✗ 110kp/h</Text>
          <Text style={styles.correctAnswer}>✓ 50 km/h</Text>
          <Text style={styles.wrongAnswer}>✗ 80kp/h</Text>

        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: Platform.OS === "web" ? '100vw' : '100%',
    marginLeft: Platform.OS === "web" ? 'calc(-50vw + 50%)' : 0,
    left: Platform.OS === "web" ? 0 : 'auto',
    right: Platform.OS === "web" ? 0 : 'auto',
    position: Platform.OS === "web" ? 'relative' : 'static',
    alignSelf: "stretch",
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    width: Platform.OS === "web" ? '100vw' : '100%',
    marginLeft: Platform.OS === "web" ? 'calc(-50vw + 50%)' : 0,
    left: Platform.OS === "web" ? 0 : 'auto',
    right: Platform.OS === "web" ? 0 : 'auto',
    position: Platform.OS === "web" ? 'relative' : 'static',
    alignSelf: "stretch",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
  },
  loadingSubText: {
    marginTop: 8,
    fontSize: 12,
    color: '#F0F0F0',
    textAlign: 'center',
  },
  accessDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    width: Platform.OS === "web" ? '100vw' : '100%',
    marginLeft: Platform.OS === "web" ? 'calc(-50vw + 50%)' : 0,
    left: Platform.OS === "web" ? 0 : 'auto',
    right: Platform.OS === "web" ? 0 : 'auto',
    position: Platform.OS === "web" ? 'relative' : 'static',
    alignSelf: "stretch",
  },
  accessDeniedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 14,
  },
  accessDeniedText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#000',
    marginBottom: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  accessInfo: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  accessInfoTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 6,
  },
  accessInfoItem: {
    fontSize: 11,
    color: '#856404',
    marginBottom: 4,
  },
  userEmailText: {
    fontSize: 12,
    color: '#000',
    marginBottom: 8,
    fontWeight: '600',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 4,
  },
  accessDeniedSubText: {
    fontSize: 12,
    textAlign: 'center',
    color: '#FF6B6B',
    marginBottom: 18,
    lineHeight: 18,
    fontWeight: '600',
  },
  goToQuestionsButton: {
    backgroundColor: '#0075ff',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  goToQuestionsText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'center',
  },
  backButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: 14,
  },
  header: {
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1b0606ff',
    marginBottom: 10,
  },
  userInfoSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  userInfo: {
    fontSize: 14,
    color: '#6c8d6cff',
    fontWeight: '600',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 12,
    color: '#5c5252ff',
    marginBottom: 4,
  },
  userScore: {
    fontSize: 12,
    color: '#35a1ccff',
    fontWeight: '600',
    marginBottom: 4,
  },
  completionDate: {
    fontSize: 11,
    color: '#5c5252ff',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  firebaseStatus: {
    fontSize: 11,
    color: '#ff6b35',
    fontWeight: '600',
  },
  completionBanner: {
    backgroundColor: 'rgba(212, 237, 218, 0.9)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  completionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#155724',
    textAlign: 'center',
  },
  questionText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#014421',
    marginTop: 8,
  },
  correctAnswer: {
    fontSize: 14,
    color: '#014421',
    marginTop: 8,
  },
  wrongAnswer: {
    fontSize: 14,
    color: '#ff0000',
    marginTop: 8,
  },
  footer: {
    marginTop: 18,
    padding: 14,
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#2d5016',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  firebaseFooterText: {
    fontSize: 12,
    color: '#ff6b35',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  userStats: {
    fontSize: 12,
    color: '#2d5016',
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default PaperRevision;