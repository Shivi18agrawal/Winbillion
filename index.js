/**
 * @format
 */
import 'react-native-get-random-values';
import 'react-native-reanimated';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';


messaging().setBackgroundMessageHandler(async remoteMessage => {
  await notifee.displayNotification({
    title: remoteMessage.notification?.title || 'Premium Update',
    body: remoteMessage.notification?.body || 'New premium change!',
    android: {
      channelId: 'premium-updates',
      importance: AndroidImportance.HIGH,
      sound: 'ringtone',
      smallIcon: 'ic_launcher',
      pressAction: { id: 'default' },
    },
  });
});

AppRegistry.registerComponent(appName, () => App);
