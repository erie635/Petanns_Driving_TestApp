import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
        },
        tabBarActiveTintColor: "#001800",
        tabBarInactiveTintColor: "gray",
      }}
    >
      {/* Home Tab */}
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
          ),
        }}
      />

      {/* Explore Tab */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "compass" : "compass-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* Profile Tab - HIDDEN */}
      <Tabs.Screen
        name="profile"
        options={{
          href: null, // This hides the profile tab
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
          ),
        }}
      />

      {/* Progress Tab */}
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "trophy" : "trophy-outline"} size={size} color={color} />
          ),
        }}
      />

      {/* Hidden Tabs */}
      <Tabs.Screen name="Courses" options={{ href: null }} />
      <Tabs.Screen name="Pay" options={{ href: null }} />
      <Tabs.Screen name="Revision" options={{ href: null }} />
      <Tabs.Screen name="PaperRevision" options={{ href: null }} />
      <Tabs.Screen name="Questions" options={{ href: null }} />
      <Tabs.Screen name="addcourse" options={{ href: null }} />
       <Tabs.Screen name="Options" options={{ href: null }} />
        <Tabs.Screen name="flashcard" options={{ href: null }} />
           <Tabs.Screen name="AdminPortal" options={{ href: null }} />
           <Tabs.Screen name="Ecitizen" options={{ href: null }} />
      
     
    </Tabs>
  );
}