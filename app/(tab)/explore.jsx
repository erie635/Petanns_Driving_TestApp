import { View } from "react-native"
import React from "react"
import FlashCardComponent from "../../components/Home/FlashCard"; // Correct import path

export default function Explore() {
    return (
        <View style={{ flex: 1 }}>
            <FlashCardComponent />
        </View>
    );
}