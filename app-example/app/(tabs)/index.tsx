// app/(tabs)/index.tsx
import { View, Text, StyleSheet } from 'react-native';
import { HelloWave } from '@/components/HelloWave';

export default function Index() {
  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Hello</Text>
          <HelloWave />
        </View>
        <Text style={styles.subtitle}>
          This is your driving school app!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  main: {
    flex: 1,
    maxWidth: 960,
    marginHorizontal: 'auto',
    justifyContent: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 64,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 36,
    color: '#38434D',
  },
});