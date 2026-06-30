import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { Linking } from "react-native";

interface NotificationItem {
  title: string;
  body: string;
  timestamp: string;
}

// type Props = {
//   selectedView: 'compact' | 'zoomed';
// };

const NotificationPanelScreen = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const navigation = useNavigation();

  useEffect(() => {
    fetchNotifications();
    AsyncStorage.setItem('hasUnreadNotifications', 'false');
  }, []);

  const fetchNotifications = async () => {
    const stored = await AsyncStorage.getItem('notifications');
    const parsed = stored ? JSON.parse(stored) : [];
    setNotifications(parsed);
  };

  const clearAllNotifications = async () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to delete all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('notifications');
            await AsyncStorage.setItem('hasUnreadNotifications', 'false');
            setNotifications([]);
          },
        },
      ]
    );
  };


    const backgroundColor = "#101E36";
    const handleNotificationPress = (item: NotificationItem) => {
  const text = item.body.toLowerCase();

  const playStoreUrl =
    "https://play.google.com/store/apps/details?id=com.winbullion"; // <-- Put real ID

  // If notification contains "update" or a play store link
  if (text.includes("update") || text.includes("play.google.com")) {
    Linking.openURL(playStoreUrl).catch(err =>
      console.log("Failed to open Play Store:", err)
    );
  }
};


  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.headerActions}>
          {notifications.length > 0 && (
            <TouchableOpacity
  style={styles.clearAllContainer}
  onPress={clearAllNotifications}
>
  <Icon name="trash-outline" size={18} color="#FF453A" />
  <Text style={styles.clearAllText}>Clear All</Text>
</TouchableOpacity>

          )}
          {/* Close button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.closeButton}
          >
            <Icon name="close" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Body */}
      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="notifications-off-outline" size={48} color="#777" />
          <Text style={styles.emptyText}>No new notifications</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
  <TouchableOpacity onPress={() => handleNotificationPress(item)}>
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.body}>{item.body}</Text>
      <Text style={styles.timestamp}>
        {new Date(item.timestamp).toLocaleString()}
      </Text>
    </View>
  </TouchableOpacity>
)}

        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#1E1E2C',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#2F3A4A',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  body: {
    fontSize: 15,
    color: '#CCCCCC',
    marginTop: 6,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 13,
    color: '#AAA',
    marginTop: 10,
  },
  clearButton: {
    backgroundColor: '#FF453A',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  clearButtonText: {
    color: '#FFF',
    fontWeight: '500',
    fontSize: 14,
  },
  clearAllContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: 'rgba(255,69,58,0.1)', // light red background
  paddingVertical: 6,
  paddingHorizontal: 12,
  borderRadius: 20,
  marginRight: 10,
},
clearAllText: {
  color: '#FF453A',
  fontWeight: '600',
  fontSize: 14,
  marginLeft: 6,
},

  closeButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#333',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#AAA',
    fontSize: 16,
    marginTop: 12,
    textAlign: 'center',
  },
});

export default NotificationPanelScreen;
