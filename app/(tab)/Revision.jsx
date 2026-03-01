import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
  BackHandler,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

const RevisionScreen = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // ✅ SIMPLIFIED NAVIGATION FUNCTION - WORKS THE SAME ON ALL DEVICES
  const handleNavigateToFlashCard = () => {
    console.log("🔄 Navigating to Explore/FlashCard...");
    // Use router.replace for consistent navigation behavior
    router.push({ pathname: "/home", params: { showQuestions: "false" } });
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    handleNavigateToFlashCard();
    return true; // Prevent default back behavior
  };

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress
    );

    return () => backHandler.remove();
  }, []);

  // Complete list of 42 driving test questions and answers
  const allQuestions = [
    {
      id: 1,
      question: "What does a red traffic light mean?",
      options: ["Stop", "Proceed with caution", "Speed up", "Turn left"],
      correctAnswer: "Stop",
      explanation:
        "A red traffic light means you must come to a complete stop before the intersection.",
      category: "traffic_lights",
    },
    {
      id: 2,
      question: "What is the speed limit in residential areas?",
      options: ["25 mph", "35 mph", "45 mph", "55 mph"],
      correctAnswer: "25 mph",
      explanation:
        "The speed limit in residential areas is typically 25 mph for safety.",
      category: "speed_limits",
    },
    {
      id: 3,
      question: "When should you use your headlights?",
      options: [
        "Only at night",
        "30 minutes after sunset until 30 minutes before sunrise",
        "Only in rain",
        "Only on highways",
      ],
      correctAnswer: "30 minutes after sunset until 30 minutes before sunrise",
      explanation:
        "Headlights must be used from 30 minutes after sunset until 30 minutes before sunrise.",
      category: "vehicle_operation",
    },
    {
      id: 4,
      question: "What does a yellow traffic light mean?",
      options: [
        "Speed up to beat the light",
        "Stop if safe to do so",
        "Continue through intersection",
        "Turn right only",
      ],
      correctAnswer: "Stop if safe to do so",
      explanation:
        "A yellow light means the red light is about to appear. Stop if you can do so safely.",
      category: "traffic_lights",
    },
    {
      id: 5,
      question: "How far should you stay behind the vehicle in front of you?",
      options: [
        "1 car length",
        "2-second rule",
        "5 car lengths",
        "As close as possible",
      ],
      correctAnswer: "2-second rule",
      explanation:
        "Maintain at least a 2-second following distance in good conditions.",
      category: "safe_driving",
    },
    {
      id: 6,
      question:
        "What should you do when approaching a school bus with flashing red lights?",
      options: [
        "Speed up and pass quickly",
        "Stop until lights stop flashing",
        "Honk and proceed",
        "Pass on the shoulder",
      ],
      correctAnswer: "Stop until lights stop flashing",
      explanation:
        "You must stop for a school bus with flashing red lights in both directions.",
      category: "special_vehicles",
    },
    {
      id: 7,
      question: "When making a right turn, you should:",
      options: [
        "Swing wide into other lane",
        "Turn from far left lane",
        "Stay close to right curb",
        "Honk before turning",
      ],
      correctAnswer: "Stay close to right curb",
      explanation:
        "When making a right turn, stay as close as practicable to the right-hand curb.",
      category: "turning",
    },
    {
      id: 8,
      question: "What does a solid white line between lanes mean?",
      options: [
        "You may change lanes",
        "Lane change prohibited",
        "Passing allowed",
        "HOV lane only",
      ],
      correctAnswer: "Lane change prohibited",
      explanation:
        "A solid white line indicates that lane changes are discouraged.",
      category: "road_markings",
    },
    {
      id: 9,
      question:
        "The maximum blood alcohol concentration (BAC) for drivers over 21 is:",
      options: ["0.10%", "0.08%", "0.05%", "0.02%"],
      correctAnswer: "0.08%",
      explanation:
        "The legal BAC limit for drivers over 21 is 0.08% in most states.",
      category: "alcohol_drugs",
    },
    {
      id: 10,
      question: "When parking downhill with a curb, you should:",
      options: [
        "Turn wheels toward curb",
        "Turn wheels away from curb",
        "Turn wheels straight",
        "Use parking brake only",
      ],
      correctAnswer: "Turn wheels toward curb",
      explanation:
        "Turn wheels toward the curb so the vehicle will roll into the curb if brakes fail.",
      category: "parking",
    },
    {
      id: 11,
      question: "A pedestrian has entered a crosswalk, you should:",
      options: [
        "Speed up to pass quickly",
        "Stop and yield",
        "Honk to warn them",
        "Drive around them",
      ],
      correctAnswer: "Stop and yield",
      explanation: "You must yield to pedestrians in crosswalks.",
      category: "pedestrians",
    },
    {
      id: 12,
      question: "What does a green arrow traffic signal mean?",
      options: [
        "Stop and wait for green",
        "Proceed with caution in direction of arrow",
        "Turn is prohibited",
        "All traffic must stop",
      ],
      correctAnswer: "Proceed with caution in direction of arrow",
      explanation:
        "A green arrow means you may make the movement indicated by the arrow.",
      category: "traffic_lights",
    },
    {
      id: 13,
      question: "When driving in fog, you should use:",
      options: [
        "High beam headlights",
        "Low beam headlights",
        "Parking lights only",
        "No lights",
      ],
      correctAnswer: "Low beam headlights",
      explanation:
        "Low beams work better in fog as high beams reflect back and reduce visibility.",
      category: "weather",
    },
    {
      id: 14,
      question: "What is the purpose of an acceleration lane?",
      options: [
        "To slow down",
        "To reach highway speed",
        "For emergency stops",
        "For parking",
      ],
      correctAnswer: "To reach highway speed",
      explanation:
        "Acceleration lanes allow you to reach the speed of traffic before merging.",
      category: "highways",
    },
    {
      id: 15,
      question: "When being passed by another vehicle, you should:",
      options: [
        "Increase your speed",
        "Move to the left",
        "Maintain speed and position",
        "Honk your horn",
      ],
      correctAnswer: "Maintain speed and position",
      explanation: "Maintain your speed and lane position when being passed.",
      category: "passing",
    },
    {
      id: 16,
      question: "A diamond-shaped sign indicates:",
      options: ["School zone", "Railroad crossing", "Warning", "Stop ahead"],
      correctAnswer: "Warning",
      explanation:
        "Diamond-shaped signs are warning signs for potential hazards.",
      category: "road_signs",
    },
    {
      id: 17,
      question: "What should you do at a flashing red traffic signal?",
      options: [
        "Stop and proceed when safe",
        "Slow down and proceed",
        "Treat as yield sign",
        "Ignore it",
      ],
      correctAnswer: "Stop and proceed when safe",
      explanation: "A flashing red light should be treated as a stop sign.",
      category: "traffic_lights",
    },
    {
      id: 18,
      question: "The '3-second rule' refers to:",
      options: [
        "Stopping distance",
        "Following distance",
        "Reaction time",
        "Merging time",
      ],
      correctAnswer: "Following distance",
      explanation: "The 3-second rule helps maintain safe following distance.",
      category: "safe_driving",
    },
    {
      id: 19,
      question: "When driving near a blind pedestrian, you should:",
      options: [
        "Honk to warn them",
        "Stop completely",
        "Proceed normally",
        "Exercise extra caution",
      ],
      correctAnswer: "Exercise extra caution",
      explanation:
        "Be prepared for blind pedestrians to step into the roadway.",
      category: "pedestrians",
    },
    {
      id: 20,
      question: "A yellow, pentagon-shaped sign indicates:",
      options: [
        "School zone",
        "Railroad crossing",
        "Stop ahead",
        "No passing zone",
      ],
      correctAnswer: "School zone",
      explanation: "Pentagon-shaped signs indicate school zones and crossings.",
      category: "road_signs",
    },
    {
      id: 21,
      question: "When making a left turn at an intersection, you should:",
      options: [
        "Turn from any lane",
        "Yield to oncoming traffic",
        "Speed up to beat traffic",
        "Turn from right lane",
      ],
      correctAnswer: "Yield to oncoming traffic",
      explanation:
        "You must yield to oncoming traffic when making a left turn.",
      category: "turning",
    },
    {
      id: 22,
      question: "What does a broken yellow line mean?",
      options: [
        "No passing allowed",
        "Passing allowed when safe",
        "HOV lane",
        "Lane ends",
      ],
      correctAnswer: "Passing allowed when safe",
      explanation: "Broken yellow lines allow passing when safe to do so.",
      category: "road_markings",
    },
    {
      id: 23,
      question: "The proper hand signal for a left turn is:",
      options: [
        "Left arm straight out",
        "Left arm upward",
        "Left arm downward",
        "Right arm out",
      ],
      correctAnswer: "Left arm straight out",
      explanation: "Left arm straight out indicates a left turn.",
      category: "signals",
    },
    {
      id: 24,
      question: "When entering a freeway, you should:",
      options: [
        "Stop before merging",
        "Match freeway speed",
        "Enter slowly",
        "Use hazard lights",
      ],
      correctAnswer: "Match freeway speed",
      explanation:
        "Match the speed of traffic in the lane you're merging into.",
      category: "highways",
    },
    {
      id: 25,
      question: "A red triangle sign indicates:",
      options: ["Stop", "Yield", "Do Not Enter", "Wrong Way"],
      correctAnswer: "Yield",
      explanation: "Red triangle signs indicate yield right-of-way.",
      category: "road_signs",
    },
    {
      id: 26,
      question: "When driving in heavy rain, you should:",
      options: [
        "Use cruise control",
        "Increase following distance",
        "Use high beams",
        "Drive in center lane",
      ],
      correctAnswer: "Increase following distance",
      explanation: "Increase following distance to 4+ seconds in heavy rain.",
      category: "weather",
    },
    {
      id: 27,
      question: "What does a white curb typically indicate?",
      options: [
        "Passenger loading",
        "Commercial loading",
        "No parking",
        "Time-limited parking",
      ],
      correctAnswer: "Passenger loading",
      explanation: "White curbs are for passenger loading and unloading.",
      category: "parking",
    },
    {
      id: 28,
      question:
        "When approaching a railroad crossing with flashing lights, you should:",
      options: [
        "Speed up to cross quickly",
        "Stop and wait for train to pass",
        "Proceed with caution",
        "Stop only if train is visible",
      ],
      correctAnswer: "Stop and wait for train to pass",
      explanation: "Stop when lights are flashing and wait until they stop.",
      category: "railroad",
    },
    {
      id: 29,
      question: "The maximum speed limit on most rural interstate highways is:",
      options: ["55 mph", "65 mph", "70 mph", "75 mph"],
      correctAnswer: "70 mph",
      explanation: "Most rural interstates have 70 mph speed limits.",
      category: "speed_limits",
    },
    {
      id: 30,
      question:
        "When parallel parking, your wheels should be within how many inches of the curb?",
      options: ["6 inches", "12 inches", "18 inches", "24 inches"],
      correctAnswer: "12 inches",
      explanation:
        "Wheels must be within 12 inches of the curb when parallel parking.",
      category: "parking",
    },
    {
      id: 31,
      question: "A flashing yellow traffic signal means:",
      options: [
        "Stop immediately",
        "Proceed with caution",
        "Yield to all traffic",
        "Prepare to stop",
      ],
      correctAnswer: "Proceed with caution",
      explanation: "Flashing yellow means proceed with caution.",
      category: "traffic_lights",
    },
    {
      id: 32,
      question:
        "What should you do when an emergency vehicle approaches with sirens?",
      options: [
        "Speed up to get out of way",
        "Pull to right and stop",
        "Continue normally",
        "Stop in lane",
      ],
      correctAnswer: "Pull to right and stop",
      explanation: "Pull to the right edge of the roadway and stop.",
      category: "emergency_vehicles",
    },
    {
      id: 33,
      question: "A blue sign with white lettering typically indicates:",
      options: [
        "Motorist services",
        "Regulatory information",
        "Warning",
        "Construction",
      ],
      correctAnswer: "Motorist services",
      explanation: "Blue signs provide motorist services information.",
      category: "road_signs",
    },
    {
      id: 34,
      question: "When driving at night, you should:",
      options: [
        "Use high beams always",
        "Increase your speed",
        "Reduce your speed",
        "Follow closer",
      ],
      correctAnswer: "Reduce your speed",
      explanation: "Reduce speed at night due to reduced visibility.",
      category: "night_driving",
    },
    {
      id: 35,
      question: "What does a double solid yellow line mean?",
      options: [
        "Passing allowed",
        "No passing either direction",
        "HOV lane",
        "Turning lane",
      ],
      correctAnswer: "No passing either direction",
      explanation:
        "Double solid yellow lines prohibit passing in both directions.",
      category: "road_markings",
    },
    {
      id: 36,
      question: "When changing lanes, you should:",
      options: [
        "Check mirrors only",
        "Signal and check blind spot",
        "Change quickly",
        "Honk then change",
      ],
      correctAnswer: "Signal and check blind spot",
      explanation:
        "Always signal and check your blind spot before changing lanes.",
      category: "lane_changes",
    },
    {
      id: 37,
      question: "A green traffic light means:",
      options: [
        "Go if clear",
        "Stop immediately",
        "Proceed with caution",
        "Yield to pedestrians",
      ],
      correctAnswer: "Go if clear",
      explanation:
        "Green means go after yielding to vehicles and pedestrians still in intersection.",
      category: "traffic_lights",
    },
    {
      id: 38,
      question: "The minimum following distance in poor weather is:",
      options: ["2 seconds", "3 seconds", "4 seconds", "6 seconds"],
      correctAnswer: "4 seconds",
      explanation:
        "Increase following distance to 4+ seconds in poor conditions.",
      category: "weather",
    },
    {
      id: 39,
      question: "When parking on a hill with no curb, you should:",
      options: [
        "Turn wheels toward road",
        "Turn wheels away from road",
        "Turn wheels straight",
        "Use parking brake only",
      ],
      correctAnswer: "Turn wheels toward road",
      explanation:
        "Turn wheels toward the road so vehicle rolls away from traffic.",
      category: "parking",
    },
    {
      id: 40,
      question: "A rectangular red and white sign indicates:",
      options: ["Warning", "Regulatory", "Guide", "Construction"],
      correctAnswer: "Regulatory",
      explanation: "Rectangular red and white signs are regulatory signs.",
      category: "road_signs",
    },
    {
      id: 41,
      question: "When driving in a roundabout, you should:",
      options: [
        "Yield to entering traffic",
        "Yield to circulating traffic",
        "Stop before entering",
        "Honk before entering",
      ],
      correctAnswer: "Yield to circulating traffic",
      explanation: "Yield to traffic already in the roundabout.",
      category: "intersections",
    },
    {
      id: 42,
      question: "What should you do when your vehicle starts to skid?",
      options: [
        "Brake hard",
        "Steer into skid",
        "Accelerate",
        "Steer opposite skid",
      ],
      correctAnswer: "Steer into skid",
      explanation:
        "Steer in the direction you want the front of the vehicle to go.",
      category: "emergency",
    },
  ];

  const filteredQuestions = allQuestions.filter((q) => {
    const matchesCategory =
      selectedCategory === "all" || q.category === selectedCategory;
    const matchesSearch =
      q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { id: "all", name: "All Categories" },
    { id: "traffic_lights", name: "Traffic Lights" },
    { id: "speed_limits", name: "Speed Limits" },
    { id: "road_signs", name: "Road Signs" },
    { id: "road_markings", name: "Road Markings" },
    { id: "parking", name: "Parking" },
    { id: "turning", name: "Turning" },
    { id: "safe_driving", name: "Safe Driving" },
    { id: "weather", name: "Weather" },
    { id: "emergency", name: "Emergency" },
  ];

  const openQuestionModal = (question) => {
    setSelectedQuestion(question);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedQuestion(null);
  };

  return (
    <LinearGradient
      colors={["#fff", "#3895d3", "#000000"]}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <Ionicons name="arrow-back" size={24} color="#333" />
            <Text style={styles.backButtonText}></Text>
          </TouchableOpacity>

          <Text style={styles.title}>📚 General Questions and Answer</Text>
          <Text style={styles.subtitle}>42 Questions & Answers</Text>
        </View>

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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.id &&
                    styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id &&
                      styles.categoryTextActive,
                  ]}
                >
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
                <Text style={styles.questionCategory}>
                  {question.category.replace("_", " ")}
                </Text>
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
              <Text style={styles.noResultsSubtext}>
                Try adjusting your search or filter
              </Text>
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
                    <Text style={styles.modalTitle}>
                      Question {selectedQuestion.id}
                    </Text>
                    <TouchableOpacity
                      onPress={closeModal}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color="#333" />
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={styles.modalBody}>
                    <Text style={styles.modalQuestion}>
                      {selectedQuestion.question}
                    </Text>

                    <View style={styles.optionsContainer}>
                      {selectedQuestion.options.map((option, index) => (
                        <View
                          key={index}
                          style={[
                            styles.option,
                            option === selectedQuestion.correctAnswer &&
                              styles.correctOption,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionText,
                              option === selectedQuestion.correctAnswer &&
                                styles.correctOptionText,
                            ]}
                          >
                            {String.fromCharCode(65 + index)}. {option}
                          </Text>
                          {option === selectedQuestion.correctAnswer && (
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color="#4CAF50"
                            />
                          )}
                        </View>
                      ))}
                    </View>

                    <View style={styles.explanationContainer}>
                      <Text style={styles.explanationTitle}>Explanation:</Text>
                      <Text style={styles.explanationText}>
                        {selectedQuestion.explanation}
                      </Text>
                    </View>

                    <View style={styles.categoryInfo}>
                      <Text style={styles.categoryLabel}>Category:</Text>
                      <Text style={styles.categoryValue}>
                        {selectedQuestion.category.replace("_", " ")}
                      </Text>
                    </View>
                  </ScrollView>
                </>
              )}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // ✅ FULL-WIDTH LOGIC:
    width: Platform.OS === "web" ? "100vw" : "100%",
    marginLeft: Platform.OS === "web" ? "calc(-50vw + 50%)" : 0,
    left: Platform.OS === "web" ? 0 : "auto",
    right: Platform.OS === "web" ? 0 : "auto",
    position: Platform.OS === "web" ? "relative" : "static",
    alignSelf: "stretch",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    backgroundColor: "white",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    padding: 8,
    alignSelf: "flex-start",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginLeft: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
  },
  controls: {
    backgroundColor: "white",
    //padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 5,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#333",
  },
  categoryScroll: {
    marginHorizontal: -16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
    marginHorizontal: 4,
  },
  categoryButtonActive: {
    backgroundColor: "#007AFF",
  },
  categoryText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "white",
  },
  questionsContainer: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  questionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#007AFF",
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  questionCategory: {
    fontSize: 12,
    color: "#666",
    textTransform: "capitalize",
  },
  questionText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    lineHeight: 22,
    marginBottom: 12,
  },
  answerPreview: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  answerLabel: {
    fontSize: 14,
    color: "#666",
    marginRight: 6,
  },
  answerText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  moreInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 8,
  },
  moreInfoText: {
    fontSize: 12,
    color: "#007AFF",
  },
  noResults: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  noResultsText: {
    fontSize: 18,
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalQuestion: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    lineHeight: 24,
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  correctOption: {
    backgroundColor: "#e8f5e8",
    borderColor: "#4CAF50",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  correctOptionText: {
    color: "#2e7d32",
    fontWeight: "500",
  },
  explanationContainer: {
    backgroundColor: "#e3f2fd",
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1565c0",
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  categoryInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#666",
    marginRight: 8,
  },
  categoryValue: {
    fontSize: 14,
    color: "#333",
    textTransform: "capitalize",
  },
});

export default RevisionScreen;