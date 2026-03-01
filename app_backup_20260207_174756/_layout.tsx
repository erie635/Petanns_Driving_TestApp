import { Stack } from "expo-router";
import { userDetailsContext } from "./context/userDetailsContext";
import { useState } from "react";

export default function RootLayout() {
  const [userDetails, setUserDetails] = useState(null);

  return (
    <userDetailsContext.Provider value={{ userDetails, setUserDetails }}>
      <Stack screenOptions={{ headerShown: false }} />
    </userDetailsContext.Provider>
  );
}