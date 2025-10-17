import { View, Text, TouchableOpacity, Platform } from "react-native";
import React from "react";
import { userDetailsContext } from "../../app/context/userDetailsContext";
import AntDesign from '@expo/vector-icons/AntDesign';

export default function Header() {
    const context = React.useContext(userDetailsContext);
    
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
            
            <TouchableOpacity>
               <AntDesign name="setting" size={32} color="black" />
            </TouchableOpacity>
        </View>
    );
}