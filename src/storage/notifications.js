import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure how notifications appear
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('study-reminders', {
      name: 'Study Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6C63FF',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      alert('Failed to get push token for push notification!');
      return;
    }
    
    token = (await Notifications.getExpoPushTokenAsync()).data;
  } else {
    alert('Must use physical device for Push Notifications');
  }

  return token;
}

// Schedule a study reminder
export async function scheduleStudyReminder(title, body, date) {
  const trigger = new Date(date);
  trigger.setMinutes(trigger.getMinutes() - 15); // 15 min before

  await Notifications.scheduleNotificationAsync({
    content: {
      title: title || '📚 Study Reminder',
      body: body || 'Time to study! Your session starts in 15 minutes.',
      data: { type: 'study-reminder' },
    },
    trigger,
  });
}

// Schedule a daily reminder
export async function scheduleDailyReminder(hour = 9, minute = 0) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌅 Good Morning!',
      body: 'Check your study schedule for today. Let\'s be productive!',
      data: { type: 'daily-reminder' },
    },
    trigger: {
      hour: hour,
      minute: minute,
      repeats: true,
    },
  });
}

// Schedule Pomodoro timer notification
export async function schedulePomodoroEnd() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏱️ Pomodoro Complete!',
      body: 'Great focus session! Take a 5-minute break.',
      data: { type: 'pomodoro-end' },
    },
    trigger: { seconds: 25 * 60 },
  });
}

// Cancel all notifications
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Get all scheduled notifications
export async function getScheduledNotifications() {
  return await Notifications.getAllScheduledNotificationsAsync();
}