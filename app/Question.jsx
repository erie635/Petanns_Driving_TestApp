import { Redirect } from 'expo-router';

export default function QuestionsPage() {
  return <Redirect href="/(tab)/home?showQuestions=true" />;
}