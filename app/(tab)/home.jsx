import { View, Text, Platform } from "react-native";
import React, { useState, useEffect } from "react";
import Header from "../../components/Home/Header";
import NoCourse from "../../components/Home/NoCourse";
import Questions from "../(tab)/Questions"; // ✅ CHANGED THIS LINE
import CourseList from "../../components/Home/CourseList";
import Pays from "../../components/Home/Pays";
import Options from "../constant/Options";
import { auth, db } from "../config/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function Home({route, navigation}) {
  const [showQuestions, setShowQuestions] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showPay, setShowPay] = useState(false);
  const [courselist, setCourselist] = useState([]);
  const [userName, setUserName] = useState("Student");
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useLocalSearchParams();


  console.log("param is" + params)

  // Handle URL parameters
  useEffect(() => {
    if (params.showQuestions === "true") {
      setShowQuestions(true);
      setShowOptions(false);
      setShowPay(false);
    }
    if (params.showQuestions === "false") {
      setShowQuestions(false);
      setShowOptions(false);
      setShowPay(false);
    }
    if (params.showPay === "true") {
      setShowPay(true);
      setShowQuestions(false);
      setShowOptions(false);
    }
  }, [params]);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          setUserEmail(user.email);

          const userDoc = await getDoc(doc(db, "user", user.email));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUserName(
              userData.name || userData.fullName || user.email.split("@")[0]
            );
          } else {
            setUserName(user.email.split("@")[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <View
        style={{
          padding: 25,
          paddingTop: Platform.OS === "android" ? 45 : 0,
          flex: 1,
          backgroundColor: "#FFFFFF",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>Loading user data...</Text>
      </View>
    );
  }

  return (
    <View
      style={{
        padding: 25,
        paddingTop: Platform.OS === "android" ? 45 : 0,
        flex: 1,
        backgroundColor: "#FFFFFF",
      }}
    >
      <Header user={{ name: userName, email: userEmail }} />

      <>
        {showQuestions ? (
          <Questions
            onBack={() => setShowQuestions(false)}
            user={{ name: userName, email: userEmail }}
          />
        ) : showOptions ? (
          <Options onBack={() => setShowOptions(false)} />
        ) : showPay ? (
          <Pays onBack={() => setShowPay(false)} />
        ) : courselist && courselist.length > 0 ? (
          <CourseList courselist={courselist} />
        ) : (
          <NoCourse
            onExploreOptions={() => setShowOptions(true)}
            onPay={() => setShowPay(true)}
            user={{ name: userName, email: userEmail }}
          />
        )}
      </>
    </View>
  );
}