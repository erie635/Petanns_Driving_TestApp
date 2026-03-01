import { useRouter } from "expo-router";
import {
  Text,
  Image,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await AsyncStorage.getItem("session");
        if (session === "true") {
          // User is already logged in, navigate to home
          router.replace("/home");
        }
      } catch (error) {
        console.error("Error loading session:", error);
      }
    };

    loadSession();
  }, []);
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: "#fff",
      }}
    >
      {/* Red blood color dots in V shapes from big to small */}
      <View style={styles.dotsBackground}>
        {/* Logo positioned in the center of the V shape */}
        <View style={styles.logoImageContainer}>
          <Image 
            // Try one of these paths - use the one that matches your file location:
            // source={require('@/app/logopds.jpg')} // If the image is in the app folder but different location
            source={require('../assets/logopds.jpg')} // If the image is in assets folder
            // source={require('../logopds.jpg')} // If the image is in the root folder
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>

        {/* Original V shape - Bigger */}
        <View style={[styles.dot, styles.dot1]} />
        <View style={[styles.dot, styles.dot2]} />
        <View style={[styles.dot, styles.dot3]} />
        <View style={[styles.dot, styles.dot4]} />
        <View style={[styles.dot, styles.dot5]} />
        
        <View style={[styles.dot, styles.dot6]} />
        <View style={[styles.dot, styles.dot7]} />
        <View style={[styles.dot, styles.dot8]} />
        <View style={[styles.dot, styles.dot9]} />
        <View style={[styles.dot, styles.dot10]} />

        {/* Medium V shape */}
        <View style={[styles.dot, styles.dot11]} />
        <View style={[styles.dot, styles.dot12]} />
        <View style={[styles.dot, styles.dot13]} />
        <View style={[styles.dot, styles.dot14]} />
        <View style={[styles.dot, styles.dot15]} />
        
        <View style={[styles.dot, styles.dot16]} />
        <View style={[styles.dot, styles.dot17]} />
        <View style={[styles.dot, styles.dot18]} />
        <View style={[styles.dot, styles.dot19]} />
        <View style={[styles.dot, styles.dot20]} />

        {/* Small V shape */}
        <View style={[styles.dot, styles.dot21]} />
        <View style={[styles.dot, styles.dot22]} />
        <View style={[styles.dot, styles.dot23]} />
        <View style={[styles.dot, styles.dot24]} />
        <View style={[styles.dot, styles.dot25]} />
        
        <View style={[styles.dot, styles.dot26]} />
        <View style={[styles.dot, styles.dot27]} />
        <View style={[styles.dot, styles.dot28]} />
        <View style={[styles.dot, styles.dot29]} />
        <View style={[styles.dot, styles.dot30]} />

        {/* Very Small V shape */}
        <View style={[styles.dot, styles.dot31]} />
        <View style={[styles.dot, styles.dot32]} />
        <View style={[styles.dot, styles.dot33]} />
        <View style={[styles.dot, styles.dot34]} />
        <View style={[styles.dot, styles.dot35]} />
        
        <View style={[styles.dot, styles.dot36]} />
        <View style={[styles.dot, styles.dot37]} />
        <View style={[styles.dot, styles.dot38]} />
        <View style={[styles.dot, styles.dot39]} />
        <View style={[styles.dot, styles.dot40]} />

        {/* Extra Small V shape 1 */}
        <View style={[styles.dot, styles.dot41]} />
        <View style={[styles.dot, styles.dot42]} />
        <View style={[styles.dot, styles.dot43]} />
        <View style={[styles.dot, styles.dot44]} />
        <View style={[styles.dot, styles.dot45]} />
        
        <View style={[styles.dot, styles.dot46]} />
        <View style={[styles.dot, styles.dot47]} />
        <View style={[styles.dot, styles.dot48]} />
        <View style={[styles.dot, styles.dot49]} />
        <View style={[styles.dot, styles.dot50]} />

        {/* Extra Small V shape 2 */}
        <View style={[styles.dot, styles.dot51]} />
        <View style={[styles.dot, styles.dot52]} />
        <View style={[styles.dot, styles.dot53]} />
        <View style={[styles.dot, styles.dot54]} />
        <View style={[styles.dot, styles.dot55]} />
        
        <View style={[styles.dot, styles.dot56]} />
        <View style={[styles.dot, styles.dot57]} />
        <View style={[styles.dot, styles.dot58]} />
        <View style={[styles.dot, styles.dot59]} />
        <View style={[styles.dot, styles.dot60]} />

        {/* Extra Small V shape 3 */}
        <View style={[styles.dot, styles.dot61]} />
        <View style={[styles.dot, styles.dot62]} />
        <View style={[styles.dot, styles.dot63]} />
        <View style={[styles.dot, styles.dot64]} />
        <View style={[styles.dot, styles.dot65]} />
        
        <View style={[styles.dot, styles.dot66]} />
        <View style={[styles.dot, styles.dot67]} />
        <View style={[styles.dot, styles.dot68]} />
        <View style={[styles.dot, styles.dot69]} />
        <View style={[styles.dot, styles.dot70]} />
      </View>

      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>Petanns</Text>
      </View>

      <View
        style={{
          padding: 25,
          backgroundColor: "#0075ff",
          minHeight: "100%",
          borderTopLeftRadius: 35,
          borderTopRightRadius: 35,
          marginTop: 20,
        }}
      >
        <Text
          style={{
            fontSize: 30,
            fontWeight: "bold",
            textAlign: "center",
            color: "#FFFFFF",
            fontFamily: "System",
          }}
        >
          Driving Test App
        </Text>

        <Text
          style={{
            fontSize: 15,
            color: "#FFFFFF",
            marginTop: 20,
            textAlign: "center",
            fontFamily: "System",
            marginBottom: 30,
          }}
        >
          All those Senior Drivers you see outside there started from here
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => router.push("./auth/signUp")}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, { marginTop: 15 }]}
          >
            <Text
              style={styles.secondaryButtonText}
              onPress={() => router.push("./auth/signIn")}
            >
              Already have an Account?
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  logoContainer: {
    width: "96%",
    height: 300,
    marginTop: 70,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    fontSize: 72,
    fontWeight: "900",
    color: "#FFA500",
    fontFamily: "System",
    textShadowColor: "rgba(10, 3, 3, 0.9)",
    textShadowOffset: { width: 0, height: 8 },
    textShadowRadius: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  buttonContainer: {
    alignItems: "center",
    width: "100%",
  },

  button: {
    padding: 15,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },

  primaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#3d7abeff",
  },

  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  primaryButtonText: {
    textAlign: "center",
    fontSize: 16,
    color: "#3d7abeff",
    fontWeight: "bold",
    fontFamily: "System",
  },

  secondaryButtonText: {
    textAlign: "center",
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "bold",
    fontFamily: "System",
  },

  // ADDED: Styles for logo image
  logoImageContainer: {
    position: 'absolute',
    top: '35%',
    left: '50%',
    transform: [{ translateX: -60 }, { translateY: -60 }],
    width: 120,
    height: 120,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },

  // ADDED: Styles for multiple V shapes from big to small with black shadow
  dotsBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    zIndex: 0,
  },
  
  dot: {
    position: 'absolute',
    backgroundColor: '#000',
    borderRadius: 50,
    opacity: 0.9,
    // Black shadow properties
    shadowColor: '#000000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 1,
    elevation: 2, // For Android
  },
  
  // Original Big V shape - Left side (Larger dots)
  dot1: { width: 10, height: 10, top: '15%', left: '25%' },
  dot2: { width: 9, height: 9, top: '25%', left: '20%' },
  dot3: { width: 11, height: 11, top: '35%', left: '15%' },
  dot4: { width: 8, height: 8, top: '45%', left: '10%' },
  dot5: { width: 10, height: 10, top: '55%', left: '5%' },
  
  // Original Big V shape - Right side (Larger dots)
  dot6: { width: 10, height: 10, top: '15%', right: '25%' },
  dot7: { width: 9, height: 9, top: '25%', right: '20%' },
  dot8: { width: 11, height: 11, top: '35%', right: '15%' },
  dot9: { width: 8, height: 8, top: '45%', right: '10%' },
  dot10: { width: 10, height: 10, top: '55%', right: '5%' },

  // Medium V shape - Left side (Medium dots)
  dot11: { width: 8, height: 8, top: '18%', left: '30%' },
  dot12: { width: 7, height: 7, top: '28%', left: '26%' },
  dot13: { width: 9, height: 9, top: '38%', left: '22%' },
  dot14: { width: 6, height: 6, top: '48%', left: '18%' },
  dot15: { width: 8, height: 8, top: '58%', left: '14%' },
  
  // Medium V shape - Right side (Medium dots)
  dot16: { width: 8, height: 8, top: '18%', right: '30%' },
  dot17: { width: 7, height: 7, top: '28%', right: '26%' },
  dot18: { width: 9, height: 9, top: '38%', right: '22%' },
  dot19: { width: 6, height: 6, top: '48%', right: '18%' },
  dot20: { width: 8, height: 8, top: '58%', right: '14%' },

  // Small V shape - Left side (Small dots)
  dot21: { width: 6, height: 6, top: '21%', left: '35%' },
  dot22: { width: 5, height: 5, top: '31%', left: '32%' },
  dot23: { width: 7, height: 7, top: '41%', left: '29%' },
  dot24: { width: 4, height: 4, top: '51%', left: '26%' },
  dot25: { width: 6, height: 6, top: '61%', left: '23%' },
  
  // Small V shape - Right side (Small dots)
  dot26: { width: 6, height: 6, top: '21%', right: '35%' },
  dot27: { width: 5, height: 5, top: '31%', right: '32%' },
  dot28: { width: 7, height: 7, top: '41%', right: '29%' },
  dot29: { width: 4, height: 4, top: '51%', right: '26%' },
  dot30: { width: 6, height: 6, top: '61%', right: '23%' },

  // Very Small V shape - Left side (Very small dots)
  dot31: { width: 5, height: 5, top: '24%', left: '40%' },
  dot32: { width: 4, height: 4, top: '34%', left: '38%' },
  dot33: { width: 6, height: 6, top: '44%', left: '36%' },
  dot34: { width: 3, height: 3, top: '54%', left: '34%' },
  dot35: { width: 5, height: 5, top: '64%', left: '32%' },
  
  // Very Small V shape - Right side (Very small dots)
  dot36: { width: 5, height: 5, top: '24%', right: '40%' },
  dot37: { width: 4, height: 4, top: '34%', right: '38%' },
  dot38: { width: 6, height: 6, top: '44%', right: '36%' },
  dot39: { width: 3, height: 3, top: '54%', right: '34%' },
  dot40: { width: 5, height: 5, top: '64%', right: '32%' },

  // Extra Small V shape 1 - Left side (Extra small dots)
  dot41: { width: 4, height: 4, top: '27%', left: '45%' },
  dot42: { width: 3, height: 3, top: '37%', left: '43%' },
  dot43: { width: 5, height: 5, top: '47%', left: '41%' },
  dot44: { width: 2, height: 2, top: '57%', left: '39%' },
  dot45: { width: 4, height: 4, top: '67%', left: '37%' },
  
  // Extra Small V shape 1 - Right side (Extra small dots)
  dot46: { width: 4, height: 4, top: '27%', right: '45%' },
  dot47: { width: 3, height: 3, top: '37%', right: '43%' },
  dot48: { width: 5, height: 5, top: '47%', right: '41%' },
  dot49: { width: 2, height: 2, top: '57%', right: '39%' },
  dot50: { width: 4, height: 4, top: '67%', right: '37%' },

  // Extra Small V shape 2 - Left side (Tiny dots)
  dot51: { width: 3, height: 3, top: '30%', left: '50%' },
  dot52: { width: 2, height: 2, top: '40%', left: '48%' },
  dot53: { width: 4, height: 4, top: '50%', left: '46%' },
  dot54: { width: 1, height: 1, top: '60%', left: '44%' },
  dot55: { width: 3, height: 3, top: '70%', left: '42%' },
  
  // Extra Small V shape 2 - Right side (Tiny dots)
  dot56: { width: 3, height: 3, top: '30%', right: '50%' },
  dot57: { width: 2, height: 2, top: '40%', right: '48%' },
  dot58: { width: 4, height: 4, top: '50%', right: '46%' },
  dot59: { width: 1, height: 1, top: '60%', right: '44%' },
  dot60: { width: 3, height: 3, top: '70%', right: '42%' },

  // Extra Small V shape 3 - Left side (Micro dots)
  dot61: { width: 2, height: 2, top: '33%', left: '55%' },
  dot62: { width: 1, height: 1, top: '43%', left: '53%' },
  dot63: { width: 3, height: 3, top: '53%', left: '51%' },
  dot64: { width: 1, height: 1, top: '63%', left: '49%' },
  dot65: { width: 2, height: 2, top: '73%', left: '47%' },
  
  // Extra Small V shape 3 - Right side (Micro dots)
  dot66: { width: 2, height: 2, top: '33%', right: '55%' },
  dot67: { width: 1, height: 1, top: '43%', right: '53%' },
  dot68: { width: 3, height: 3, top: '53%', right: '51%' },
  dot69: { width: 1, height: 1, top: '63%', right: '49%' },
  dot70: { width: 2, height: 2, top: '73%', right: '47%' },
});