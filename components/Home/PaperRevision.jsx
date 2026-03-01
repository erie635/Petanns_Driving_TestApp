import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  BackHandler,
  Alert,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { initializeApp, getApps } from 'firebase/app';
import { LinearGradient } from 'expo-linear-gradient';

// ------------------ Firebase Configuration (copied from your config file) ------------------
const firebaseConfig = {
  apiKey: "AIzaSyBM2yGqWQ3nzs2nWLzMT2Jor3zvfN95ScA",
  authDomain: "harmflow-driving-school-test.firebaseapp.com",
  projectId: "harmflow-driving-school-test",
  storageBucket: "harmflow-driving-school-test.firebasestorage.app",
  messagingSenderId: "330544758296",
  appId: "1:330544758296:web:22096789c88a54c3590d6d",
  measurementId: "G-ZNBJNZN10N"
};

// ✅ Initialize Firebase (safe – avoids duplicate app error)
if (!getApps().length) {
  initializeApp(firebaseConfig);
}
// -----------------------------------------------------------------------------------------

const PaperRevisionScreen = ({ user }) => {
  const [hasCompletedAllQuestions, setHasCompletedAllQuestions] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userStatus, setUserStatus] = useState(null);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const router = useRouter();

  // ✅ Listen to Firebase Auth state
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        console.log('🔥 Auth state changed – user:', firebaseUser.email);
        setAuthUser(firebaseUser);
      } else {
        console.log('❌ No authenticated user');
        setAuthUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authLoading) {
      checkCompletionStatus();
    }
    
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => backHandler.remove();
  }, [user, authUser, authLoading]);

  // ✅ Check completion status (Firebase + AsyncStorage)
  const checkCompletionStatus = async () => {
    try {
      setIsLoading(true);
      
      const currentUser = user || authUser;
      console.log('🔍 Checking PaperRevision access...');
      console.log('🔍 User:', currentUser?.email);
      
      if (currentUser && currentUser.email) {
        // AsyncStorage check (debug)
        const userCompletionKey = `hasCompletedAllQuestions_${currentUser.email}`;
        console.log('🔍 Looking for completion key:', userCompletionKey);
        
        const completed = await AsyncStorage.getItem(userCompletionKey);
        console.log('🔍 Found completion status:', completed);
        
        const allKeys = await AsyncStorage.getAllKeys();
        const completionKeys = allKeys.filter(key => key.includes('hasCompletedAllQuestions'));
        console.log('🔍 All completion keys in storage:', completionKeys);

        // Firebase verification
        let firebaseCompleted = false;
        try {
          const db = getFirestore();
          const userDocRef = doc(db, 'userProgress', currentUser.email);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            firebaseCompleted = data.hasCompletedAllQuestions === true;
            console.log('🔍 Firebase completion status:', firebaseCompleted);
            console.log('👤 Firebase user data:', data);
          } else {
            console.log('🔍 No Firebase document found for user');
          }
        } catch (fbError) {
          console.error('❌ Firebase check error:', fbError);
        }

        setUserStatus({
          email: currentUser.email,
          key: userCompletionKey,
          completed: completed === 'true',
          foundInStorage: completionKeys.includes(userCompletionKey),
          firebaseCompleted: firebaseCompleted,
        });

        // FINAL ACCESS DECISION based on Firebase
        if (firebaseCompleted) {
          console.log('✅ ACCESS GRANTED - User has completed all questions (verified by Firebase)');
          setHasCompletedAllQuestions(true);
        } else {
          console.log('❌ ACCESS DENIED - User has not completed all questions (Firebase)');
          setHasCompletedAllQuestions(false);
        }
      } else {
        console.log('❌ No user email provided');
        setHasCompletedAllQuestions(false);
        setUserStatus({
          email: null,
          completed: false,
          foundInStorage: false,
          firebaseCompleted: false,
        });
        Alert.alert(
          "User Not Identified",
          "Please login again to access PaperRevision materials.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      }
    } catch (error) {
      console.error('❌ Error checking completion status:', error);
      setHasCompletedAllQuestions(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    router.back();
    return true;
  };

  const handleRetryCheck = () => {
    checkCompletionStatus();
  };

  const handleGoToTestExams = async () => {
    setIsPaymentLoading(true);
    try {
      const currentUser = getAuth().currentUser;
      if (!currentUser) {
        Alert.alert('Login Required', 'Please log in to access exams.');
        return;
      }
      const db = getFirestore();
      const paymentsRef = collection(db, 'payments');
      const paymentQuery = query(
        paymentsRef,
        where('email', '==', currentUser.email),
        where('status', 'in', ['success', 'completed', 'paid'])
      );
      const querySnapshot = await getDocs(paymentQuery);
      if (!querySnapshot.empty) {
        router.push('/Questions');
      } else {
        router.push('/Pay');
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      Alert.alert('Error', 'Could not verify payment status. Please try again.');
    } finally {
      setIsPaymentLoading(false);
    }
  };

  // ----- GRADIENT WRAPPER (same as Questions.jsx) -----
  const gradientStyle = {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
  };

  // ----- LOADING STATE -----
  if (isLoading || authLoading) {
    return (
      <View style={{ flex: 1 }}>
        <LinearGradient
          colors={['#fff', '#3895d3', '#000000']}
          locations={[0.03, 0.57, 0.97]}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
          style={gradientStyle}
        />
        <View style={styles.container}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingTitle}>Checking Your Progress</Text>
            {(user || authUser) && (
              <View style={styles.userInfoBox}>
                <Text style={styles.userInfoText}>👤 User: {(user || authUser)?.email}</Text>
                <Text style={styles.checkingText}>Checking completion status...</Text>
              </View>
            )}
            <Text style={styles.loadingText}>
              Please wait while we verify your question completion status...
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // ----- LOCKED STATE -----
  if (!hasCompletedAllQuestions) {
    const displayEmail = (user || authUser)?.email || 'Unknown';
    const displayName = displayEmail.split('@')[0] || 'Student';

    return (
      <View style={{ flex: 1 }}>
        <LinearGradient
          colors={['#fff', '#3895d3', '#000000']}
          locations={[0.03, 0.57, 0.97]}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
          style={gradientStyle}
        />
        <View style={styles.container}>
          <View style={styles.lockedContainer}>
            <Text style={styles.lockedTitle}>PaperRevision Locked 🔒</Text>
            
            {userStatus && (
              <View style={styles.userStatusBox}>
                <Text style={styles.userStatusTitle}>User Status:</Text>
                <Text style={styles.userStatusText}>Email: {userStatus.email}</Text>
                <Text style={styles.userStatusText}>
                  Storage Key: {userStatus.key}
                </Text>
                <Text style={[
                  styles.completionStatus,
                  userStatus.completed ? styles.statusCompleted : styles.statusNotCompleted
                ]}>
                  {userStatus.completed ? '✅ Questions Completed (AsyncStorage)' : '❌ Questions Not Completed (No Data)'}
                </Text>
                <Text style={styles.storageStatus}>
                  {userStatus.foundInStorage ? '✅ Key found in storage' : '❌ Key not found in storage'}
                </Text>
                <Text style={[
                  styles.completionStatus,
                  userStatus.firebaseCompleted ? styles.statusCompleted : styles.statusNotCompleted
                ]}>
                  {userStatus.firebaseCompleted ? '✅ Questions Completed (Firebase)' : '❌ Complete Your Questions First.'}
                </Text>
              </View>
            )}

            <Text style={styles.lockedText}>
              Hello {displayName}, you need to complete all 42 questions in the practice test first to unlock the PaperRevision section.
            </Text>
            
            <Text style={styles.instructionText}>
              • Complete all 42 questions{"\n"}
              • Finish the exam{"\n"}
              • Your progress will be saved automatically{"\n"}
              • Return here to access PaperRevision
            </Text>

            <TouchableOpacity 
              style={styles.goToTestButton}
              onPress={handleGoToTestExams}
              disabled={isPaymentLoading}
            >
              {isPaymentLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.goToTestButtonText}>Go to Test Exams</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.retryButton}
              onPress={handleRetryCheck}
            >
              <Text style={styles.retryButtonText}>Retry Check</Text>
            </TouchableOpacity>

            {(user || authUser) && (
              <View style={styles.debugInfo}>
                <Text>
                  Terms and Conditions for User Reserved: {(user || authUser)?.email}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  }

  // ----- UNLOCKED STATE -----
  const displayEmail = (user || authUser)?.email || '';
  const displayName = displayEmail.split('@')[0] || 'Student';
  const userScore = userStatus?.firebaseCompleted ? (userStatus?.score || 0) : 0; // optional
  const userPercentage = userStatus?.percentage || '0';
  const completedDate = userStatus?.lastCompleted || 'Unknown';

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={gradientStyle}
      />
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Back Button (same as Questions) */}
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerText}>PaperRevision ✅</Text>
            {displayEmail && (
              <View style={styles.userWelcomeContainer}>
                <Text style={styles.userWelcome}>
                  Welcome back, {displayName}!
                </Text>
                <Text style={styles.accessGrantedText}>
                  ✅ Access Granted - You have completed all questions
                </Text>
              </View>
            )}
            <Text style={styles.subtitle}>
              You have successfully completed all questions. Here are the correct answers for review.
            </Text>
          </View>

          {/* All 42 Questions with Answers */}
          <Text style={styles.questionText}>1: What is the traffic rule that drivers must follow in Kenya?</Text>
          <Text style={styles.correctAnswer}>✓ Keeping left.</Text>
          <Text style={styles.wrongAnswer}>✗ Heading to the left.</Text>
          <Text style={styles.wrongAnswer}>✗ Keeping left unless overtaking.</Text>

          <Text style={styles.questionText}>2: Describe this road sign?</Text>
          <Text style={styles.correctAnswer}>✓ Stop sign</Text>
          <Text style={styles.wrongAnswer}>✗ Yield</Text>
          <Text style={styles.wrongAnswer}>✗ No Entry</Text>

          <Text style={styles.questionText}>3: Under what circumstances are you allowed to overtake another vehicle on the left?</Text>
          <Text style={styles.correctAnswer}>✓ When instructed by the police officer in uniform to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left.</Text>
          <Text style={styles.wrongAnswer}>✗ When instructed by the police officer to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left.</Text>
          <Text style={styles.wrongAnswer}>✗ When instructed by the police officer to do so, on one way traffic road and when your car has problem.</Text>

          <Text style={styles.questionText}>4: Why is it important to look right when approaching a junction?</Text>
          <Text style={styles.correctAnswer}>✓ Because it is where the danger comes from.</Text>
          <Text style={styles.wrongAnswer}>✗ Because it is close us.</Text>
          <Text style={styles.wrongAnswer}>✗ Because we always keep left.</Text>

          <Text style={styles.questionText}>5: Under what circumstances are you not required to drive with your lights on during the day?</Text>
          <Text style={styles.wrongAnswer}>✗ When it is foggy.</Text>
          <Text style={styles.correctAnswer}>✓ When driving on a one way traffic road.</Text>
          <Text style={styles.wrongAnswer}>✗ During heavy rainfall.</Text>

          <Text style={styles.questionText}>6: Give the main reason why the vehicles are taken for inspection?</Text>
          <Text style={styles.wrongAnswer}>✗ To detect potential dangerous effects and issues before vehicle get on the road and make sure the car is easy to drive.</Text>
          <Text style={styles.wrongAnswer}>✗ To detect potential dangerous effects and issues before vehicle get on the road and increase the performance of the car.</Text>
          <Text style={styles.correctAnswer}>✓ To detect potential dangerous effects and issues before vehicle get on the road.</Text>

          <Text style={styles.questionText}>7: What is the maximum speed limit for a saloon car on a highway?</Text>
          <Text style={styles.wrongAnswer}>✗ 80Kph</Text>
          <Text style={styles.correctAnswer}>✓ 110Kph.</Text>
          <Text style={styles.wrongAnswer}>✗ 50Kph</Text>

          <Text style={styles.questionText}>8: What types of parking are represented on a model town board?</Text>
          <Text style={styles.correctAnswer}>✓ Flash parking and angle parking zone.</Text>
          <Text style={styles.wrongAnswer}>✗ Angle parking, controlled parking and flash parking zone.</Text>
          <Text style={styles.wrongAnswer}>✗ Flash parking, ample parking and uncontrolled parking.</Text>

          <Text style={styles.questionText}>9: In a traffic light, what does the amber signal indicate (STOP), and under what circumstances are you allowed to proceed instead of stopping?</Text>
          <Text style={styles.wrongAnswer}>✗ Unless you are driving fire machine vehicles.</Text>
          <Text style={styles.correctAnswer}>✓ Unless you have crossed the white line.</Text>
          <Text style={styles.wrongAnswer}>✗ Unless the road is clear.</Text>

          <Text style={styles.questionText}>10: What is a life saver in the context of driving?</Text>
          <Text style={styles.correctAnswer}>✓ It is a special Portable warning sign carried in vehicle placed 50mts in front or behind the car in case of brake down.</Text>
          <Text style={styles.wrongAnswer}>✗ A portable warning sign placed 50mts in front and behind the car in case of brake down.</Text>
          <Text style={styles.wrongAnswer}>✗ A warning sign placed 50mts in front and behind the car in case of accident.</Text>

          <Text style={styles.questionText}>11: What are the major road signs?</Text>
          <Text style={styles.wrongAnswer}>✗ A drift and Hazard ahead sigh.</Text>
          <Text style={styles.correctAnswer}>✓ Stop sign and Give Way Sign.</Text>
          <Text style={styles.wrongAnswer}>✗ No stopping, No waiting and No parking sign.</Text>

          <Text style={styles.questionText}>12: What are the important tools needed to be carried in a vehicle while driving?</Text>
          <Text style={styles.correctAnswer}>✓ Wheel spanner, Jack and Spare wheel.</Text>
          <Text style={styles.wrongAnswer}>✗ Wheel spanner, Insurance certificate and Jack.</Text>
          <Text style={styles.wrongAnswer}>✗ Spare wheel, Wheel spanner and Road licence.</Text>

          <Text style={styles.questionText}>13: What is the difference between turning left and passing on the left?</Text>
          <Text style={styles.wrongAnswer}>✗ Turning left is automatically going to the same direction while passing left is going to the same direction but using left side.</Text>
          <Text style={styles.wrongAnswer}>✗ Turning left is automatically changing lanes while passing left is going to the same direction but using left side.</Text>
          <Text style={styles.correctAnswer}>✓ Turning left is automatically changing direction while passing left is going to the same direction but using left side.</Text>

          <Text style={styles.questionText}>14: What is the procedure when turning to the right or left?</Text>
          <Text style={styles.wrongAnswer}>✗ Be on the extreme right when checking the vehicles from left.</Text>
          <Text style={styles.wrongAnswer}>✗ Check both side if the road is clear then proceed.</Text>
          <Text style={styles.correctAnswer}>✓ Be on the extreme left for going to the left and extreme right when going to the right.</Text>

          <Text style={styles.questionText}>15: Into how many groups are road signs categorized? Name them.</Text>
          <Text style={styles.wrongAnswer}>✗ 3_Mandatory signs, Informatory Signs and Advance road signs.</Text>
          <Text style={styles.correctAnswer}>✓ 3_Mandatory signs, Informatory Signs and hazard informative signs.</Text>
          <Text style={styles.wrongAnswer}>✗ 3_Mandatory signs, Informatory Signs and No entry sign.</Text>

          <Text style={styles.questionText}>16: How should you park a vehicle on a downhill?</Text>
          <Text style={styles.wrongAnswer}>✗ I slow down the car, stop turn the wheels facing the cub engage revers gear switch off the car and get out from the car.</Text>
          <Text style={styles.wrongAnswer}>✗ I slow down the car, stop turn the wheels facing the cub I switch off the car and look over my shoulder then I get out from the car.</Text>
          <Text style={styles.correctAnswer}>✓ I slow down the car, stop turn the wheels facing the cub, engage revers gear I switch off the car then look over my shoulder and get out from the car.</Text>

          <Text style={styles.questionText}>17: What is the definition of the term 'highway code'?</Text>
          <Text style={styles.wrongAnswer}>✗ It is the booklet checked and passed by the NTSA for the safe use of road users.</Text>
          <Text style={styles.correctAnswer}>✓ It is the booklet checked and passed by the parliament for the safe use of road users.</Text>
          <Text style={styles.wrongAnswer}>✗ It is the booklet that defines the rules and regulation of driving.</Text>

          <Text style={styles.questionText}>18: A saloon car has seven lights; what are the specific types?</Text>
          <Text style={styles.correctAnswer}>✓ Parking light, Dim light, Reverse light, Hazard light, Full light, Indicator light and Number plate light.</Text>
          <Text style={styles.wrongAnswer}>✗ Parking light, Dim light, Sport light, Revers light, Indicator light, Hazard light and Full light.</Text>
          <Text style={styles.wrongAnswer}>✗ Parking light, Dim light, Reverse light, Hazard light, Full light, Dashboard light and Number plate light.</Text>

          <Text style={styles.questionText}>19: What does the term 'creeping' mean in driving?</Text>
          <Text style={styles.correctAnswer}>✓ It is the movement of the vehicle without driver's notice.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving a car at high speed when clutch is pressed in.</Text>
          <Text style={styles.wrongAnswer}>✗ It is driving a car at a high speed when brake pedals are pressed in.</Text>

          <Text style={styles.questionText}>20: What are the four effect of alcohol in driving?</Text>
          <Text style={styles.wrongAnswer}>✗ Being too accurate, Coordination, Difficulty in concentration and Slow reaction time.</Text>
          <Text style={styles.correctAnswer}>✓ Vision, Coordination, Difficulty concentration and Slow reaction time.</Text>
          <Text style={styles.wrongAnswer}>✗ Coordination, Vision, Excess energy appliance and Over exited.</Text>

          <Text style={styles.questionText}>21: What are the three major causes of road accidents in Kenya?</Text>
          <Text style={styles.correctAnswer}>✓ Over loading, Careless driving and Over speeding.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving slowly, Over loading and Careless driving.</Text>
          <Text style={styles.wrongAnswer}>✗ Over loading, Condition of the road and driving slowly.</Text>

          <Text style={styles.questionText}>22: What is the function of the clutch pedal in a manual vehicle?</Text>
          <Text style={styles.wrongAnswer}>✗ It's used for connecting the gearbox and the Engine.</Text>
          <Text style={styles.wrongAnswer}>✗ It is used for changing gears.</Text>
          <Text style={styles.correctAnswer}>✓ It's used for connecting and disconnecting the gearbox from the engine.</Text>

          <Text style={styles.questionText}>23: Provide five ways to keep your vehicle roadworthy.</Text>
          <Text style={styles.wrongAnswer}>✗ Regularly checkup on oil, tires, brake lights and prayer.</Text>
          <Text style={styles.correctAnswer}>✓ Regularly checkup on oil, tires, brake lights and lights.</Text>
          <Text style={styles.wrongAnswer}>✗ Regularly checkup on oil, lanes, brake lights and lights.</Text>

          <Text style={styles.questionText}>24: Why is it important to use coolant instead of water to cool the vehicle engine?</Text>
          <Text style={styles.wrongAnswer}>✗ Coolant has higher heat capacity than water.</Text>
          <Text style={styles.correctAnswer}>✓ Coolant has a higher boiling point and can better withstand high temperatures.</Text>
          <Text style={styles.wrongAnswer}>✗ Coolant keeps you off from checking your radiator everyday.</Text>

          <Text style={styles.questionText}>25: What is a lane?</Text>
          <Text style={styles.wrongAnswer}>✗ It is divided by the lines.</Text>
          <Text style={styles.correctAnswer}>✓ It is the path followed by the vehicles.</Text>
          <Text style={styles.wrongAnswer}>✗ It is found on a one way traffic road.</Text>

          <Text style={styles.questionText}>26: How many eyes does the driver have?</Text>
          <Text style={styles.correctAnswer}>✓ Three (two natural eyes and mirrors).</Text>
          <Text style={styles.wrongAnswer}>✗ Three (two natural and artificial).</Text>
          <Text style={styles.wrongAnswer}>✗ Three (one natural and two side mirrors).</Text>

          <Text style={styles.questionText}>27: Which one is the MOST important road sign?</Text>
          <Text style={styles.wrongAnswer}>✗ Mandatory signs.</Text>
          <Text style={styles.wrongAnswer}>✗ Stop sign</Text>
          <Text style={styles.correctAnswer}>✓ The road sign right in front of you.</Text>

          <Text style={styles.questionText}>28: Which of the following is not a 'don't' when holding the steering wheel clockwise?</Text>
          <Text style={styles.wrongAnswer}>✗ Controlling with elbow.</Text>
          <Text style={styles.correctAnswer}>✓ Holding steering ten to two or quarter to three.</Text>
          <Text style={styles.wrongAnswer}>✗ Holding steering with one hand.</Text>

          <Text style={styles.questionText}>29: In one-way traffic, what does a continuous white line down the center signify?</Text>
          <Text style={styles.wrongAnswer}>✗ It means no changing lanes.</Text>
          <Text style={styles.wrongAnswer}>✗ It means you can change lanes only it is safe to do so.</Text>
          <Text style={styles.correctAnswer}>✓ It means no changing lanes or overtaking.</Text>

          <Text style={styles.questionText}>30: What is the meaning of yellow line down the road?</Text>
          <Text style={styles.wrongAnswer}>✗ It means there is no overtaking.</Text>
          <Text style={styles.correctAnswer}>✓ It divides the two way traffic into equal.</Text>
          <Text style={styles.wrongAnswer}>✗ It means there is no overtaking or crossing.</Text>

          <Text style={styles.questionText}>31: What is the traffic light sequence?</Text>
          <Text style={styles.wrongAnswer}>✗ Green, Green and Amber back to Red.</Text>
          <Text style={styles.correctAnswer}>✓ Red, Red and Amber, Green, Amber back to Red.</Text>
          <Text style={styles.wrongAnswer}>✗ Red, Red and Green then Amber.</Text>

          <Text style={styles.questionText}>32: What are the three rules of the Model Theory Board?</Text>
          <Text style={styles.wrongAnswer}>✗ Use the shortest route, use longest route and never revers the car on model town board.</Text>
          <Text style={styles.wrongAnswer}>✗ Use the shortest route, use the longest route and enter the parking through entrance and leave by the exit.</Text>
          <Text style={styles.correctAnswer}>✓ Use the shortest route, use the longest route and use the parking as the last option.</Text>

          <Text style={styles.questionText}>33: The following are the reasons why we use side mirror when driving except?</Text>
          <Text style={styles.correctAnswer}>✓ When another car is coming from behind.</Text>
          <Text style={styles.wrongAnswer}>✗ When overtaking or changing lanes.</Text>
          <Text style={styles.wrongAnswer}>✗ When stopping.</Text>

          <Text style={styles.questionText}>34: What are the four common mistakes made when approaching a roundabout?</Text>
          <Text style={styles.wrongAnswer}>✗ Changing lanes on the round about.</Text>
          <Text style={styles.correctAnswer}>✓ Observing the traffic from left,changing lanes, exit and entering through wrong lane.</Text>
          <Text style={styles.wrongAnswer}>✗ Exit using wrong lane.</Text>

          <Text style={styles.questionText}>35: What does ABS stand for?</Text>
          <Text style={styles.wrongAnswer}>✗ Airbag Breaking System.</Text>
          <Text style={styles.wrongAnswer}>✗ Automobile Breaking System.</Text>
          <Text style={styles.correctAnswer}>✓ Automatic Braking System.</Text>

          <Text style={styles.questionText}>36: Under what circumstances are you not allowed to drive, even if you have the valid required documents?</Text>
          <Text style={styles.wrongAnswer}>✗ When licence expired, when Drunk and when Under drugs fatigue.</Text>
          <Text style={styles.wrongAnswer}>✗ When sick, when you involve in accident and when Under drugs fatigue.</Text>
          <Text style={styles.correctAnswer}>✓ When sick, when Drunk and when Under drugs fatigue.</Text>

          <Text style={styles.questionText}>37: Which vehicles have the right of way?</Text>
          <Text style={styles.wrongAnswer}>✗ Ambulance, Fire engine, Presidential escort and Police car.</Text>
          <Text style={styles.wrongAnswer}>✗ Ambulance, Fire engine, Presidential escort with police motorbikes around and Police car.</Text>
          <Text style={styles.correctAnswer}>✓ Ambulance, Fire engine, presidential escort and police car when the siren is on.</Text>

          <Text style={styles.questionText}>38: Name three documents which must be valid before you are allowed to drive.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving licence, Insurance and Road licence.</Text>
          <Text style={styles.wrongAnswer}>✗ Driving licence, Insurance and Inspection certificate.</Text>
          <Text style={styles.correctAnswer}>✓ Valid Driving licence, Valid Insurance and Valid Inspection certificate.</Text>

          <Text style={styles.questionText}>39: What is a three-point turn?</Text>
          <Text style={styles.correctAnswer}>✓ It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear.</Text>
          <Text style={styles.wrongAnswer}>✗ It is the standard method of turning a vehicle around to face the opposite direction using forwarding and reverse gear.</Text>
          <Text style={styles.wrongAnswer}>✗ It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear and car camera.</Text>

          <Text style={styles.questionText}>40: Why should we observe regulatory signs?</Text>
          <Text style={styles.wrongAnswer}>✗ Because they warn us of the danger.</Text>
          <Text style={styles.correctAnswer}>✓ Because they are signs to be observed.</Text>
          <Text style={styles.wrongAnswer}>✗ Because they are circular in shape.</Text>

          <Text style={styles.questionText}>41: Why are the headlights of motorbikes always on, even during the daytime?</Text>
          <Text style={styles.wrongAnswer}>✗ For their safety.</Text>
          <Text style={styles.wrongAnswer}>✗ Because they are always on reflector jacket.</Text>
          <Text style={styles.correctAnswer}>✓ To make them visible by other road users.</Text>

          <Text style={styles.questionText}>42: What is the speed limit in urban areas?</Text>
          <Text style={styles.wrongAnswer}>✗ 110kp/h</Text>
          <Text style={styles.correctAnswer}>✓ 50 km/h</Text>
          <Text style={styles.wrongAnswer}>✗ 80kp/h</Text>

          {/* Completion Message */}
          <View style={styles.completionMessage}>
            <Text style={styles.completionTitle}>🎉 Revision Complete!</Text>
            <Text style={styles.completionText}>
              You have reviewed all 42 questions and their correct answers. 
              Keep practicing to improve your knowledge and driving skills.
            </Text>
            {displayEmail && (
              <Text style={styles.userCompletionText}>
                Completion recorded for: {displayEmail}
              </Text>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Main container (on top of gradient) – transparent background
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  // Back button (copied from Questions.jsx)
  backButton: {
    backgroundColor: '#6c757d',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
    alignSelf: 'flex-start',
    marginLeft: 12,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // Header (custom for PaperRevision)
  header: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  userWelcomeContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  userWelcome: {
    fontSize: 16,
    color: '#0075ff',
    marginTop: 8,
    fontWeight: '600',
  },
  accessGrantedText: {
    fontSize: 14,
    color: '#28a745',
    fontWeight: '600',
    marginTop: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  // Question and answer styling (inspired by Questions)
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
    lineHeight: 24,
  },
  correctAnswer: {
    fontSize: 16,
    color: '#014421',
    marginTop: 8,
    fontWeight: '600',
    //backgroundColor: '#ffe8e8',
    padding: 8,
    borderRadius: 6,
  },
  wrongAnswer: {
    fontSize: 16,
    color: '#ff0000',
    marginTop: 8,
    //backgroundColor: '#ffe8e8',
    padding: 8,
    borderRadius: 6,
  },
  // Loading container
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0075ff',
    marginBottom: 20,
  },
  userInfoBox: {
    backgroundColor: '#e8f4ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  userInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0056b3',
    marginBottom: 5,
  },
  checkingText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 22,
  },
  // Locked container
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  lockedTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ff0000',
    marginBottom: 20,
  },
  userStatusBox: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  userStatusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },
  userStatusText: {
    fontSize: 12,
    color: '#856404',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  completionStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  statusCompleted: {
    color: '#28a745',
  },
  statusNotCompleted: {
    color: '#dc3545',
  },
  storageStatus: {
    fontSize: 12,
    color: '#6c757d',
    fontStyle: 'italic',
    marginTop: 4,
  },
  lockedText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
  },
  instructionText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#888',
    marginBottom: 30,
    lineHeight: 20,
  },
  goToTestButton: {
    backgroundColor: '#0075ff',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  goToTestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  retryButton: {
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0075ff',
    marginBottom: 15,
  },
  retryButtonText: {
    color: '#0075ff',
    fontSize: 14,
  },
  debugInfo: {
    backgroundColor: '#f8f9fa',
    padding: 1,
    borderRadius: 8,
    marginTop: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: '#676d74',
  },
  debugTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6c757d',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 10,
    color: '#6c757d',
    marginBottom: 2,
    fontFamily: 'monospace',
  },
  // Completion message (from original)
  completionMessage: {
    backgroundColor: '#d4edda',
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  completionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#155724',
    marginBottom: 8,
  },
  completionText: {
    fontSize: 14,
    color: '#155724',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  userCompletionText: {
    fontSize: 12,
    color: '#155724',
    fontStyle: 'italic',
    fontWeight: '600',
  },
});

export default PaperRevisionScreen;