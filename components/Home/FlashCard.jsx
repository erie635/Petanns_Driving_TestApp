import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';

// Initialize Firebase
const auth = getAuth();
const db = getFirestore();

const { width, height } = Dimensions.get('window');
const isSmallPhone = width < 375;
const isTablet = width >= 768;
const isLargeScreen = width >= 1024;

export const FlashCard = [
    {
        name: "Courses We Offer", 
        image: require("../../assets/images/fresh.jpg")
    },
    {
        name: "Revision Paper",
        image: require("../../assets/images/free07.jpg")
    },
    {
        name: "Let's Do Questions",
        image: require("../../assets/images/free7.jpg")
    },
    {
        name: "Revision For The Questions",
        image: require("../../assets/images/roads.jpg")
    }
];

export default function Explore({ onBack }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const currentUser = auth.currentUser;
        setUser(currentUser);
    }, []);

    const checkPaymentStatus = async () => {
        try {
            setLoading(true);
            const currentUser = auth.currentUser;
            
            if (!currentUser) {
                Alert.alert('Login Required', 'Please log in to access questions.');
                return false;
            }

            const paymentsRef = collection(db, 'payments');
            const paymentQuery = query(
                paymentsRef, 
                where('email', '==', currentUser.email),
                where('status', 'in', ['success', 'completed', 'paid'])
            );
            
            const querySnapshot = await getDocs(paymentQuery);
            return !querySnapshot.empty;
            
        } catch (error) {
            console.error('Error checking payment status:', error);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleOptionPress = async (optionName) => {
        if (optionName === "Courses We Offer") {
            router.push('/Courses');
        } else if (optionName === "Revision Paper") {
            router.push('/PaperRevision');
        } else if (optionName === "Let's Do Questions") {
            // Check payment status before navigating to questions
            if (loading) return;
            
            const hasPaid = await checkPaymentStatus();
            
            if (hasPaid) {
                // User has paid, go directly to questions
                router.push('/Question');
            } else {
                // User hasn't paid, redirect to payment
                router.push('/Pay');
            }
        } else if (optionName === "Revision For The Questions") {
            router.push('/Revision');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Study Options</Text>
            
            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0075ff" />
                    <Text style={styles.loadingText}>Checking payment status...</Text>
                </View>
            )}
            
            <ScrollView 
                style={styles.optionsContainer} 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {FlashCard.map((option, index) => (
                    <TouchableOpacity 
                        key={index}
                        style={[
                            styles.largeOptionButton,
                            loading && styles.disabledButton
                        ]}
                        onPress={() => handleOptionPress(option.name)}
                        disabled={loading}
                    >
                        <View style={styles.buttonContent}>
                            <View style={styles.imageContainer}>
                                <Image 
                                    source={option.image} 
                                    style={styles.largeOptionImage} 
                                    resizeMode="contain"
                                />
                            </View>
                            <Text style={styles.largeOptionText}>{option.name}</Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: isLargeScreen ? 28 : isSmallPhone ? 22 : 26,
        fontWeight: 'bold',
        marginBottom: isLargeScreen ? 20 : isSmallPhone ? 15 : 20,
        textAlign: 'center',
        color: '#002D04',
        marginTop: isLargeScreen ? 15 : isSmallPhone ? 10 : 15,
        paddingHorizontal: isLargeScreen ? 40 : isSmallPhone ? 8 : 12,
    },
    optionsContainer: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: isLargeScreen ? 40 : isSmallPhone ? 0 : 12,
        paddingBottom: 20,
        paddingTop: 10,
    },
    largeOptionButton: {
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        padding: isLargeScreen ? 16 : isSmallPhone ? 10 : 14,
        marginBottom: isLargeScreen ? 16 : isSmallPhone ? 10 : 14,
        borderWidth: 1,
        borderColor: '#e8e8e8',
        width: '100%',
        maxWidth: isLargeScreen ? 800 : '100%',
        alignSelf: 'center',
    },
    disabledButton: {
        opacity: 0.5,
    },
    buttonContent: {
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
    },
    imageContainer: {
        width: '100%',
        height: isLargeScreen ? 200 : isSmallPhone ? 140 : 180,
        marginBottom: isLargeScreen ? 12 : isSmallPhone ? 6 : 10,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    largeOptionImage: {
        width: '100%',
        height: '100%',
    },
    largeOptionText: {
        fontSize: isLargeScreen ? 20 : isSmallPhone ? 16 : 18,
        fontWeight: '600',
        color: '#002D04',
        textAlign: 'center',
        marginTop: isLargeScreen ? 6 : isSmallPhone ? 3 : 5,
    },
    loadingContainer: {
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
});