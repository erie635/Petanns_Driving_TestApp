import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Pressable,
  Linking,
  BackHandler,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { useRouter } from "expo-router";
import { GoogleGenAI } from "@google/genai";
import { trackCourseActivity } from "../config/firebaseConfig";

const ai = new GoogleGenAI({ apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY });

export default function AddCourse() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [courseText, setCourseText] = useState("");
  const [topics, setTopics] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [searchResult, setSearchResult] = useState("");
  const [apiStatus, setApiStatus] = useState("untested");
  const [searchStartTime, setSearchStartTime] = useState(null);
  const [aiSessionStartTime, setAiSessionStartTime] = useState(null);

  const handleBackPress = () => {
    console.log("🔙 Back button pressed - navigating to NoCourse");
    router.back();
    return true;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => backHandler.remove();
  }, []);

  const callGeminiAPI = async (prompt) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("API Error:", error);
      throw new Error(`Failed to generate content: ${error.message}`);
    }
  };

  const generateTopicsWithAPI = async (topic) => {
    const prompt = `Generate 5 course topics for learning about: ${topic}. 
    Return only the topics as a bullet list without any additional text.
    Format: • Topic 1\n• Topic 2\n• Topic 3\n• Topic 4\n• Topic 5`;
    
    try {
      const result = await callGeminiAPI(prompt);
      const topics = result
        .split('\n')
        .filter((line) => line.trim().startsWith('-') || line.trim().startsWith('•'))
        .map((line) => line.replace(/^[-•]\s*/, '').trim())
        .filter((t) => t.length > 0);
      return topics.length > 0
        ? topics
        : [
            "Introduction to " + topic,
            "Basic Concepts and Fundamentals",
            "Practical Applications",
            "Advanced Techniques",
            "Real-world Examples",
          ];
    } catch (error) {
      console.error("Topic Generation Error:", error);
      return [
        "Introduction to " + topic,
        "Basic Concepts",
        "Practical Applications",
        "Advanced Topics",
        "Case Studies",
      ];
    }
  };

  const searchTopicWithAPI = async (topic) => {
    const prompt = `Provide a comprehensive explanation about: ${topic}. 
    If it's about driving, include Kenyan traffic rules, road signs, and practical steps. 
    If it's about computers, explain it in a beginner-friendly way. Keep it under 300 words and images. developed by software engeneer Erick Olela`;
    
    try {
      const result = await callGeminiAPI(prompt);
      return result || "No result found.";
    } catch (error) {
      console.error("Search Error:", error);
      throw new Error("Failed to search topic");
    }
  };

  const onGenerateTopic = async () => {
    if (!courseText.trim()) {
      alert("Please enter a topic first");
      return;
    }
    if (topics.length > 0) {
      setTopics([]);
      return;
    }
    setLoading(true);
    try {
      const generatedTopics = await generateTopicsWithAPI(courseText);
      setTopics(generatedTopics);
      await trackCourseActivity.create(courseText, generatedTopics.length, selectedTopics);
      console.log("✅ Course generation activity tracked");
    } catch (error) {
      alert("Failed to generate topics. Please try again.");
      console.error("Generation Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const onSearchTopic = async () => {
    if (!courseText.trim()) {
      alert("Please enter something to search");
      return;
    }
    if (searchResult) {
      setSearchResult("");
      setSearchStartTime(null);
      return;
    }
    setSearchLoading(true);
    const searchStart = Date.now();
    setSearchStartTime(searchStart);
    try {
      await trackCourseActivity.search(courseText, 0);
      console.log("✅ Search activity tracked");
      const result = await searchTopicWithAPI(courseText);
      setSearchResult(result);
      const searchDuration = Math.floor((Date.now() - searchStart) / 1000);
      await trackCourseActivity.aiSession(searchDuration, courseText);
      console.log("✅ AI session activity tracked with duration:", searchDuration, "seconds");
    } catch (error) {
      alert("Failed to search topic. Please try again.");
      console.error("Search Error:", error);
    } finally {
      setSearchLoading(false);
      setSearchStartTime(null);
    }
  };

  const toggleTopicSelection = (topic) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter((t) => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const createCourse = async () => {
    if (selectedTopics.length === 0) {
      alert("Please select at least one topic");
      return;
    }
    await trackCourseActivity.create(courseText, topics.length, selectedTopics);
    console.log("✅ Final course creation tracked with selected topics");
    alert(`Creating course with topics: ${selectedTopics.join(", ")}`);
    router.back();
  };

  const testApiConnection = async () => {
    setApiStatus("testing");
    try {
      const result = await callGeminiAPI("Hello");
      setApiStatus("success");
      alert("API connection successful!");
    } catch (error) {
      setApiStatus("failed");
      alert("API connection failed: " + error.message);
    }
  };

  const openApiGuide = () => {
    Linking.openURL("https://ai.google.dev/gemini-api/docs/api-key");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <ScrollView
        style={styles.container}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.title}>Create New Course</Text>
        <Text style={styles.subtitle}>What do you want to learn today?</Text>
        <Text style={styles.subtitle2}>
          Enter any topic you want to learn about. For example, "Introduction to Driving Classes", 
          "vehicle maintenance", "Anything about computer packages", or "or basic computer skills".
        </Text>

        <View style={styles.apiStatusCard}>
          <Text style={styles.apiStatusTitle}>Network Connection Status</Text>
          <View style={styles.apiStatusRow}>
            <View style={[
              styles.statusIndicator, 
              apiStatus === "untested" && styles.statusUntested,
              apiStatus === "testing" && styles.statusTesting,
              apiStatus === "success" && styles.statusSuccess,
              apiStatus === "failed" && styles.statusFailed
            ]} />
            <Text style={styles.apiStatusText}>
              {apiStatus === "untested" && "Not tested yet"}
              {apiStatus === "testing" && "Testing connection..."}
              {apiStatus === "success" && "Connected successfully"}
              {apiStatus === "failed" && "Connection failed"}
            </Text>
          </View>
          <Text style={styles.apiHelpText}>
            Having Connection issues? Check your Network Setting to ensure it is properly configured for the Better connection.
          </Text>
          <View style={styles.apiButtonRow}>
            <TouchableOpacity style={styles.testButton} onPress={testApiConnection}>
              <Text style={styles.testButtonText}>Test Network Connection</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          placeholder="Enter any topic you want to learn about..."
          style={styles.TextInput}
          numberOfLines={3}
          multiline={true}
          value={courseText}
          onChangeText={setCourseText}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.outlineButton]}
            onPress={onGenerateTopic}
            disabled={loading}
          >
            {!loading ? (
              <Text style={[styles.buttonText, styles.outlineText]}>
                {topics.length > 0 ? "Hide Topics" : "Generate Topics"}
              </Text>
            ) : (
              <ActivityIndicator size={"small"} color="#0075ff" />
            )}
          </TouchableOpacity>

          <View style={styles.buttonSpacer} />

          <TouchableOpacity
            style={[styles.button, styles.fillButton]}
            onPress={onSearchTopic}
            disabled={searchLoading}
          >
            {!searchLoading ? (
              <Text style={[styles.buttonText, styles.fillText]}>
                {searchResult ? "Hide Search" : "Search Topic"}
              </Text>
            ) : (
              <ActivityIndicator size={"small"} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>

        {searchResult ? (
          <View style={styles.searchResultContainer}>
            <Text style={styles.searchResultTitle}>Search Results:</Text>
            <Text style={styles.searchResultText}>{searchResult}</Text>
          </View>
        ) : null}

        {topics.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>
              Select topics for your course (tap to select, long‑press to search):
            </Text>

            <View style={styles.topicsContainer}>
              {topics.map((item, index) => (
                <Pressable
                  key={index}
                  style={[
                    styles.topicItem,
                    selectedTopics.includes(item) && styles.selectedTopicItem,
                  ]}
                  onPress={() => toggleTopicSelection(item)}
                  onLongPress={() => {
                    setCourseText(item); // ✅ long‑press copies topic to input
                    // Optional: automatically trigger search? User can press Search button.
                  }}
                  delayLongPress={500} // optional, adjust as needed
                >
                  <Text
                    style={[
                      styles.topicText,
                      selectedTopics.includes(item) && styles.selectedTopicText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            {selectedTopics.length > 0 && (
              <TouchableOpacity
                style={[styles.button, styles.fillButton, styles.createButton]}
                onPress={createCourse}
              >
                <Text style={[styles.buttonText, styles.fillText]}>
                  Create Course with {selectedTopics.length} Topics
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff"
  },
  scrollContent: {
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    textAlign: "center",
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
  },
  subtitle: {
    fontSize: 17,
    textAlign: "center",
    fontWeight: "bold",
    marginTop: 10,
    color: "#6d6767",
  },
  subtitle2: {
    textAlign: "center",
    marginTop: 10,
    color: "#999",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  TextInput: {
    marginTop: 20,
    padding: 5,
    borderWidth: 1,
    borderRadius: 15,
    color: "#333",
    fontSize: 16,
    textAlignVertical: "top",
    borderColor: "#686363",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "space-between",
    gap: 10,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  fillButton: {
    backgroundColor: "#0075ff"
  },
  outlineButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#0075ff",
  },
  buttonText: {
    fontSize: 13,
    fontWeight: "800"
  },
  fillText: {
    color: "#fff"
  },
  outlineText: {
    color: "#0075ff"
  },
  buttonSpacer: {
    width: 10
  },
  searchResultContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#f0f8ff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d1e7ff",
  },
  searchResultTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0066cc",
    marginBottom: 10,
  },
  searchResultText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20
  },
  sectionTitle: {
    textAlign: "center",
    marginTop: 30,
    color: "#1d1616",
    fontSize: 16,
    fontWeight: "bold",
  },
  topicsContainer: {
    marginTop: 15,
    paddingHorizontal: 10
  },
  topicItem: {
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f9f9f9",
  },
  selectedTopicItem: {
    backgroundColor: "#e3f2fd",
    borderColor: "#2196f3"
  },
  topicText: {
    fontSize: 14,
    color: "#333"
  },
  selectedTopicText: {
    color: "#2196f3",
    fontWeight: "bold"
  },
  createButton: {
    marginTop: 20,
    marginBottom: 30,
  },
  apiStatusCard: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 20,
  },
  apiStatusTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  apiStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusUntested: {
    backgroundColor: "#888",
  },
  statusTesting: {
    backgroundColor: "#ff9800",
  },
  statusSuccess: {
    backgroundColor: "#4caf50",
  },
  statusFailed: {
    backgroundColor: "#f44336",
  },
  apiStatusText: {
    fontSize: 14,
    fontWeight: "500",
  },
  apiHelpText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
    lineHeight: 20,
  },
  apiButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  testButton: {
    backgroundColor: "#0075ff",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
  },
  testButtonText: {
    color: "white",
    fontWeight: "600",
  },
  guideButton: {
    backgroundColor: "transparent",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#0075ff",
    flex: 1,
    alignItems: "center",
  },
  guideButtonText: {
    color: "#0075ff",
    fontWeight: "600",
  },
});