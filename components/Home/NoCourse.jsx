import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  Platform,
  StyleSheet, 
  TouchableOpacity, 
  Animated, 
  Dimensions,
  BackHandler
} from 'react-native';
import { useRouter } from 'expo-router';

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

export default function NoCourse({ onCourseAdded, onExploreOptions }) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const slideAnim = useState(new Animated.Value(0))[0];
    const { height, width } = Dimensions.get('window');
    const isSmallScreen = height < 700;
    const router = useRouter();
    
    const images = [
        require("../../assets/images/slide.jpg"),
        require("../../assets/images/slide1.jpg"),
        require("../../assets/images/slide7.jpg"),
        require("../../assets/images/slide4.jpg"),
        require("../../assets/images/slide5.jpg"),
        require("../../assets/images/slide6.jpg")
    ];

    // ✅ ADDED: Back button handler for NoCourse screen
    const handleBackPress = () => {
        console.log("🔙 Back button pressed in NoCourse - navigating to signIn");
        router.push('/auth/signIn');
        return true; // Prevent default back behavior
    };

    useEffect(() => {
        // ✅ ADDED: BackHandler event listener
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            handleBackPress
        );

        const interval = setInterval(() => {
            // Slide out to the left - SLOWER
            if (slideAnim) {
                Animated.timing(slideAnim, {
                    toValue: -width,
                    duration: 800, // Increased from 500 to 800
                    useNativeDriver: true,
                }).start(() => {
                    if (images && images.length > 0) {
                        setCurrentImageIndex((prevIndex) => {
                            if (prevIndex === images.length - 1) {
                                return 0;
                            } else {
                                return prevIndex + 1;
                            }
                        });
                        
                        // Reset position to the right and slide in - SLOWER
                        if (slideAnim) {
                            slideAnim.setValue(width);
                            Animated.timing(slideAnim, {
                                toValue: 0,
                                duration: 300, // Increased from 500 to 800
                                useNativeDriver: true,
                            }).start();
                        }
                    }
                });
            }
        }, 9000); // Increased interval from 3000 to 4000ms

        return () => {
            if (interval) {
                clearInterval(interval);
            }
            // ✅ ADDED: Clean up BackHandler
            backHandler.remove();
        };
    }, []);

    const handleCreateCourse = () => {
        if (router) {
            router.push("/AddCourse");
        }
    };

    const handleExploreOptions = () => {
        if (router) {
            router.push("/Options");
        }
    };

    if (!images || images.length === 0) {
        return (
            <View style={[styles.container, { height }]}>
                <Text>No images available</Text>
            </View>
        );
    } else {
        return(
            <View style={[styles.container, { height }]}>
              <View style={styles.content}>
                <Animated.Image 
                      source={images[currentImageIndex]}
                      style={[
                          styles.image,
                          isSmallScreen && styles.imageSmall,
                          {
                              transform: [{
                                  translateX: slideAnim
                              }]
                          }
                      ]}
                  />

                <Text style={[styles.title, isSmallScreen && styles.titleSmall]}>
                  You don't have any course
                </Text>
                <Text style={[styles.subtitle, isSmallScreen && styles.subtitleSmall]}>
                  Get started by creating your first course
                </Text>

                <View style={styles.buttonContainer}>
                  <Button 
                    text={" + Create New Course"}
                    onPress={handleCreateCourse}
                    type="fill"
                    style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
                  />
                  
                  <Button 
                    text={"Explore Manual Book"}
                    onPress={handleExploreOptions}
                    type="outline"
                    style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
                  />
                </View>
                
                <View style={styles.indicatorContainer}>
                  {images.map((_, index) => {
                      if (index === currentImageIndex) {
                          return (
                              <View 
                                  key={index} 
                                  style={[
                                      styles.indicator,
                                      styles.activeIndicator
                                  ]} 
                              />
                          );
                      } else {
                          return (
                              <View 
                                  key={index} 
                                  style={styles.indicator} 
                              />
                          );
                      }
                  })}
                </View>
              </View>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 1,
    },
    content: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
       
    },
    image: {
        width: '100%', // Back to 100% to fit container
        height: 250, // Increased height to show more of the image
        marginBottom: 16,
        alignSelf: "center",
        resizeMode: "contain", // Changed back to "contain" to show full image without cropping
        borderRadius: 12,
    },
    imageSmall: {
        height: 220, // Increased for small screens
        marginBottom: 12,
    },
    title: {
        fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
        fontSize: 24,
        textAlign: "center",
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
        paddingHorizontal: 16,
    },
    titleSmall: {
        fontSize: 20,
        marginBottom: 6,
    },
    subtitle: {
        fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-regular",
        fontSize: 15,
        textAlign: "center",
        color: '#666',
        marginBottom: 24,
        paddingHorizontal: 20,
        lineHeight: 20,
    },
    subtitleSmall: {
        fontSize: 14,
        marginBottom: 20,
        lineHeight: 18,
    },
    buttonContainer: {
        width: '100%',
        marginBottom: 16,
    },
    actionButton: {
        marginVertical: 8,
    },
    actionButtonSmall: {
        marginVertical: 6,
    },
    button: {
        padding: 14,
        width: "100%",
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fillButton: {
        backgroundColor: "#0075ff",
    },
    outlineButton: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#0075ff",
    },
    buttonText: {
        textAlign: "center",
        fontSize: 15,
        fontWeight: '600',
    },
    fillText: {
        color: "#FFFFFF",
    },
    outlineText: {
        color: "#0075ff",
    },
    indicatorContainer: {
        flexDirection: 'row',
        marginTop: 8,
    },
    indicator: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#ccc',
        marginHorizontal: 4,
    },
    activeIndicator: {
        backgroundColor: '#071424ff',
        width: 12,
    }
});