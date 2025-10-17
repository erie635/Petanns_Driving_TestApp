import { Redirect } from 'expo-router';

export default function PayPage() {
  return <Redirect href="/(tab)/home?showPay=true" />;
}