// app/config/AiModel.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';

// Polyfill for Buffer if not available
global.Buffer = global.Buffer || Buffer;

// Mock implementation that preserves your code structure
const useAITeaching = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [audioUri, setAudioUri] = useState(null);

  // Mock response data that simulates the Gemini API responses
  const mockResponses = [
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "Welcome to Petanns Driving School and Computer College! I'm your AI instructor." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "In Kenya, you must be at least 18 years old to drive and have a valid driving license." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "Always drive on the left side of the road in Kenya, as it is a former British colony." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "Important road signs: Red circular signs indicate prohibitions, blue circles give mandatory instructions, and red triangles warn of hazards." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "Now let's move to computer packages. Microsoft Word is a word processing program used to create documents." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "Microsoft Excel is a spreadsheet program used for calculations, data analysis, and charts." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "PowerPoint is used to create presentations with slides, images, and animations." }]
        },
        turnComplete: false
      }
    },
    {
      serverContent: {
        modelTurn: {
          parts: [{ text: "Internet basics: A browser lets you access websites, and search engines help you find information." }]
        },
        turnComplete: true
      }
    }
  ];

  const responseQueue = [];
  let session = { close: () => {} };

  async function handleTurn() {
    const turn = [];
    let done = false;
    while (!done) {
      const message = await waitMessage();
      turn.push(message);
      if (message.serverContent && message.serverContent.turnComplete) {
        done = true;
      }
    }
    return turn;
  }

  async function waitMessage() {
    let done = false;
    let message = undefined;
    while (!done) {
      message = responseQueue.shift();
      if (message) {
        handleModelTurn(message);
        done = true;
      } else {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
    return message;
  }

  const audioParts = [];
  function handleModelTurn(message) {
    if(message.serverContent?.modelTurn?.parts) {
      const part = message.serverContent?.modelTurn?.parts?.[0];

      if(part?.fileData) {
        console.log(`File: ${part?.fileData.fileUri}`);
      }

      if (part?.inlineData) {
        const fileName = 'audio.wav';
        const inlineData = part?.inlineData;

        audioParts.push(inlineData?.data ?? '');

        const buffer = convertToWav(audioParts, inlineData.mimeType ?? '');
        saveBinaryFile(fileName, buffer);
      }

      if(part?.text) {
        console.log(part?.text);
        // Add to UI messages instead of just console
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          sender: "AI Instructor",
          text: part.text
        }]);
      }
    }
  }

  async function saveBinaryFile(fileName, content) {
    try {
      const fileUri = FileSystem.documentDirectory + fileName;
      await FileSystem.writeAsStringAsync(fileUri, content, {
        encoding: FileSystem.EncodingType.Base64
      });
      setAudioUri(fileUri);
      console.log(`Saved file ${fileName}.`);
    } catch (err) {
      console.error(`Error writing file ${fileName}:`, err);
    }
  }

  function convertToWav(rawData, mimeType) {
    const options = parseMimeType(mimeType);
    const dataLength = rawData.reduce((a, b) => a + b.length, 0);
    const wavHeader = createWavHeader(dataLength, options);
    
    // Convert base64 strings to buffer
    const buffer = Buffer.concat(rawData.map(data => {
      return Buffer.from(data, 'base64');
    }));

    return Buffer.concat([wavHeader, buffer]);
  }

  function parseMimeType(mimeType) {
    const [fileType, ...params] = mimeType.split(';').map(s => s.trim());
    const [_, format] = fileType.split('/');

    const options = {
      numChannels: 1,
      bitsPerSample: 16,
      sampleRate: 16000, // Default sample rate
    };

    if (format && format.startsWith('L')) {
      const bits = parseInt(format.slice(1), 10);
      if (!isNaN(bits)) {
        options.bitsPerSample = bits;
      }
    }

    for (const param of params) {
      const [key, value] = param.split('=').map(s => s.trim());
      if (key === 'rate') {
        options.sampleRate = parseInt(value, 10);
      }
    }

    return options;
  }

  function createWavHeader(dataLength, options) {
    const {
      numChannels,
      sampleRate,
      bitsPerSample,
    } = options;

    const byteRate = sampleRate * numChannels * bitsPerSample / 8;
    const blockAlign = numChannels * bitsPerSample / 8;
    const buffer = Buffer.alloc(44);

    buffer.write('RIFF', 0);                      // ChunkID
    buffer.writeUInt32LE(36 + dataLength, 4);     // ChunkSize
    buffer.write('WAVE', 8);                      // Format
    buffer.write('fmt ', 12);                     // Subchunk1ID
    buffer.writeUInt32LE(16, 16);                 // Subchunk1Size (PCM)
    buffer.writeUInt16LE(1, 20);                  // AudioFormat (1 = PCM)
    buffer.writeUInt16LE(numChannels, 22);        // NumChannels
    buffer.writeUInt32LE(sampleRate, 24);         // SampleRate
    buffer.writeUInt32LE(byteRate, 28);           // ByteRate
    buffer.writeUInt16LE(blockAlign, 32);         // BlockAlign
    buffer.writeUInt16LE(bitsPerSample, 34);      // BitsPerSample
    buffer.write('data', 36);                     // Subchunk2ID
    buffer.writeUInt32LE(dataLength, 40);         // Subchunk2Size

    return buffer;
  }

  const startTeaching = async () => {
    setIsLoading(true);
    setMessages([]);
    setAudioUri(null);
    
    // Simulate API connection delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Add initial message
    setMessages([{
      id: '1',
      sender: 'System',
      text: 'Connecting to AI instructor...'
    }]);
    
    // Simulate receiving messages from the AI
    for (let i = 0; i < mockResponses.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      responseQueue.push(mockResponses[i]);
      await waitMessage();
    }
    
    // Generate a mock audio file
    await generateMockAudio();
    
    setIsLoading(false);
    Alert.alert("Success", "Lesson completed successfully!");
  };

  const generateMockAudio = async () => {
    try {
      // Create a simple audio file
      const fileUri = FileSystem.documentDirectory + 'audio_message.wav';
      const mockAudioData = "UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbVtfdJClrkwA";
      
      await FileSystem.writeAsStringAsync(fileUri, mockAudioData, {
        encoding: FileSystem.EncodingType.Base64
      });
      
      setAudioUri(fileUri);
    } catch (error) {
      console.error("Error generating audio:", error);
    }
  };

  const playAudio = async () => {
    if (audioUri) {
      Alert.alert("Audio Playback", "Audio content would play here in a full implementation");
    }
  };

  return {
    isLoading,
    messages,
    audioUri,
    startTeaching,
    playAudio
  };
};

// UI Component
export default function AITeachingInterface() {
  const { isLoading, messages, audioUri, startTeaching, playAudio } = useAITeaching();

  return (
    <View style={styles.container}>
      <Text style={styles.header}> Driving School & Computer College</Text>
      <Text style={styles.subheader}>AI Instructor by Erick Olela</Text>
      
      <TouchableOpacity 
        style={[styles.button, isLoading && styles.buttonDisabled]} 
        onPress={startTeaching}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Start AI Lesson</Text>
        )}
      </TouchableOpacity>
      
      {audioUri && (
        <TouchableOpacity style={styles.audioButton} onPress={playAudio}>
          <Text style={styles.audioButtonText}>Play Audio Summary</Text>
        </TouchableOpacity>
      )}
      
      <ScrollView style={styles.messagesContainer}>
        {messages.map(message => (
          <View key={message.id} style={styles.messageBubble}>
            <Text style={styles.sender}>{message.sender}:</Text>
            <Text style={styles.messageText}>{message.text}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f8ff',
    padding: 20,
    paddingTop: 60,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2c3e50',
    marginBottom: 5,
  },
  subheader: {
    fontSize: 16,
    textAlign: 'center',
    color: '#7f8c8d',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  audioButton: {
    backgroundColor: '#2ecc71',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  audioButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  messagesContainer: {
    flex: 1,
  },
  messageBubble: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  sender: {
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 5,
  },
  messageText: {
    fontSize: 16,
    color: '#2c3e50',
    lineHeight: 22,
  },
});