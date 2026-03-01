import React from 'react';
import PaperRevision from "../../components/Home/PaperRevision";

import { Stack } from 'expo-router';

export default function PaperRevisionScreen() {
  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Revision Paper',
          headerStyle: { backgroundColor: '#f8f9fa' },
          headerTintColor: '#002D04',
        }} 
      />
      <PaperRevision />
    </>
  );
}