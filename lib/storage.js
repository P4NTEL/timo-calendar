import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseSavedEvents } from './events';

const EVENTS_KEY = 'timo.events';

export async function loadEvents() {
  return parseSavedEvents(await AsyncStorage.getItem(EVENTS_KEY));
}

export async function saveEvents(events) {
  await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}
