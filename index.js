import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';
import { AppRegistry } from 'react-native';
import shareTask from './lib/shareTask';

// Register the background task for native Android headless bridge
AppRegistry.registerHeadlessTask('ShareTask', () => shareTask);

// This is the standard Expo Router entry point logic
export function App() {
    const ctx = require.context('./app');
    return <ExpoRoot context={ctx} />;
}

registerRootComponent(App);
