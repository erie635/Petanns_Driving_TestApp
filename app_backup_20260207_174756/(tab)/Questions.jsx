// app/(tab)/questions.jsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ScrollView, 
  Modal, 
  Pressable, 
  Alert,
  BackHandler,
  ActivityIndicator
} from "react-native";
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, trackExamActivity } from '../config/firebaseConfig';

const QuestionAnswer = {
  Question: [
    "1: What is the traffic rule that drivers must follow in Kenya?",
    "2: Describe this road sign?",
    "3: Under what circumstances are you allowed to overtake another vehicle on the left?",
    "4: Why is it important to look right when approaching a junction?",
    "5: Under what circumstances are you not required to drive with your lights on during the day?",
    "6: Give the main reason why the vehicles are taken for inspection?",
    "7: What is the maximum speed limit for a saloon car on a highway?",
    "8: What types of parking are represented on a model town board?",
    "9: In a traffic light, what does the amber signal indicate (STOP), and under what circumstances are you allowed to proceed instead of stopping?",
    "10: What is a life saver in the context of driving?",
    "11: What are the major road signs?",
    "12: What are the essential tools that should be carried in a vehicle while driving?",
    "13: What is the difference between turning left and passing on the left?",
    "14: What is the procedure for turning right or left?",
    "15: Into how many groups are road signs categorized? Name them.",
    "16: How should you park a vehicle on a downhill?",
    "17: What is the definition of the term 'highway code'?",
    "18: A saloon car has seven lights; what are the specific types?",
    "19: What does the term 'creeping' mean in driving?",
    "20: What are the four effect of alcohol in driving?",
    "21: What are the three major causes of road accidents in Kenya?",
    "22: What is the function of the clutch pedal in a manual vehicle?",
    "23: Provide five ways to keep your vehicle roadworthy.",
    "24: Why is it important to use coolant instead of water to cool the vehicle engine?",
    "25: What is a lane?",
    "26: How many eyes does a driver have?",
    "27: Which one is the MOST important road sign?",
    "28: Which of the following is not a 'don't' when holding the steering wheel clockwise?",
    "29: In one-way traffic, what does a continuous white line down the center signify?",
    "30: What is the meaning of a yellow line down the road?",
    "31: What is the traffic light sequence?",
    "32: What are the three rules of the Model Theory Board?",
    "33: The following are the reasons why we use side mirror when driving except?",
    "34: What are the four common mistakes made when approaching a roundabout?",
    "35: What does ABS stand for?",
    "36: Under what circumstances are you not allowed to drive, even if you have the valid required documents?",
    "37: Which vehicles have the right of way?",
    "38: Name three documents which must be valid before you are allowed to drive.",
    "39: What is a three-point turn?",
    "40: Why should we observe regulatory signs?",
    "41: Why are the headlights of motorbikes always on, even during the daytime?",
    "42: What is the speed limit in urban areas?",
  ],
  images: [
    null,
    require("../../assets/images/stop_sign.jpg"),
    null,
    null,
    null,
    null,
    require("../../assets/images/saloon2.jpg"),
    null,
    null,
    require("../../assets/images/lifesaver2.jpg"),
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    require("../../assets/images/saloon2.jpg"),
    null,
    null,
    require("../../assets/images/accident.jpg"),
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    require("../../assets/images/traffic.jpg"),
    require("../../assets/images/model_town.jpg"),
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    require("../../assets/images/prohibitory_sign.jpg"),
    require("../../assets/images/bike_riders.jpg"),
    null,
  ],
  choices: [
    ["Keeping left", "Heading to the left", "Keeping left unless overtaking"],
    ["Stop sign", "Yield", "No entry"],
    ["When instructed by the police officer to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left.","When instructed by the police officer to do so, on one way traffic road  and when your car has problem.","When instructed by the police officer in uniform to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left."],
    ["Because it is where the danger comes from.","Because it is close us.","Because we always keep left."],
    ["When it is foggy.","During heavy rainfall.","When driving on a one way traffic road."],
    ["To detect potential dangerous effects and issues before vehicle get on the road."," To detect potential dangerous effects and issues before vehicle get on the road and make sure the car is easy to drive.","To detect potential dangerous effects and issues before vehicle get on the road and increase the performance of the car."],
    ["50kph.","80kph.","110kph."],
    ["Angle parking, controlled parking and flash parking zone."," Flash parking and angle parking zone.","Flash parking, ample parking and uncontrolled parking."],
    ["Unless you are driving fire machine vehicles.","Unless you  have crossed the white line.","Unless the road is clear."],
    ["It is a special Portable warning sign carried in vehicle placed 50mts in front or behind the car in case of brake down."," A portable warning sign placed 50mts in front and behind the car in case of brake down.","A warning sign placed 50mts in front and behind the car in case of accident."],
    ["No stopping, No waiting and No parking sign.","Stop sign and Give Way Sign.","A drift and Hazard ahead sigh."],
    ["Wheel spanner, Jack and Spare wheel."," Wheel spanner, Insurance certificate and Jack."," Spare wheel, Wheel spanner and Road licence."],
    ["Turning left is automatically changing lanes while passing left is going to the same direction but using left side."," Turning left is automatically going to the  same direction while passing left is going to the same direction but using left side.","Turning left is automatically changing direction while passing left is going to the same direction but using left side."],
    ["Be on the extreme left for going to the left and extreme right when going to the right.","Be on the extreme right when checking the vehicles from left.","Check both side if the road is clear then proceed."],
    ["3_Mandatory signs, Informatory Signs and hazard informative signs.","3_Mandatory signs, Informatory Signs and No entry sign.","3_Mandatory signs, Informatory Signs and Advance road signs."],
    ["I slow down the car, stop turn the wheels facing the cub, engage revers gear, apply the handbrake I switch off the car then look over my shoulder and get out from the car.","I stop the car, apply the handbrake turn the wheels facing the cub I switch off the car and look over my shoulder then I get out from the car.","I slow down the car, stop apply the handbrake turn the wheels facing the cub engage revers gear switch off the car and get out from the car."],
    ["It is the booklet checked and passed by the NTSA for the safe use of road users.","It is the booklet that defines the rules and regulation of driving."," It is the booklet checked and passed by the parliament for the safe use of road users."],
    ["Parking light, Dim light, Sport light, Revers light, Indicator light, Hazard light and Full light. ","Parking light, Dim light, Reverse light, Hazard light, Full light, Indicator light and Number plate light."," Parking light, Dim light, Reverse light, Hazard light, Full light, Dashboard light and Number plate light."],
    ["It is the movement of the vehicle without driver's notice.","Driving a car at high speed when clutch is pressed in.","It is driving a car at a high speed when brake pedals are pressed in."],
    ["Coordination, Vision, Excess energy appliance and Over exited. ","Vision, Coordination, Difficulty concentration and Slow reaction time.","Being too accurate, Coordination, Difficulty in concentration and Slow reaction time."],
    ["Over loading, Careless driving and Over speeding.","Over loading, Condition of the road and driving slowly.","Driving slowly, Over loading and Careless driving."],
    [" It's used for connecting the gearbox and the Engine.","It is used for changing gears."," It's used for connecting and disconnecting the gearbox from the engine."],
    ["Regularly checkup on oil, tires, brake lights and lights.","Regularly checkup on oil, lanes, brake lights and lights.","Regularly checkup on oil, tires, brake lights and prayer."],
    ["Coolant keeps you off from checking your radiator everyday.","Coolant has higher heat capacity than water.","Coolant has a higher boiling point and can better withstand high temperatures."],
    ["It is the path followed by the vehicles.","It is divided by the lines."," It is found on a one way traffic road."],
    ["Three (two natural and  mirrors)."," Three (one natural and two side mirrors).","Three (two natural and  artificial)."],
    ["Stop sign.","Mandatory signs.","The road sign right in front of you."],
    ["Holding steering with one hand.","Controlling with elbow.","Holding steering ten to two or quarter to three."],
    ["It means no changing lanes.","It means no changing lanes or overtaking.","It means you can change lanes only it is safe to do so."],
    ["It divides the two way traffic into equal.","It means there is no overtaking.","It means there is no overtaking or crossing."],
    [" Red, Red and Green then Amber."," Green, Green and Amber back to Red.","Red, Red and Amber, Green, Amber back to Red."],
    ["Use the shortest route, use longest route and never revers the car on model town board.","Use the shortest route, use the longest route and use the parking as the last option."," Use the shortest route, use the longest route and enter the parking through entrance and leave by the exit."],
    ["When overtaking or changing lanes."," When stopping.","When another car is coming from behind."],
    ["Observing the traffic from left,changing lanes, exit and entering through wrong lane.","Observing the traffic from right,changing lanes, exit and entering through wrong lane."," Observing the traffic,changing lanes, exit and entering through wrong lane."],
    ["Automatic Braking System."," Automobile Breaking System.","Airbag Breaking System."],
    ["When sick, when Drunk and when Under drugs fatigue."," When licence expired, when Drunk and when Under drugs fatigue. ","When sick, when you involve in accident and when Under drugs fatigue."],
    ["Ambulance, Fire engine, presidential escort and police car when the siren is on.","Ambulance, Fire engine, Presidential escort and Police car."," Ambulance, Fire engine, Presidential escort with police motorbikes around and Police car."],
    ["Driving licence, Insurance and Inspection certificate.","Driving licence, Insurance and Road licence."," Valid Driving licence, Valid Insurance and Valid Inspection certificate."],
    ["It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear."," It is the standard method of turning a vehicle around to face the opposite direction using forwarding and reverse gear."," It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear and car camera."],
    ["Because the are signs to be observed.","Because they are circular in shape."," Because they warn us of the danger."],
    ["To make them  visible by other road users.","Because they are always on reflector jacket.","For their safety."],
    ["65kp/h", "110kp/h", "50kp/h"]
  ],
  CorrectAnswers: [
    "Keeping left",
    "Stop sign",
    "When instructed by the police officer in uniform to do so, on one way traffic road and when the car in-front is turning to the right and the space is only on the left.",
    "Because it is where the danger comes from.",
    "When driving on a one way traffic road.",
    "To detect potential dangerous effects and issues before vehicle get on the road.",
    "110kph.",
    " Flash parking and angle parking zone.",
    "Unless you  have crossed the white line.",
    "It is a special Portable warning sign carried in vehicle placed 50mts in front or behind the car in case of brake down.",
    "Stop sign and Give Way Sign.",
    "Wheel spanner, Jack and Spare wheel.",
    "Turning left is automatically changing direction while passing left is going to the same direction but using left side.",
    "Be on the extreme left for going to the left and extreme right when going to the right.",
    "3_Mandatory signs, Informatory Signs and hazard informative signs.",
    "I slow down the car, stop turn the wheels facing the cub, engage revers gear, apply the handbrake I switch off the car then look over my shoulder and get out from the car.",
    " It is the booklet checked and passed by the parliament for the safe use of road users.",
    "Parking light, Dim light, Reverse light, Hazard light, Full light, Indicator light and Number plate light.",
    "It is the movement of the vehicle without driver's notice.",
    "Vision, Coordination, Difficulty concentration and Slow reaction time.",
    "Over loading, Careless driving and Over speeding.",
    "It's used for connecting and disconnecting the gearbox from the engine.",
    "Regularly checkup on oil, tires, brake lights and lights.",
    "Coolant has a higher boiling point and can better withstand high temperatures.",
    "It is the path followed by the vehicles.",
    "Three (two natural eyes and mirrors).",
    "The road sign right in front of you.",
    "Holding steering ten to two or quarter to three.",
    "It means no changing lanes or overtaking.",
    "It divides the two way traffic into equal.",
    "Red, Red and Amber, Green, Amber back to Red.",
    "Use the shortest route, use the longest route and use the parking as the last option.",
    "When another car is coming from behind.",
    "Observing the traffic from left,changing lanes, exit and entering through wrong lane.",
    "Automatic Braking System.",
    "When sick, when Drunk and when Under drugs fatigue.",
    "Ambulance, Fire engine, presidential escort and police car when the siren is on.",
    " Valid Driving licence, Valid Insurance and Valid Inspection certificate.",
    "It is the standard method of turning a vehicle around to face the opposite direction in a limited space using forwarding and reverse gear.",
    "Because the are signs to be observed.",
    "To make them  visible by other road users.",
    "50kp/h"
  ]
};

function CustomButton({ text, type = "fill", onPress, style = {}, disabled = false, buttonColor = "#0075ff", textColor = "#FFFFFF", outlineButtonColor = "#0075ff", outlineTextColor = "#0075ff" }) {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      disabled={disabled}
      style={[
        styles.button,
        type === "fill" ? 
          { backgroundColor: buttonColor } : 
          { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: outlineButtonColor },
        style,
        disabled && styles.disabledButton
      ]}
    >
      <Text style={[
        styles.buttonText,
        type === "fill" ? 
          { color: textColor } : 
          { color: outlineTextColor }
      ]}>
        {text}
      </Text>
    </TouchableOpacity>
  );
}

// ✅ FIREBASE FUNCTION TO MARK COMPLETION
const markAllQuestionsCompleted = async (userEmail, totalQuestions, score, setUserCompletionStatus) => {
  try {
    if (!userEmail) {
      console.error('❌ No user email provided for completion tracking');
      return;
    }

    console.log('📝 Saving completion to Firebase for user:', userEmail);
    
    const userDocRef = doc(db, 'userProgress', userEmail);
    
    const userData = {
      email: userEmail,
      hasCompletedAllQuestions: true,
      completedAt: new Date().toISOString(),
      totalQuestions: totalQuestions,
      score: score,
      percentage: ((score / totalQuestions) * 100).toFixed(2),
      lastUpdated: new Date().toISOString(),
      displayName: userEmail.split('@')[0],
      completedOn: new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };
    
    console.log('💾 Saving user data to Firebase:', userData);
    
    await setDoc(userDocRef, userData, { merge: true });

    console.log('✅ Completion status saved to Firebase');
    
    setUserCompletionStatus({
      email: userEmail,
      completed: true,
      timestamp: new Date().toISOString(),
      displayName: userData.displayName,
      score: score,
      percentage: userData.percentage
    });
    
    Alert.alert(
      "🎉 Congratulations!",
      `Hello ${userData.displayName}, you have successfully completed all ${totalQuestions} questions!\n\n📊 Your Score: ${score}/${totalQuestions} (${userData.percentage}%)\n\n✅ PaperRevision is now UNLOCKED for your account.\n\n.`,
      [
        { 
          text: "Continue Review", 
          style: "default" 
        }
      ]
    );
  } catch (error) {
    console.error('❌ Error marking questions as completed in Firebase:', error);
    Alert.alert(
      "Error", 
      "There was an error saving your progress. Please try again."
    );
  }
};

// ✅ FIREBASE FUNCTION TO CHECK COMPLETION STATUS
const checkUserCompletionStatus = async (userEmail, setUserCompletionStatus) => {
  try {
    if (!userEmail) {
      console.error('❌ No user email provided for completion check');
      return false;
    }

    console.log('🔍 Checking completion status in Firebase for:', userEmail);
    
    const userDocRef = doc(db, 'userProgress', userEmail);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log('📊 Firebase completion status:', userData.hasCompletedAllQuestions);
      console.log('👤 User data from Firebase:', userData);
      
      setUserCompletionStatus({
        email: userEmail,
        completed: userData.hasCompletedAllQuestions === true,
        timestamp: userData.completedAt || null,
        displayName: userData.displayName || userEmail.split('@')[0],
        score: userData.score || 0,
        percentage: userData.percentage || '0',
        lastCompleted: userData.completedOn || null
      });
      
      return userData.hasCompletedAllQuestions === true;
    } else {
      console.log('📊 User not found in Firebase, creating basic profile');
      setUserCompletionStatus({
        email: userEmail,
        completed: false,
        timestamp: null,
        displayName: userEmail.split('@')[0],
        score: 0,
        percentage: '0',
        lastCompleted: null
      });
      return false;
    }
  } catch (error) {
    console.error('❌ Error checking user completion status in Firebase:', error);
    return false;
  }
};

const Questions = ({ onBack, user }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [examCompleted, setExamCompleted] = useState(false);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [history, setHistory] = useState([]);
  const [hasCompletedExam, setHasCompletedExam] = useState(false);
  const [showExitHistoryButtons, setShowExitHistoryButtons] = useState(false);
  const [currentSessionScore, setCurrentSessionScore] = useState(0);
  const [userCompletionStatus, setUserCompletionStatus] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const timerRef = useRef(null);
  const examStartTimeRef = useRef(null);
  const router = useRouter();
  
  const totalQuestions = QuestionAnswer.Question.length;

  // ✅ SIMPLIFIED NAVIGATION FUNCTION - WORKS THE SAME ON ALL DEVICES
  const handleNavigateToFlashCard = () => {
    console.log('🔄 Navigating to Explore/FlashCard...');
    // Use router.replace for consistent navigation behavior
    router.push({pathname:"/home", params:{showQuestions: "false"}});
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    if (examCompleted || showScoreModal) {
      // If exam is completed, go directly to FlashCard
      handleNavigateToFlashCard();
      return true; // Prevent default back behavior
    } else {
      // If in middle of exam, show confirmation
      Alert.alert(
        "⚠️ Exit Exam",
        "Are you sure you want to exit? Your current progress will be lost.",
        [
          {
            text: "Continue Exam",
            style: "cancel",
            onPress: () => {
              // User chose to continue exam - do nothing, just close alert
              console.log("User chose to continue exam");
            }
          },
          {
            text: "Exit",
            onPress: handleNavigateToFlashCard, // ✅ REMOVED PARENTHESES - now it's a function reference
            style: "destructive"
          }
        ]
      );
      return true; // Prevent default back behavior
    }
  };

  // ✅ ADDED: TRACK EXAM START WHEN COMPONENT LOADS
  useEffect(() => {
    if (user?.email) {
      trackExamActivity.start('driving_theory_test');
      examStartTimeRef.current = Date.now();
      console.log('📝 Exam start tracked for user:', user.email);
    }
  }, [user]);

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, [examCompleted, showScoreModal]); // Add dependencies to ensure latest state

  useEffect(() => {
    loadHistory();
    startTimer();
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const loadHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('userHistory');
      if (historyData) {
        const parsedHistory = JSON.parse(historyData);
        setHistory(parsedHistory);
        
        if (parsedHistory.length > 0) {
          setHasCompletedExam(true);
          setShowExitHistoryButtons(true);
        }
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const saveHistory = async (newScore) => {
    try {
      const newHistory = [
        ...history,
        {
          score: newScore,
          total: totalQuestions,
          percentage: ((newScore / totalQuestions) * 100).toFixed(2),
          timestamp: new Date().toISOString(),
          completedQuestions: totalQuestions,
          userEmail: user?.email || 'unknown',
          displayName: userData?.displayName || user?.email?.split('@')[0] || 'User'
        }
      ];
      await AsyncStorage.setItem('userHistory', JSON.stringify(newHistory));
      setHistory(newHistory);
      setHasCompletedExam(true);
      setShowExitHistoryButtons(true);
    } catch (error) {
      console.error('Error saving history:', error);
    }
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeUp = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      moveToNextQuestion();
    } else {
      completeExam();
    }
  };

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
  };

  const handleNext = () => {
    if (!selectedAnswer) {
      Alert.alert('No Answer Selected', 'Please select an answer before proceeding to the next question.');
      return;
    }

    if (user?.email) {
      const isCorrect = selectedAnswer === QuestionAnswer.CorrectAnswers[currentQuestionIndex];
      const timeSpent = 90 - timeLeft;
      
      trackExamActivity.attempt(
        currentQuestionIndex,
        selectedAnswer,
        isCorrect,
        timeSpent
      );
    }

    if (selectedAnswer === QuestionAnswer.CorrectAnswers[currentQuestionIndex]) {
      const newScore = score + 1;
      setScore(newScore);
      setCurrentSessionScore(newScore);
    }

    if (currentQuestionIndex < totalQuestions - 1) {
      moveToNextQuestion();
    } else {
      completeExam();
    }
  };

  const moveToNextQuestion = () => {
    setCurrentQuestionIndex(prevIndex => prevIndex + 1);
    setSelectedAnswer('');
    setTimeLeft(90);
    startTimer();
  };

  const completeExam = () => {
    setExamCompleted(true);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    saveHistory(score);
    setShowScoreModal(true);
    setShowExitHistoryButtons(true);

    if (user?.email) {
      const examDuration = examStartTimeRef.current ? 
        Math.round((Date.now() - examStartTimeRef.current) / 60000) : 30;
      const passed = score >= 32;
      
      trackExamActivity.complete(
        score,
        totalQuestions,
        examDuration,
        passed
      );
    }

    if (user && user.email) {
      markAllQuestionsCompleted(user.email, totalQuestions, score, setUserCompletionStatus);
    } else {
      Alert.alert(
        "Completion Notice",
        "You've completed all questions! However, we couldn't identify your user account. Please ensure you're logged in to unlock PaperRevision.",
        [{ text: "OK" }]
      );
    }
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setScore(0);
    setCurrentSessionScore(0);
    setTimeLeft(90);
    setExamCompleted(false);
    setShowScoreModal(false);
    setShowExitHistoryButtons(false);
    
    if (user?.email) {
      trackExamActivity.start('driving_theory_test');
      examStartTimeRef.current = Date.now();
    }
    
    startTimer();
  };

  const renderScoreModal = () => {
    const percentage = (score / totalQuestions) * 100;
    const passStatus = score >= 32 ? "Congratulations! You've passed" : "Sorry, you've failed";
    const displayName = userData?.displayName || user?.email?.split('@')[0] || 'Student';
    
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={showScoreModal}
        onRequestClose={() => setShowScoreModal(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>{passStatus}</Text>
            
            <View style={styles.userInfoContainer}>
              <Text style={styles.userInfoText}>👤 User: {displayName}</Text>
              <Text style={styles.userInfoText}>📧 Email: {user?.email}</Text>
              <Text style={styles.userInfoText}>✅ Status: All Questions Completed</Text>
              <Text style={styles.userInfoText}>📊 PaperRevision: UNLOCKED</Text>
            </View>
            
            <Text style={styles.modalText}>
              Your Score is {score} out of {totalQuestions}
            </Text>
            <Text style={styles.modalText}>
              Percentage: {percentage.toFixed(2)}%
            </Text>
            
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.button, styles.restartButton]}
                onPress={restartQuiz}
              >
                <Text style={styles.textStyle}>Restart Quiz</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.exitButton]}
                onPress={handleNavigateToFlashCard}
              >
                <Text style={styles.textStyle}>Exit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // ✅ STORE USER EMAIL AND FETCH USER DATA FROM FIREBASE - WITH OFFLINE SUPPORT
  useEffect(() => {
    const initializeUser = async () => {
      if (user && user.email) {
        try {
          console.log('👤 Initializing user:', user.email);
          
          await AsyncStorage.setItem('userEmail', user.email);
          await AsyncStorage.setItem('lastLoggedInUser', user.email);
          
          // ✅ SET DEFAULT DATA IMMEDIATELY (FOR OFFLINE MODE)
          const defaultUserData = {
            email: user.email,
            displayName: user.email.split('@')[0],
            hasCompletedAllQuestions: false,
            score: 0,
            percentage: '0'
          };
          
          setUserData(defaultUserData);
          setUserCompletionStatus({
            email: user.email,
            completed: false,
            timestamp: null,
            displayName: defaultUserData.displayName,
            score: 0,
            percentage: '0',
            lastCompleted: null
          });
          
          setLoading(false); // ✅ STOP LOADING IMMEDIATELY
          
          // ✅ TRY FIREBASE IN BACKGROUND (NON-BLOCKING)
          const tryFirebase = async () => {
            try {
              console.log('🔍 Attempting to check Firebase completion status...');
              await checkUserCompletionStatus(user.email, setUserCompletionStatus);
              console.log('✅ Firebase data loaded successfully');
            } catch (firebaseError) {
              console.log('⚠️ Using offline mode, Firebase not available');
            }
          };
          
          tryFirebase(); // ✅ RUN IN BACKGROUND, DON'T WAIT
          
        } catch (error) {
          console.error('❌ Error initializing user:', error);
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    initializeUser();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0075ff" />
        <Text style={styles.loadingText}>Loading your data...</Text>
      </View>
    );
  }

  const displayName = userData?.displayName || user?.email?.split('@')[0] || 'Student';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBackPress}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.userStatusContainer}>
          <View style={styles.userHeader}>
            <Text style={styles.userWelcome}>👋 Welcome, {displayName}</Text>
            <Text style={styles.userEmail}>📧 {user?.email}</Text>
          </View>
          
          {userCompletionStatus && (
            <View style={styles.completionStatus}>
              <Text style={[
                styles.completionStatusText,
                userCompletionStatus.completed ? styles.completedText : styles.notCompletedText
              ]}>
                {userCompletionStatus.completed ? 
                  `✅ PaperRevision UNLOCKED | Score: ${userCompletionStatus.score}/${totalQuestions} (${userCompletionStatus.percentage}%)` : 
                  '❌ Complete all 42 questions to unlock PaperRevision'
                }
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.questionIndicator}>
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </Text>

        <Text style={[styles.timer, timeLeft < 10 && styles.timerWarning]}>
          Time left: {timeLeft}s
        </Text>

        {!examCompleted && currentQuestionIndex > 0 && (
          <Text style={styles.currentScore}>
            Current Score: {currentSessionScore}
          </Text>
        )}

        <Text style={styles.question}>
          {QuestionAnswer.Question[currentQuestionIndex]}
        </Text>

        {QuestionAnswer.images[currentQuestionIndex] && (
          <Image 
            source={QuestionAnswer.images[currentQuestionIndex]} 
            style={styles.questionImage}
            resizeMode="contain"
          />
        )}

        <View style={styles.answersContainer}>
          {QuestionAnswer.choices[currentQuestionIndex]?.map((choice, index) => {
            const isSelected = selectedAnswer === choice;
            
            return (
              <CustomButton
                key={index}
                text={choice}
                type={isSelected ? "fill" : "outline"}
                onPress={() => handleAnswerSelect(choice)}
                style={styles.answerButton}
                disabled={examCompleted}
                buttonColor="#0075ff"
                textColor="#FFFFFF"
                outlineButtonColor="#000"
                outlineTextColor="#0B6623"
              />
            );
          })}
        </View>

        {!examCompleted && (
          <CustomButton
            text={
              currentQuestionIndex < totalQuestions - 1 
                ? "Next Question" 
                : "Finish Exam"
            }
            type="fill"
            onPress={handleNext}
            style={styles.nextButton}
            buttonColor={currentQuestionIndex < totalQuestions - 1 ? "#FF4D00" : "#28a745"}
            textColor="#FFFFFF"
          />
        )}

        <View style={styles.progressBarContainer}>
          <View 
            style={[
              styles.progressBar, 
              { width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }
            ]} 
          />
        </View>

        <Text style={styles.progressText}>
          Progress: {currentQuestionIndex + 1}/{totalQuestions} questions
          {currentQuestionIndex === totalQuestions - 1 && " - Final Question!"}
        </Text>

        <Text style={styles.noticeText}>
          N/B. A driver should apply common sense while driving.
        </Text>
      </View>

      {renderScoreModal()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    
  },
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    padding: 12,
  },
  userStatusContainer: {
    backgroundColor: '#f8f9fa',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#0075ff',
  },
  userHeader: {
    marginBottom: 8,
  },
  userWelcome: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  completionStatus: {
    marginBottom: 8,
  },
  completionStatusText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  completedText: {
    color: '#28a745',
  },
  notCompletedText: {
    color: '#dc3545',
  },
  questionIndicator: {
    textAlign: 'center',
    fontSize: 18,
    color: '#000',
    marginTop: 12,
    marginBottom: 6,
    fontWeight: '600',
  },
  timer: {
    textAlign: 'center',
    fontSize: 14,
    color: '#001800',
    marginBottom: 6,
    fontWeight: '700',
  },
  timerWarning: {
    color: '#FF0000',
  },
  currentScore: {
    textAlign: 'center',
    fontSize: 14,
    color: '#0075ff',
    marginBottom: 6,
    fontWeight: '600',
  },
  question: {
    fontSize: 15,
    color: '#6E6F71',
    marginHorizontal: 12,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '700',
    lineHeight: 22,
  },
  questionImage: {
    width: '100%',
    height: 160,
    marginBottom: 12,
    alignSelf: 'center',
  },
  answersContainer: {
    marginBottom: 16,
  },
  answerButton: {
    marginVertical: 6,
    paddingVertical: 10,
    minHeight: 44,
  },
  button: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  nextButton: {
    marginBottom: 12,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: "#acc4e2ff",
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    fontWeight: '500',
  },
  noticeText: {
    fontSize: 16,
    color: '#f13a01',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 12,
    marginHorizontal: 12,
    lineHeight: 18,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    margin: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    maxWidth: '90%',
  },
  userInfoContainer: {
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    width: '100%',
  },
  userInfoText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2d5016',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
    color: '#067c3dff',
  },
  modalText: {
    marginBottom: 12,
    textAlign: 'center',
    fontSize: 12,
  },
  modalButtons: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    width: '100%',
  },
  textStyle: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 12,
  },
  restartButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 12,
    elevation: 2,
    marginBottom: 8,
  },
  exitButton: {
    backgroundColor: '#f13a01',
    borderRadius: 8,
    padding: 12,
    elevation: 2,
  },
});

export default Questions;