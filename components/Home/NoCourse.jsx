import React, { useState, useEffect, useRef } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';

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
  const slideAnim = useState(() => new Animated.Value(0))[0];
  const { height, width } = Dimensions.get('window');
  const isSmallScreen = height < 700;
  const router = useRouter();

  const intervalRef = useRef(null);
  const isMounted = useRef(true);

  const images = [
    require("../../assets/images/slide.jpg"),
    require("../../assets/images/slide1.jpg"),
    require("../../assets/images/slide7.jpg"),
    require("../../assets/images/slide4.jpg"),
    require("../../assets/images/slide5.jpg"),
    require("../../assets/images/slide6.jpg")
  ];

  const handleBackPress = () => {
    router.push('/auth/signIn');
    return true;
  };

  useEffect(() => {
    isMounted.current = true;

    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

    const startSlideshow = () => {
      intervalRef.current = setInterval(() => {
        if (!isMounted.current) return;

        Animated.timing(slideAnim, {
          toValue: -width,
          duration: 800,
          useNativeDriver: true,
        }).start(() => {
          if (!isMounted.current) return;

          setCurrentImageIndex((prevIndex) =>
            prevIndex === images.length - 1 ? 0 : prevIndex + 1
          );

          slideAnim.setValue(width);
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }).start();
        });
      }, 9000);
    };

    startSlideshow();

    return () => {
      isMounted.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      backHandler.remove();
    };
  }, [width, images.length]);

  const handleCreateCourse = () => {
    if (router) router.push("/AddCourse");
  };

  const handleExploreOptions = () => {
    if (router) router.push("/Options");
  };

  if (!images || images.length === 0) {
    return (
      <View style={{ flex: 1 }}>
        <LinearGradient
          colors={['#fff', '#3895d3', '#000000']}
          locations={[0.03, 0.57, 0.97]}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.container}>
          <Text>No images available</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* 🔵 ABSOLUTE GRADIENT WITH NEGATIVE INSETS TO COVER ANY GAPS */}
      <LinearGradient
        colors={['#fff', '#3895d3', '#000000']}
        locations={[0.03, 0.57, 0.97]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={{
          position: 'absolute',
          top: -20,
          left: -20,
          right: -20,
          bottom: -30,
        }}
      />

      {/* 🔵 CONTENT ON TOP */}
      <View style={styles.container}>
        <View style={styles.content}>
          <Animated.Image
            source={images[currentImageIndex]}
            style={[
              styles.image,
              isSmallScreen && styles.imageSmall,
              { transform: [{ translateX: slideAnim }] }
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
              text=" + Create New Course"
              onPress={handleCreateCourse}
              type="fill"
              style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
            />

            <Button
              text="Explore Manual Book"
              onPress={handleExploreOptions}
              type="outline"
              style={[styles.actionButton, isSmallScreen && styles.actionButtonSmall]}
            />
          </View>

          <View style={styles.indicatorContainer}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  index === currentImageIndex && styles.activeIndicator
                ]}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  image: {
    width: '100%',
    height: 260,
    resizeMode: "contain",
    borderRadius: 12,
    marginBottom: 15,
  },
  imageSmall: {
    height: 180,
  },
  title: {
    fontSize: 22,
    textAlign: "center",
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
    paddingHorizontal: 10,
  },
  titleSmall: {
    fontSize: 18,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: '#474541ff',
    marginBottom: 20,
    paddingHorizontal: 15,
    lineHeight: 20,
  },
  subtitleSmall: {
    fontSize: 13,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 20,
  },
  actionButton: {
    marginVertical: 8,
  },
  actionButtonSmall: {
    marginVertical: 6,
  },
  button: {
    paddingVertical: 14,
    width: "100%",
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillButton: {
    backgroundColor: "#000",
  },
  outlineButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#0075ff",
  },
  buttonText: {
    textAlign: "center",
    fontSize: 16,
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
    marginTop: 10,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: 'rgb(233, 30, 16)',
    width: 14,
  }
});