import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Dimensions, Animated, Linking, Platform, ScrollView, BackHandler } from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { auth, db } from "../config/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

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
const { height, width } = Dimensions.get('window');
const isSmallScreen = height < 700;
const isSmallPhone = width < 375;
const isPhone = width >= 375 && width < 768;
const isTablet = width >= 768 && width < 1024;
const isDesktop = width >= 1024;

// Convert to vw/vh units
const vw = (percentage) => Platform.OS === 'web' ? `${percentage}vw` : (width * percentage / 100);
const vh = (percentage) => Platform.OS === 'web' ? `${percentage}vh` : (height * percentage / 100);

// Button component matching NoCourse style
function Button({ text, type = "fill", onPress, style = {} }) {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[
        styles.button,
        type === "fill" ? styles.fillButton : styles.outlineButton,
        style
      ]}
    >
      <Text style={[
        styles.buttonText,
        type === "fill" ? styles.fillText : styles.outlineText
      ]}>
        {text}
      </Text>
    </TouchableOpacity>
  );
}

// UNIFIED IMAGE DIMENSIONS - Using vw/vh units
const getImageDimensions = () => {
  const cardWidth = isDesktop ? vw(28) : 
                   isTablet ? vw(42) : 
                   vw(90);
  
  const imageHeight = isDesktop ? vh(20) : 
                     isTablet ? vh(18) : 
                     isPhone ? vh(22) : 
                     vh(18);
  
  return {
    courseImage: { 
      width: typeof cardWidth === 'string' ? cardWidth : cardWidth - vw(4),
      height: imageHeight 
    },
    videoContainer: { 
      width: isDesktop ? vw(60) : 
             isTablet ? vw(80) : 
             vw(90), 
      height: isDesktop ? vh(32) : 
              isTablet ? vh(28) : 
              isPhone ? vh(24) : 
              vh(20) 
    },
    cardWidth: cardWidth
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
    router.push({pathname:"/home", params:{showQuestions: "false"}});
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    if (selectedCourse) {
      setSelectedCourse(null);
    } else if (showCourseList) {
      setShowCourseList(false);
    } else {
      handleNavigateToFlashCard();
    }
    return true;
  };

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, [selectedCourse, showCourseList]);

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
      return "Exit Back to Home";
    }
  };

  // ✅ FIXED: Platform-specific video renderer with working YouTube configuration
  const renderVideoPlayer = () => {
    const videoUrl = 'https://youtu.be/Ci11xo0SzZU?si=Xg8A9K17zc_cVxKs';
    const videoId = 'Ci11xo0SzZU';
    
    // ✅ FIXED: Proper YouTube embed URL without autoplay restrictions
    const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
    
    if (Platform.OS === 'web') {
      return (
        <iframe
          width="100%"
          height="100%"
          src={embedUrl}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube video player"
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
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
        />
      );
    } else {
      return (
        <TouchableOpacity 
          style={styles.videoPlaceholder}
          onPress={() => Linking.openURL(videoUrl)}
        >
          <View style={styles.videoPlaceholderContent}>
            <Ionicons name="open-outline" size={isSmallScreen ? vw(8) : vw(12)} color="white" />
            <Text style={styles.videoPlaceholderText}>Tap to open video in browser</Text>
          </View>
        </TouchableOpacity>
      );
    }
  };

  // ✅ FIXED: Simple video player that works immediately when clicked
  const renderSimpleVideoPlayer = () => {
    const videoUrl = 'https://youtu.be/Ci11xo0SzZU?si=Xg8A9K17zc_cVxKs';
    const videoId = 'Ci11xo0SzZU';
    
    // ✅ FIXED: Direct YouTube watch URL for immediate playback
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    
    if (Platform.OS === 'web') {
      // For web, use iframe but with better configuration
      const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
      return (
        <iframe
          width="100%"
          height="100%"
          src={embedUrl}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube video player"
          style={styles.videoPlayer}
        />
      );
    } else {
      // For mobile, open directly in YouTube app or browser
      return (
        <TouchableOpacity 
          style={styles.videoPlaceholder}
          onPress={() => Linking.openURL(watchUrl)}
        >
          <View style={styles.videoPlaceholderContent}>
            <Ionicons name="play-circle" size={isSmallScreen ? vw(12) : vw(16)} color="white" />
            <Text style={styles.videoPlaceholderText}>Tap to play video</Text>
            <Text style={styles.videoSubText}>Will open in YouTube app</Text>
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
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading user data...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (selectedCourse) {
    return (
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <ScrollView style={styles.detailContainer} contentContainerStyle={styles.detailContent}>
          <Text style={[styles.welcomeText, isSmallScreen && styles.welcomeTextSmall]}>
            Welcome, {userName}!
          </Text>
          <Text style={[styles.courseTitle, isSmallScreen && styles.courseTitleSmall]}>
            {selectedCourse.title}
          </Text>
          
          <Text style={[styles.courseDescription, isSmallScreen && styles.courseDescriptionSmall]}>
            {selectedCourse.description}
          </Text>
          
          <FlatList
            scrollEnabled={false}
            data={selectedCourse.questions || selectedCourse.Standard}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={[styles.questionItem, isSmallScreen && styles.questionItemSmall]}>
                <Text style={[styles.questionText, isSmallScreen && styles.questionTextSmall]}>{item}</Text>
              </View>
            )}
          />
          
          <Button 
            text={getBackButtonText()}
            onPress={handleBackPress}
            type="fill"
            style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
          />
        </ScrollView>
      </LinearGradient>
    );
  }

  if (showCourseList) {
    return (
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.courseListContainer}>
          <Text style={[styles.welcomeText, isSmallScreen && styles.welcomeTextSmall]}>
            Welcome, {userName}!
          </Text>
          <Text style={[styles.availableCoursesTitle, isSmallScreen && styles.availableCoursesTitleSmall]}>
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
                { width: imageDimensions.cardWidth },
                isSmallScreen && styles.courseCardSmall
              ]}>
                <Image 
                  source={item.image} 
                  style={[
                    styles.courseImage, 
                    { 
                      width: imageDimensions.courseImage.width,
                      height: imageDimensions.courseImage.height 
                    },
                    isSmallScreen && styles.courseImageSmall
                  ]} 
                  resizeMode="contain"
                />
                <View style={[styles.priceContainer, isSmallScreen && styles.priceContainerSmall]}>
                  <Text style={[styles.priceText, isSmallScreen && styles.priceTextSmall]}>{item.price}</Text>
                </View>
                <Text style={[styles.courseTitleText, isSmallScreen && styles.courseTitleTextSmall]}>{item.title}</Text>
                <Text style={[styles.courseDescText, isSmallScreen && styles.courseDescTextSmall]} numberOfLines={2}>
                  {item.description}
                </Text>
                <Button 
                  text="Explore Questions"
                  onPress={() => setSelectedCourse(item)}
                  type="fill"
                  style={[styles.exploreButton, isSmallScreen && styles.exploreButtonSmall]}
                />
              </View>
            )}
          />
          
          <Button 
            text={getBackButtonText()}
            onPress={handleBackPress}
            type="outline"
            style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
          />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#c98b8b', '#3895d3', '#000000']}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {showBalloons && (
          <>
            <Balloon color="#FF6B6B" size={isSmallScreen ? vw(8) : vw(12)} duration={3000} delay={30} />
            <Balloon color="#4ECDC4" size={isSmallScreen ? vw(9) : vw(14)} duration={3500} delay={700} />
            <Balloon color="#FFE66D" size={isSmallScreen ? vw(8.5) : vw(13)} duration={3200} delay={700} />
            <Balloon color="#6B5B95" size={isSmallScreen ? vw(7) : vw(11)} duration={2800} delay={900} />
            <Balloon color="#88D8B0" size={isSmallScreen ? vw(10) : vw(15)} duration={4000} delay={1000} />
          </>
        )}
        
        {/* Video Player */}
        <View style={[
          styles.videoContainer, 
          { 
            width: imageDimensions.videoContainer.width,
            height: imageDimensions.videoContainer.height,
            marginTop: vh(19)
          },
          isSmallScreen && styles.videoContainerSmall
        ]}>
          {isVideoVisible ? (
            renderSimpleVideoPlayer() // ✅ CHANGED: Using the fixed video player
          ) : (
            <TouchableOpacity 
              style={styles.videoPlaceholder}
              onPress={handlePlayVideo}
            >
              <View style={styles.videoPlaceholderContent}>
                <Ionicons name="play-circle" size={isSmallScreen ? vw(12) : vw(16)} color="white" />
                <Text style={[styles.videoPlaceholderText, isSmallScreen && styles.videoPlaceholderTextSmall]}>
                  Tap to play video
                </Text>
                <Text style={[styles.videoSubText, isSmallScreen && styles.videoSubTextSmall]}>
                  Watch our course introduction
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={[styles.exploreTitle, isSmallScreen && styles.exploreTitleSmall]}>
          Our Courses
        </Text>
        
        <Text style={[styles.welcomeText, isSmallScreen && styles.welcomeTextSmall]}>
          Welcome, {userName}!
        </Text>
        
        <Button 
          text="Browse Courses"
          onPress={handleBrowseCourses}
          type="fill"
          style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
        />

        <Button 
          text={getBackButtonText()}
          onPress={handleBackPress}
          type="outline"
          style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall, { marginTop: vh(2), marginBottom: vh(4) }]}
        />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 1,
    width: Platform.OS === "web" ? '100vw' : '100%',
    marginLeft: Platform.OS === "web" ? 'calc(-50vw + 50%)' : 0,
    left: Platform.OS === "web" ? 0 : 'auto',
    right: Platform.OS === "web" ? 0 : 'auto',
    position: Platform.OS === "web" ? 'relative' : 'static',
    alignSelf: "stretch",
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: vw(4),
  },
  loadingContainer: {
    flex: 1,
    padding: vw(5), 
    alignItems: 'center', 
    justifyContent: 'center', 
    width: '100%',
  },
  detailContainer: {
    flex: 1,
    backgroundColor: 'transparent',
    width: '100%',
  },
  detailContent: {
    paddingHorizontal: vw(5),
    paddingBottom: vh(4),
    width: '100%',
    maxWidth: '100%',
  },
  courseListContainer: {
    flex: 1,
    backgroundColor: 'transparent',
    width: '100%',
  },
  courseListContent: {
    paddingHorizontal: vw(5),
    paddingBottom: vh(4),
    width: '100%',
    maxWidth: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  loadingText: {
    fontSize: vw(4.5),
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
    textAlign: 'center',
    width: '100%',
    color: '#611414ff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  exploreTitle: {
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
    fontSize: vw(6),
    textAlign: "center",
    fontWeight: 'bold',
    marginBottom: vh(1),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  exploreTitleSmall: {
    fontSize: vw(5),
    marginBottom: vh(0.8),
  },
  welcomeText: {
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
    fontSize: vw(4.5),
    textAlign: "center",
    marginTop: vh(5),
    color: '#c70d0dff',
    marginBottom: vh(3),
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  welcomeTextSmall: {
    fontSize: vw(4),
    marginBottom: vh(2.5),
  },
  availableCoursesTitle: {
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
    fontSize: vw(5.5),
    textAlign: "center",
    marginBottom: vh(2),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  availableCoursesTitleSmall: {
    fontSize: vw(5),
    marginBottom: vh(1.5),
  },
  courseTitle: {
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
    fontSize: vw(5.5),
    textAlign: "center",
    marginBottom: vh(1.5),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  courseTitleSmall: {
    fontSize: vw(5),
    marginBottom: vh(1.2),
  },
  courseDescription: {
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
    fontSize: vw(4),
    textAlign: "center",
    marginBottom: vh(2),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  courseDescriptionSmall: {
    fontSize: vw(3.5),
    marginBottom: vh(1.5),
  },
  questionItem: {
    padding: vw(3.5),
    marginVertical: vh(1),
    borderRadius: vw(2.5),
    marginHorizontal: vw(1.2),
    width: '100%',
    maxWidth: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  questionItemSmall: {
    padding: vw(3),
    marginVertical: vh(0.8),
  },
  questionText: {
    fontSize: vw(4),
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
    lineHeight: vw(5),
    width: '100%',
    color: '#333',
  },
  questionTextSmall: {
    fontSize: vw(3.5),
    lineHeight: vw(4.5),
  },
  row: {
    justifyContent: "space-around",
    marginBottom: vh(2),
    width: '100%',
    paddingHorizontal: vw(2.5),
    backgroundColor: 'transparent',
  },
  courseCard: {
    borderRadius: vw(3),
    padding: vw(4),
    margin: vw(3),
    alignItems: 'center',
    shadowColor: '#bdb5b5ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
  },
  courseCardSmall: {
    padding: vw(3),
    margin: vw(2),
  },
  courseImage: {
    borderRadius: vw(2.5),
    marginBottom: vh(1.5),
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignSelf: 'center',
  },
  courseImageSmall: {
    marginBottom: vh(1),
  },
  priceContainer: {
    backgroundColor: 'orange',
    borderRadius: vw(2.5),
    padding: vw(2.5),
    marginBottom: vh(1.5),
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  priceContainerSmall: {
    padding: vw(2),
    marginBottom: vh(1),
  },
  priceText: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: vw(4),
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
  },
  priceTextSmall: {
    fontSize: vw(3.5),
  },
  courseTitleText: {
    fontWeight: 'bold',
    fontSize: vw(4.5),
    textAlign: "center",
    marginBottom: vh(1.2),
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
    width: '100%',
    color: '#333',
  },
  courseTitleTextSmall: {
    fontSize: vw(4),
    marginBottom: vh(1),
  },
  courseDescText: {
    fontSize: vw(3.8),
    textAlign: "center",
    marginBottom: vh(1.5),
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
    width: '100%',
    color: '#666',
    lineHeight: vw(5),
  },
  courseDescTextSmall: {
    fontSize: vw(3.3),
    marginBottom: vh(1.2),
    lineHeight: vw(4.5),
  },
  exploreButton: {
    marginVertical: vh(1),
  },
  exploreButtonSmall: {
    marginVertical: vh(0.8),
  },
  actionButton: {
    marginVertical: vh(8),
  },
  actionButtonSmall: {
    marginVertical: vh(0.8),
  },
 button: {
  padding: vw(3.5),
  width: "90%", // ✅ CHANGED: Reduced from 100% to 90%
  borderRadius: vw(4.5),
  alignItems: 'center',
  marginBottom: 20,
  justifyContent: 'center',
  alignSelf: 'center', // ✅ ADDED: Ensures proper centering
  marginHorizontal: vw(5), // ✅ ADDED: Adds left and right margin (5% of viewport width)
},
  fillButton: {
    backgroundColor: "#0075ff",
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#0075ff",
  },
  buttonText: {
    textAlign: "center",
    fontSize: vw(3.8),
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-medium",
  },
  fillText: {
    color: "#fff",
  },
  outlineText: {
    color: "#fff",
  },
  videoContainer: {
    borderRadius: vw(3),
    marginBottom: vh(2.5),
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
  videoContainerSmall: {
    marginBottom: vh(2),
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
    marginTop: vh(1.2),
    fontSize: vw(4.5),
    textAlign: 'center',
    paddingHorizontal: vw(2.5),
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-medium",
  },
  videoPlaceholderTextSmall: {
    fontSize: vw(3.8),
    marginTop: vh(1),
  },
  videoSubText: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: vh(0.5),
    fontSize: vw(3.2),
    textAlign: 'center',
    paddingHorizontal: vw(2.5),
    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
  },
  videoSubTextSmall: {
    fontSize: vw(2.8),
    marginTop: vh(0.3),
  },
});