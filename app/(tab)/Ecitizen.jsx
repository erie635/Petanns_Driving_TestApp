import React, { useEffect } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  Linking,
  StyleSheet,
  Dimensions,
  BackHandler
} from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const Ecitizen = () => {
  const router = useRouter();

  const handleNTSAPortal = () => {
    const url = "https://accounts.ecitizen.go.ke/en/login?redirect=%2Fen%2Flogin%2Fverify%2Fchannel%3Fredirect%3D%252Fen";
    Linking.openURL(url).catch((err) => 
      console.error('Failed to open URL:', err)
    );
  };

  // ✅ SIMPLIFIED NAVIGATION FUNCTION - WORKS THE SAME ON ALL DEVICES
  const handleNavigateBack = () => {
    console.log('🔄 Navigating back from Ecitizen...');
    // Use router.replace for consistent navigation behavior
    router.push({pathname:"/home", params:{showQuestions: "false"}});
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    handleNavigateBack();
    return true; // Prevent default back behavior
  };

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, []);

  return (
    <View style={styles.container}>
      {/* SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={handleBackPress}
      >
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      <Image
        style={styles.image}
        source={require('../../assets/images/it.png')} // Make sure to add your image to assets
        resizeMode="contain"
      />
      
      <TouchableOpacity 
        style={styles.button}
        onPress={handleNTSAPortal}
      >
        <Text style={styles.buttonText}>Book now from NTSA Here</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: '#6c757d',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  image: {
    width: width - 40, // match_parent equivalent minus padding
    height: undefined,
    aspectRatio: 1, // This maintains the image proportions
    marginTop: 16,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 4, // Android default button corner radius
    marginTop: 20,
    minWidth: 160, // wrap_content equivalent with reasonable minimum
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
  },
});

export default Ecitizen;