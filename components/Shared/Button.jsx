import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';

function Button({ text, type = "fill", onPress, loading, style = {} }) {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[
        styles.button,
        type === "fill" ? styles.fillButton : styles.outlineButton,
        style
      ]}
    >
      {!loading ? (
        <Text style={[
          styles.buttonText,
          type === "fill" ? styles.fillText : styles.outlineText
        ]}>
          {text}
        </Text>
      ) : (
        <ActivityIndicator size={"small"} color={type === "fill" ? "#FFFFFF" : "#e79f9f"} />
      )}  
    
    </TouchableOpacity>
  );
}

export default function App() {
  const [pressCount, setPressCount] = useState(0);
  
  const handlePress = (buttonType) => {
    setPressCount(prev => prev + 1);
    Alert.alert('Button Pressed', `You pressed the ${buttonType} button!`);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Button Component Demo</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fill Buttons</Text>
        <Button 
          text="Primary Button" 
          type="fill" 
          onPress={() => handlePress('primary fill')} 
        />
        <Button 
          text="Custom Color" 
          type="fill" 
          onPress={() => handlePress('custom fill')}
          style={{ backgroundColor: '#4CAF50' }}
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Outline Buttons</Text>
        <Button 
          text="Secondary Button" 
          type="outline" 
          onPress={() => handlePress('secondary outline')} 
        />
        <Button 
          text="Custom Outline" 
          type="outline" 
          onPress={() => handlePress('custom outline')}
          style={{ borderWidth: 2, borderColor: '#FF9800' }}
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Disabled Buttons</Text>
        <Button 
          text="Disabled Fill" 
          type="fill" 
          onPress={() => {}} 
          style={{ opacity: 0.5 }}
        />
        <Button 
          text="Disabled Outline" 
          type="outline" 
          onPress={() => {}} 
          style={{ opacity: 0.5 }}
        />
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.counter}>Total Presses: {pressCount}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#555',
  },
  button: {
    padding: 15,
    width: "100%",
    borderRadius: 15,
    marginTop: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillButton: {
    backgroundColor: "#e79f9f",
  },
  outlineButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#e79f9f",
  },
  buttonText: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: '600',
  },
  fillText: {
    color: "#FFFFFF",
  },
  outlineText: {
    color: "#e79f9f",
  },
  footer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
  },
  counter: {
    fontSize: 16,
    color: '#666',
  },
});