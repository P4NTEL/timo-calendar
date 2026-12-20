import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  Button,
  Alert,
  Platform,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import * as Notifications from 'expo-notifications';
import DateTimePicker from '@react-native-community/datetimepicker';
import { addEventToDay, formatTime, reminderDate } from '../lib/events';
import { loadEvents, saveEvents } from '../lib/storage';

// Show reminders even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDetails, setEventDetails] = useState('');
  const [eventTime, setEventTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [events, setEvents] = useState({});

  useEffect(() => {
    requestNotificationPermission();
    loadEvents()
      .then(setEvents)
      .catch(() => Alert.alert('Could not load your saved events'));
  }, []);

  const requestNotificationPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission not granted for notifications!');
    }
  };

  const scheduleNotification = async (date, title) => {
    if (date <= new Date()) return; // No reminder for a time that has passed
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Reminder', body: title },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
    });
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    setModalVisible(true);
  };

  const addEvent = async () => {
    const title = eventTitle.trim();
    if (!title) {
      Alert.alert('Please enter a title');
      return;
    }

    const newEvent = { title, details: eventDetails.trim(), time: formatTime(eventTime) };
    const updatedEvents = addEventToDay(events, selectedDate, newEvent);

    try {
      await saveEvents(updatedEvents);
    } catch {
      Alert.alert('Could not save the event');
      return;
    }
    setEvents(updatedEvents);

    // Reset modal
    setEventTitle('');
    setEventDetails('');
    setEventTime(new Date());
    setModalVisible(false);

    try {
      await scheduleNotification(reminderDate(selectedDate, eventTime), title);
    } catch {
      Alert.alert('Event saved, but the reminder could not be set');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Calendar
        onDayPress={handleDayPress}
        pastScrollRange={100}
        futureScrollRange={100}
        markedDates={Object.keys(events).reduce((acc, date) => {
          acc[date] = { marked: true, dotColor: '#00adf5' };
          return acc;
        }, {})}
      />

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Add Event on {selectedDate}</Text>
          <TextInput
            placeholder="Title"
            value={eventTitle}
            onChangeText={setEventTitle}
            style={styles.input}
          />
          <TextInput
            placeholder="Details"
            value={eventDetails}
            onChangeText={setEventDetails}
            style={[styles.input, { height: 80 }]}
            multiline
          />
          <TouchableOpacity
            onPress={() => setShowTimePicker(true)}
            style={styles.timeButton}
          >
            <Text>Select Time: {formatTime(eventTime)}</Text>
          </TouchableOpacity>
          {showTimePicker && (
            <DateTimePicker
              value={eventTime}
              mode="time"
              is24Hour={true}
              display="default"
              onChange={(event, date) => {
                setShowTimePicker(Platform.OS === 'ios');
                if (date) setEventTime(date);
              }}
            />
          )}
          <Button title="Add Event" onPress={addEvent} />
          <Button
            title="Cancel"
            color="red"
            onPress={() => setModalVisible(false)}
          />
        </View>
      </Modal>

      <ScrollView style={styles.eventList}>
        {events[selectedDate] ? (
          events[selectedDate].map((item, index) => (
            <View key={index} style={styles.eventCard}>
              <Text style={styles.eventTitle}>{item.title}</Text>
              <Text style={styles.eventTime}>{item.time}</Text>
              {item.details ? (
                <Text style={styles.eventDetails}>{item.details}</Text>
              ) : null}
            </View>
          ))
        ) : (
          <Text style={{ textAlign: 'center', marginTop: 20 }}>
            No events for this day.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  modal: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 100,
    padding: 20,
    borderRadius: 10,
    elevation: 5,
  },
  modalTitle: { fontSize: 18, marginBottom: 10, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginBottom: 10,
    borderRadius: 5,
  },
  timeButton: {
    padding: 10,
    backgroundColor: '#eee',
    marginBottom: 10,
    alignItems: 'center',
    borderRadius: 5,
  },
  eventList: { flex: 1, padding: 10 },
  eventCard: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
  },
  eventTitle: { fontWeight: 'bold', fontSize: 16 },
  eventTime: { fontSize: 14, color: '#555', marginTop: 3 },
  eventDetails: { fontSize: 14, color: '#333', marginTop: 5 },
});
