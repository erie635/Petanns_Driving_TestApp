import { View, Text, TouchableOpacity, Platform } from "react-native";
import React from "react";
import { userDetailsContext } from "../../app/context/userDetailsContext";
import AntDesign from '@expo/vector-icons/AntDesign';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function Header() {
    const router = useRouter();
    const context = React.useContext(userDetailsContext);

    const logout = () => {
        // Implement logout functionality here
        AsyncStorage.removeItem("session");
        router.replace("/");
    }
    
    if (!context) {
        return (
            <View>
                <Text>Loading...</Text>
            </View>
        );
    }

    const { userDetails } = context;
    return (
        <View style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center"
        }}>

        <View>
            <Text  style= {{
                    fontFamily: Platform.OS === 'web' ? "'Outfit', sans-serif" : "outfit-bold",
                    fontSize: Platform.OS === 'web' ? 32 : 30,
                    textAlign: "center",
                    fontWeight: Platform.OS === 'web' ? 'bold' : 'normal'
                }}>
                Hello, {userDetails?.name || "Guest"}
            </Text>
            <Text style={{ fontFamily: "outfit", marginTop: 10 }}>Let's get started</Text>
            </View>
            
            <TouchableOpacity onKeyPress={logout} onPress={logout} style={{ padding: 5 }}>
               <AntDesign name="logout" size={32} color="black" />
            </TouchableOpacity>
        </View>
    );
}