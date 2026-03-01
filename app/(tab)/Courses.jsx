import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Dimensions, Platform, ScrollView, BackHandler } from "react-native";
import React, { useState, useEffect } from "react";
import { auth, db } from "../config/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

// Get screen dimensions for responsive design
const { height, width } = Dimensions.get('window');
const isSmallScreen = height < 700;
const isPhone = width >= 375 && width < 768;
const isTablet = width >= 768 && width < 1024;
const isDesktop = width >= 1024;

// Convert to vw/vh units
const vw = (percentage) => Platform.OS === 'web' ? `${percentage}vw` : (width * percentage / 100);
const vh = (percentage) => Platform.OS === 'web' ? `${percentage}vh` : (height * percentage / 100);

// Button component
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

// Unified image dimensions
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
    cardWidth: cardWidth
  };
};

export default function Courses() {
  const router = useRouter();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [userName, setUserName] = useState("Student");
  const [loading, setLoading] = useState(true);

  const imageDimensions = getImageDimensions();

  // Navigation: go to home with params
  const handleNavigateToFlashCard = () => {
    router.push({ pathname: "/home", params: { showQuestions: "false" } });
  };

  // Back handler: if course selected, go back to list; else go to home
  const handleBackPress = () => {
    if (selectedCourse) {
      setSelectedCourse(null);
      return true;
    } else {
      handleNavigateToFlashCard();
      return true;
    }
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => backHandler.remove();
  }, [selectedCourse]);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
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

  // Course data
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

  // Show course details if a course is selected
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
            text="Back to Courses"
            onPress={() => setSelectedCourse(null)}
            type="fill"
            style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
          />
        </ScrollView>
      </LinearGradient>
    );
  }

  // Default: show course list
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
          text="Exit Back to Home"
          onPress={handleNavigateToFlashCard}
          type="outline"
          style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
        />
      </View>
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
    // Web-specific: center and limit max width
    ...Platform.select({
      web: {
        maxWidth: 1400,
        marginLeft: 'auto',
        marginRight: 'auto',
        width: '100%',
      },
    }),
  },
  loadingContainer: {
    flex: 1,
    padding: vw(5), 
    alignItems: 'center', 
    justifyContent: 'center', 
    width: '100%',
  },
  loadingText: {
    fontSize: vw(4.5),
    textAlign: 'center',
    width: '100%',
    color: '#611414ff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        // Use system default on native
        fontWeight: 'normal',
      },
    }),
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
    // Web: limit width and center
    ...Platform.select({
      web: {
        maxWidth: 800,
        alignSelf: 'center',
      },
    }),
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
  welcomeText: {
    fontSize: vw(4.5),
    textAlign: "center",
    marginTop: vh(5),
    color: '#c70d0dff',
    marginBottom: vh(1),
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        fontWeight: 'normal',
      },
    }),
  },
  welcomeTextSmall: {
    fontSize: vw(4),
    marginBottom: vh(2.5),
  },
  availableCoursesTitle: {
    fontSize: vw(5.5),
    textAlign: "center",
    marginBottom: vh(2),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
        fontWeight: 'bold',
      },
      default: {
        fontWeight: 'bold',
      },
    }),
  },
  availableCoursesTitleSmall: {
    fontSize: vw(5),
    marginBottom: vh(1.5),
  },
  courseTitle: {
    fontSize: vw(4.5),
    textAlign: "center",
    marginBottom: vh(1.5),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
        fontWeight: 'bold',
      },
      default: {
        fontWeight: 'bold',
      },
    }),
  },
  courseTitleSmall: {
    fontSize: vw(5),
    marginBottom: vh(1.2),
  },
  courseDescription: {
    fontSize: vw(4),
    textAlign: "center",
    marginBottom: vh(2),
    color: '#ff4000',
    paddingHorizontal: vw(4),
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        fontWeight: 'normal',
      },
    }),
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
    // Web: softer shadow and background
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(255,255,255,0.9)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      },
    }),
  },
  questionItemSmall: {
    padding: vw(3),
    marginVertical: vh(0.8),
  },
  questionText: {
    fontSize: vw(4),
    lineHeight: vw(5),
    width: '100%',
    color: '#333',
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        fontWeight: 'normal',
      },
    }),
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
    // Web: use gap for even spacing
    ...Platform.select({
      web: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: vw(2),
      },
    }),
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
    // Web: limit maximum width and add background
    ...Platform.select({
      web: {
        maxWidth: 380,
        backgroundColor: 'rgba(255,255,255,0.95)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        margin: vw(1.5),
      },
    }),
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
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        // Native uses fontWeight already
      },
    }),
  },
  priceTextSmall: {
    fontSize: vw(3.5),
  },
  courseTitleText: {
    fontWeight: 'bold',
    fontSize: vw(4.5),
    textAlign: "center",
    marginBottom: vh(1.2),
    width: '100%',
    color: '#333',
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        // Native uses fontWeight already
      },
    }),
  },
  courseTitleTextSmall: {
    fontSize: vw(4),
    marginBottom: vh(1),
  },
  courseDescText: {
    fontSize: vw(3.8),
    textAlign: "center",
    marginBottom: vh(1.5),
    width: '100%',
    color: '#666',
    lineHeight: vw(5),
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        fontWeight: 'normal',
      },
    }),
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
    width: "90%",
    borderRadius: vw(4.5),
    alignItems: 'center',
    marginBottom: vh(1),
    justifyContent: 'center',
    alignSelf: 'center',
    marginHorizontal: vw(5),
    // Web: limit button width
    ...Platform.select({
      web: {
        maxWidth: 400,
      },
    }),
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
    fontSize: vw(3.0),
    fontWeight: '700',
    // Web font
    ...Platform.select({
      web: {
        fontFamily: "'Outfit', sans-serif",
      },
      default: {
        // Native uses fontWeight already
      },
    }),
  },
  fillText: {
    color: "#fff",
  },
  outlineText: {
    color: "#fff",
  },
});