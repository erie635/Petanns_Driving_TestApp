import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Dimensions, Animated, Linking, Platform, ScrollView, BackHandler, Alert } from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { auth, db } from "../config/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';

// Conditional import for WebView (mobile only)
let WebView;
if (Platform.OS !== 'web') {
  try {
    WebView = require('react-native-webview').WebView;
  } catch (error) {
    console.log("WebView not available:", error);
  }
}

// Get screen dimensions for responsive design
const { width, height } = Dimensions.get('window');
const isSmallPhone = width < 375; // iPhone SE, small Android
const isPhone = width >= 375 && width < 768; // Most phones
const isTablet = width >= 768 && width < 1024; // Tablet threshold
const isDesktop = width >= 1024; // Desktop threshold

// UNIFIED IMAGE DIMENSIONS - Same size for all devices
const getImageDimensions = () => {
  // Use percentage-based dimensions for consistent sizing
  const cardWidth = isDesktop ? width * 0.28 : 
                   isTablet ? width * 0.42 : 
                   width * 0.9; // Single column for phones
  
  const imageHeight = isDesktop ? 180 : 
                     isTablet ? 160 : 
                     isPhone ? 170 : 
                     150; // Small phones
  
  return {
    courseImage: { width: cardWidth - 40, height: imageHeight }, // Consistent width within cards
    backgroundImage: { width: '100%', height: '100%' },
    videoContainer: { 
      width: isDesktop ? 650 : 
             isTablet ? width * 0.9 : 
             width * 0.95, 
      height: isDesktop ? 360 : 
              isTablet ? 300 : 
              isPhone ? 220 : 
              180 
    },
    cardWidth: cardWidth // Return card width for consistent layout
  };
};

// Balloon component
const Balloon = ({ color, size, duration, delay }) => {
  const translateY = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: -200,
      duration: duration,
      delay: delay,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: Math.random() * width,
        transform: [{ translateY }],
        width: size,
        height: size * 1.2,
        borderRadius: size / 2,
        backgroundColor: color,
      }}
    />
  );
};

export default function Courses() {
  const router = useRouter();
  const [showCourseList, setShowCourseList] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [userName, setUserName] = useState("Student");
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [showBalloons, setShowBalloons] = useState(false);
  const [isVideoVisible, setIsVideoVisible] = useState(false);

  const imageDimensions = getImageDimensions();

  // ✅ SIMPLIFIED NAVIGATION FUNCTION - WORKS THE SAME ON ALL DEVICES
  const handleNavigateToFlashCard = () => {
    console.log('🔄 Navigating to Explore/FlashCard...');
    // Use router.replace for consistent navigation behavior
    router.push({pathname:"/home", params:{showQuestions: "false"}});
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    if (selectedCourse) {
      // If we're viewing course details, go back to course list
      setSelectedCourse(null);
    } else if (showCourseList) {
      // If we're viewing course list, go back to main screen
      setShowCourseList(false);
    } else {
      // If we're on main screen, navigate directly to FlashCard
      handleNavigateToFlashCard();
    }
    return true; // Prevent default back behavior
  };

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, [selectedCourse, showCourseList]); // Add dependencies to ensure latest state

  const handleBrowseCourses = () => {
    setShowBalloons(true);
    setTimeout(() => {
      setShowCourseList(true);
      setShowBalloons(false);
    }, 2000);
  };

  const handlePlayVideo = () => {
    setIsVideoVisible(true);
  };

  // Get dynamic button text based on current state
  const getBackButtonText = () => {
    if (selectedCourse) {
      return "Back to Courses";
    } else if (showCourseList) {
      return "Back to Explore";
    } else {
      return "Back to FlashCard";
    }
  };

  // Get dynamic button color based on current state
  const getBackButtonColor = () => {
    if (selectedCourse) {
      return '#FFA500';
    } else if (showCourseList) {
      return '#0075ff';
    } else {
      return '#0075ff';
    }
  };

  // Platform-specific video renderer
  const renderVideoPlayer = () => {
    const videoUrl = 'https://youtu.be/Ci11xo0SzZU?si=Xg8A9K17zc_cVxKs';
    const videoId = 'Ci11xo0SzZU';
    const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}`;
    
    if (Platform.OS === 'web') {
      return (
        <iframe
          width="100%"
          height="100%"
          src={embedUrl}
          frameBorder="0"
          allow="autoplay; encrypted-media"
          allowFullScreen
          style={styles.videoPlayer}
        />
      );
    } else if (WebView) {
      return (
        <WebView
          style={styles.videoPlayer}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          source={{ uri: embedUrl }}
          allowsFullscreenVideo={true}
        />
      );
    } else {
      return (
        <TouchableOpacity 
          style={styles.videoPlaceholder}
          onPress={() => Linking.openURL(videoUrl)}
        >
          <View style={styles.videoPlaceholderContent}>
            <Ionicons name="open-outline" size={isDesktop ? 60 : isSmallPhone ? 30 : 50} color="white" />
            <Text style={styles.videoPlaceholderText}>Tap to open video in browser</Text>
          </View>
        </TouchableOpacity>
      );
    }
  };

  // Fetch user data from Firestore
  useEffect(() => {
      const fetchUserData = async () => {
          try {
              const user = auth.currentUser;
              if (user) {
                  setUserEmail(user.email);
                  const userDoc = await getDoc(doc(db, "user", user.email));
                  if (userDoc.exists()) {
                      const userData = userDoc.data();
                      setUserName(userData.name || userData.fullName || user.email.split('@')[0]);
                  } else {
                      setUserName(user.email.split('@')[0]);
                  }
              }
          } catch (error) {
              console.error("Error fetching user data:", error);
          } finally {
              setLoading(false);
          }
      };

      fetchUserData();
  }, []);

  // Course data with optimized image references
  const courselist = [
    { 
      id: '1', 
      title: 'Category A2 Driving Course',
      price: 'Ksh 7500/-',
      image: require('../../assets/images/bike_riders.jpg'),
      description: 'This category is for A2 (Motorcycle not exceeding 400cc).',
      Standard: [
        'The A2 Light motorcycle will cover the below:',
        '• Enables one to ride a motorcycle above 50cc',
        '• Can carry a maximum load of 60 Kg (for up to 400cc)',
        '• Can carry a pillion passenger',
        '• Can be ridden on all roads except expressways'
      ] 
    },
    { 
      id: '2', 
      title: 'Category B1/B2 Driving Course',
      price: 'Ksh 13,500/-',
      image: require('../../assets/images/saloon2.jpg'),
      description: 'This category is for light vehicles (not exceeding 2500kg).',
      questions: [
        'B1 and B2 (Automatic and Manual Saloon Car)',
        'Includes Automatic and Manual of the above vehicle class.',
        'Age Limit: 18 Years'
      ] 
    },
    { 
      id: '3', 
      title: 'Category B1/C Driving Course Combine',
      price: 'KSh 17,500/-',
      image: require('../../assets/images/BC1.jpg'),
      description: 'This category is for heavy vehicles and small cars.',
      questions: [
        "This Driving Course will cover the below:",
        "Manual Saloon Car and Lorry",
        "Only Manual of the above vehicle class.",
        "Age limit: 20 Years",
        "Note: Class C1 Exams after 2 Years."
      ] 
    },
    { 
      id: '4', 
      title: 'Category C1 Driving Course',
      price: 'KSh 14,500/-',
      image: require('../../assets/images/C1.jpg'),
      description: 'This category is for C1 (Light Truck)',
      questions: [
       "In this course, you learn how to ride a light truck.",
       "The requirements of this course include:- You must be above 22 years old, a passport photo, a copy of your ID, and two years of experience in B2 with a license.",
       "We also offer Half course at Ksh 10,000 and theory classes only at Ksh 8,000.",
       "Age Limit: 22 Years"
      ] 
    },
    { 
      id: '5', 
      title: 'Category CE Driving Course',
      price: 'KSh 26,000/-',
      image: require('../../assets/images/ce.jpg'),
      description: 'This category is for CE (Trailer)',
      questions: [
        "B, C, C1 License of 5 Years Experience.",
        "Articulated Truck/ trailer/- Was KSh30,000 Now KSh26,000/- Only. This course will prepare you well for articulated trucks and/or trailers which is a major employer in Kenya's transport industry."
      ] 
    },
    { 
      id: '6', 
      title: 'Category D1 Driving Course',
      price: 'KSh 8000/-',
      image: require('../../assets/images/D1.jpg'),
      description: 'This category is for D1 Van (PSV)',
      questions: [
        "In this course, you learn how to drive a Van (not more than 14 passengers).",
        "The requirements of this course include:- You must be above 22 years old, a passport photo, a copy of your ID, and four years of experience in B1 and B2.",
        "Age Limit: 24 Years"
      ] 
    }
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading user data...</Text>
      </View>
    );
  }

  if (selectedCourse) {
    return (
      <ScrollView style={styles.detailContainer} contentContainerStyle={styles.detailContent}>
        <Text style={styles.welcomeText}>
          Welcome, {userName}!
        </Text>
        <Text style={styles.courseTitle}>
          {selectedCourse.title}
        </Text>
        
        <Text style={styles.courseDescription}>
          {selectedCourse.description}
        </Text>
        
        <FlatList
          scrollEnabled={false}
          data={selectedCourse.questions || selectedCourse.Standard}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.questionItem}>
              <Text style={styles.questionText}>{item}</Text>
            </View>
          )}
        />
        
        {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
        <TouchableOpacity 
          onPress={handleBackPress}
          style={[styles.backButton, {backgroundColor: getBackButtonColor()}]}
        >
          <Text style={styles.buttonText}>{getBackButtonText()}</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (showCourseList) {
    return (
      <View style={styles.courseListContainer}>
        <Text style={styles.welcomeText}>
          Welcome, {userName}!
        </Text>
        <Text style={styles.availableCoursesTitle}>
          Available Courses
        </Text>

        <FlatList
          data={courselist}
          numColumns={isDesktop ? 3 : isTablet ? 2 : 1}
          columnWrapperStyle={(isDesktop || isTablet) && styles.row}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.courseListContent}
          renderItem={({ item }) => (
            <View style={[
              styles.courseCard,
              { width: imageDimensions.cardWidth }
            ]}>
              <Image 
                source={item.image} 
                style={[
                  styles.courseImage, 
                  { 
                    width: imageDimensions.courseImage.width,
                    height: imageDimensions.courseImage.height 
                  }
                ]} 
                resizeMode="contain"
              />
              <View style={styles.priceContainer}>
                <Text style={styles.priceText}>{item.price}</Text>
              </View>
              <Text style={styles.courseTitleText}>{item.title}</Text>
              <Text style={styles.courseDescText} numberOfLines={2}>
                {item.description}
              </Text>
              <TouchableOpacity 
                onPress={() => setSelectedCourse(item)}
                style={styles.exploreButton}
              >
                <Text style={styles.exploreButtonText}>Explore Questions</Text>
              </TouchableOpacity>
            </View>
          )}
        />
        
        {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
        <TouchableOpacity 
          onPress={handleBackPress}
          style={[styles.backButton, {backgroundColor: getBackButtonColor()}]}
        >
          <Text style={styles.buttonText}>{getBackButtonText()}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <Image 
        source={require('../../assets/images/bigback.jpg')} 
        style={[
          styles.backgroundImage, 
          { 
            width: imageDimensions.backgroundImage.width,
            height: imageDimensions.backgroundImage.height 
          }
        ]} 
        resizeMode="cover"
      />
      <ScrollView contentContainerStyle={styles.container}>
        {showBalloons && (
          <>
            <Balloon color="#FF6B6B" size={isDesktop ? 60 : isSmallPhone ? 30 : isTablet ? 50 : 40} duration={3000} delay={30} />
            <Balloon color="#4ECDC4" size={isDesktop ? 70 : isSmallPhone ? 35 : isTablet ? 60 : 50} duration={3500} delay={700} />
            <Balloon color="#FFE66D" size={isDesktop ? 65 : isSmallPhone ? 32 : isTablet ? 55 : 45} duration={3200} delay={700} />
            <Balloon color="#6B5B95" size={isDesktop ? 55 : isSmallPhone ? 28 : isTablet ? 45 : 35} duration={2800} delay={900} />
            <Balloon color="#88D8B0" size={isDesktop ? 75 : isSmallPhone ? 38 : isTablet ? 65 : 55} duration={4000} delay={1000} />
          </>
        )}
        
        {/* Video Player */}
        <View style={[
          styles.videoContainer, 
          { 
            width: imageDimensions.videoContainer.width,
            height: imageDimensions.videoContainer.height 
          }
        ]}>
          {isVideoVisible ? (
            renderVideoPlayer()
          ) : (
            <TouchableOpacity 
              style={styles.videoPlaceholder}
              onPress={handlePlayVideo}
            >
              <View style={styles.videoPlaceholderContent}>
                <Ionicons name="play-circle" size={isDesktop ? 60 : isSmallPhone ? 30 : 50} color="white" />
                <Text style={styles.videoPlaceholderText}>Tap to play video</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={styles.exploreTitle}>Our Courses</Text>
        
        <Text style={styles.welcomeText}>
          Welcome, {userName}!
        </Text>
        <TouchableOpacity 
          onPress={handleBrowseCourses}
          style={styles.browseButton}
        >
          <Text style={styles.browseButtonText}>Browse Courses</Text>
        </TouchableOpacity>

        {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
        <TouchableOpacity 
          onPress={handleBackPress}
          style={[styles.backButton, {backgroundColor: getBackButtonColor(), marginTop: 20, marginBottom: 40}]}
        >
          <Text style={styles.buttonText}>{getBackButtonText()}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    flexGrow: 1,
    padding: isSmallPhone ? 10 : isPhone ? 15 : isTablet ? 20 : 25,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: height,
    width: '100%',
    maxWidth: '100%',
  },
  loadingContainer: {
    padding: 20, 
    alignItems: 'center', 
    justifyContent: 'center', 
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
  },
  detailContainer: {
    flex: 1,
    backgroundColor: '#fff',
    width: '100%',
  },
  detailContent: {
    padding: isSmallPhone ? 15 : isPhone ? 18 : isTablet ? 22 : 26,
    width: '100%',
    maxWidth: '100%',
  },
  courseListContainer: {
    flex: 1,
    backgroundColor: '#fff',
    width: '100%',
  },
  courseListContent: {
    padding: isSmallPhone ? 10 : isPhone ? 15 : isTablet ? 18 : 22,
    width: '100%',
    maxWidth: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: isSmallPhone ? 16 : isPhone ? 18 : isTablet ? 20 : 22,
    fontFamily: 'Roboto-Regular',
    textAlign: 'center',
    width: '100%',
  },
  exploreTitle: {
    fontSize: isSmallPhone ? 22 : isPhone ? 26 : isTablet ? 30 : 34, 
    marginBottom: isSmallPhone ? 12 : isPhone ? 15 : isTablet ? 18 : 22, 
    marginTop: isSmallPhone ? 20 : isPhone ? 25 : isTablet ? 30 : 35, 
    fontWeight: 'bold', 
    color: '#fff',
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  welcomeText: {
    fontSize: isSmallPhone ? 16 : isPhone ? 18 : isTablet ? 20 : 24,
    marginBottom: isSmallPhone ? 15 : isPhone ? 18 : isTablet ? 22 : 26,
    fontFamily: 'Roboto-Regular',
    zIndex: 1,
    color: '#fff',
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  availableCoursesTitle: {
    fontFamily: "outfit-bold",
    fontSize: isSmallPhone ? 20 : isPhone ? 24 : isTablet ? 28 : 32,
    marginBottom: isSmallPhone ? 15 : isPhone ? 18 : isTablet ? 22 : 26,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 10,
    color: '#333',
  },
  courseTitle: {
    fontFamily: "outfit-bold",
    fontSize: isSmallPhone ? 20 : isPhone ? 24 : isTablet ? 28 : 32,
    marginBottom: isSmallPhone ? 12 : isPhone ? 15 : isTablet ? 18 : 22,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 10,
    color: '#333',
  },
  courseDescription: {
    marginBottom: isSmallPhone ? 15 : isPhone ? 18 : isTablet ? 22 : 26,
    fontStyle: 'italic',
    fontSize: isSmallPhone ? 14 : isPhone ? 16 : isTablet ? 18 : 20,
    fontFamily: 'Roboto-Italic',
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 10,
    color: '#666',
  },
  questionItem: {
    padding: isSmallPhone ? 12 : isPhone ? 14 : isTablet ? 16 : 18,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginVertical: isSmallPhone ? 6 : isPhone ? 8 : isTablet ? 10 : 12,
    borderRadius: 10,
    marginHorizontal: 5,
    width: '100%',
    maxWidth: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  questionText: {
    fontSize: isSmallPhone ? 14 : isPhone ? 16 : isTablet ? 18 : 20,
    fontFamily: 'Roboto-Regular',
    lineHeight: isSmallPhone ? 18 : isPhone ? 20 : isTablet ? 22 : 24,
    width: '100%',
    color: '#333',
  },
  row: {
    justifyContent: "space-around",
    marginBottom: isSmallPhone ? 12 : isPhone ? 15 : isTablet ? 18 : 22,
    width: '100%',
    paddingHorizontal: 10,
  },
  courseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: isSmallPhone ? 12 : isPhone ? 15 : isTablet ? 18 : 20,
    margin: isSmallPhone ? 8 : isPhone ? 10 : isTablet ? 12 : 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    alignSelf: 'center',
  },
  courseImage: {
    borderRadius: 10,
    marginBottom: isSmallPhone ? 10 : isPhone ? 12 : isTablet ? 14 : 16,
    backgroundColor: '#f8f9fa',
    alignSelf: 'center',
  },
  priceContainer: {
    backgroundColor: 'orange',
    borderRadius: 10,
    padding: isSmallPhone ? 8 : isPhone ? 10 : isTablet ? 12 : 14,
    marginBottom: isSmallPhone ? 10 : isPhone ? 12 : isTablet ? 14 : 16,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  priceText: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: isSmallPhone ? 14 : isPhone ? 16 : isTablet ? 18 : 20,
    fontFamily: 'Roboto-Bold',
  },
  courseTitleText: {
    fontWeight: 'bold',
    fontSize: isSmallPhone ? 16 : isPhone ? 18 : isTablet ? 20 : 22,
    marginBottom: isSmallPhone ? 8 : isPhone ? 10 : isTablet ? 12 : 14,
    textAlign: 'center',
    fontFamily: 'Roboto-Bold',
    width: '100%',
    color: '#333',
  },
  courseDescText: {
    fontSize: isSmallPhone ? 13 : isPhone ? 15 : isTablet ? 17 : 19,
    fontStyle: 'italic',
    marginBottom: isSmallPhone ? 10 : isPhone ? 12 : isTablet ? 14 : 16,
    textAlign: 'center',
    fontFamily: 'Roboto-Italic',
    width: '100%',
    color: '#666',
    lineHeight: isSmallPhone ? 16 : isPhone ? 18 : isTablet ? 20 : 22,
  },
  exploreButton: {
    backgroundColor: '#0075ff',
    padding: isSmallPhone ? 10 : isPhone ? 12 : isTablet ? 14 : 16,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  exploreButtonText: {
    color: 'white',
    fontSize: isSmallPhone ? 13 : isPhone ? 15 : isTablet ? 17 : 19,
    fontFamily: 'Roboto-Medium',
    fontWeight: 'bold',
  },
  backButton: {
    padding: isSmallPhone ? 14 : isPhone ? 16 : isTablet ? 18 : 20,
    borderRadius: 10,
    marginTop: isSmallPhone ? 18 : isPhone ? 22 : isTablet ? 26 : 30,
    alignSelf: 'center',
    minWidth: isSmallPhone ? 180 : isPhone ? 200 : isTablet ? 220 : 240,
    width: 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  browseButton: {
    backgroundColor: '#0075ff', 
    padding: isSmallPhone ? 16 : isPhone ? 18 : isTablet ? 20 : 22, 
    borderRadius: 12,
    zIndex: 1,
    minWidth: isSmallPhone ? 200 : isPhone ? 220 : isTablet ? 240 : 260,
    marginHorizontal: 10,
    width: 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: isSmallPhone ? 15 : isPhone ? 17 : isTablet ? 19 : 21,
    fontFamily: 'Roboto-Medium',
    fontWeight: 'bold',
  },
  browseButtonText: {
    color: 'white',
    fontSize: isSmallPhone ? 15 : isPhone ? 17 : isTablet ? 19 : 21,
    fontFamily: 'Roboto-Medium',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  videoContainer: {
    borderRadius: 12,
    marginBottom: isSmallPhone ? 18 : isPhone ? 22 : isTablet ? 26 : 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    alignSelf: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#2c3e50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlaceholderContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlaceholderText: {
    color: 'white',
    marginTop: 10,
    fontSize: isSmallPhone ? 13 : isPhone ? 15 : isTablet ? 17 : 19,
    textAlign: 'center',
    paddingHorizontal: 10,
    fontWeight: 'bold',
  },
});