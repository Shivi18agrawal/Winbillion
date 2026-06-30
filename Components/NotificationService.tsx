// NotificationService.ts
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const REGISTER_URL = 'https://api.dycone.com/api/notifications/register';
const USER_ID = '5CB6DD27-85EF-45C9-8C9F-A86712FBEA90'; // Example only

// Request permission and get token
export async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('Authorization status:', authStatus);
    getFcmToken();
  }
}
// Get token and register with backend
async function getFcmToken() {
  const token = await messaging().getToken();
  console.log('FCM Token:', token);

  try {
   await axios.post(REGISTER_URL, {
  token: token,
  platform: Platform.OS,
});

    console.log('Token sent to backend');
  } catch (error: any) {
    if (error.response) {
      console.log("Server error data:", error.response.data);
      console.log("Status:", error.response.status);
    } else {
      console.log("Error message:", error.message);
    }
  }

}
// App bootstrap: notification listeners
export async function onAppBootstrap() {
  await notifee.requestPermission();

  await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: AndroidImportance.HIGH,
  });

  // Foreground notifications
  messaging().onMessage(async remoteMessage => {
    console.log('FCM Foreground Message:', remoteMessage);
    displayNotification(remoteMessage, true);
  });

  // Background / Killed state
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('FCM Background Message:', remoteMessage);
    displayNotification(remoteMessage, false);
  });
}

// ✅ Final merged notification handler
async function displayNotification(remoteMessage: any, showSystemNotification: boolean = true) {
  const { title, body } = remoteMessage.notification || {};
  const timestamp = new Date().toISOString();


  if (!title && !body) {
    console.warn('Notification missing title and body, skipping save.');
    return;
  }
  // Save to AsyncStorage
  const newNotification = { title: title || '', body: body || '', timestamp };
  const stored = await AsyncStorage.getItem('notifications');
  const parsed = stored ? JSON.parse(stored) : [];
  parsed.unshift(newNotification);
  const limited = parsed.slice(0, 50);
  await AsyncStorage.setItem('notifications', JSON.stringify(limited));
  await AsyncStorage.setItem('hasUnreadNotifications', 'true');

  if (showSystemNotification) {
    // Show system notification
    await notifee.displayNotification({
      title: title || 'Notification',
      body: body || '',
      android: {
        channelId: 'default',
        smallIcon: 'ic_launcher',
      },
    });
  }
}
