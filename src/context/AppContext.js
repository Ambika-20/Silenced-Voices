import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);
const STORAGE_KEY = '@silenced_voices_demo_state_v1';

const seedStories = [
  { id: '1', author: 'GentleRose42', content: "Today I finally spoke up at work. It was terrifying, but my voice didn't break — and I felt the most whole I have in years.", likes: 47, liked: false, tag: 'Courage', comments: [{ id: 101, author: 'SupportiveSister', text: 'You are so brave.' }], reported: false },
  { id: '2', author: 'SilentMoon7', content: 'I miss my mother every single day. She always knew how to make the world feel lighter when it was too heavy to carry alone.', likes: 89, liked: false, tag: 'Grief', comments: [{ id: 102, author: 'SafeHaven', text: 'Holding space for you.' }], reported: false },
  { id: '3', author: 'BloomingWave23', content: 'I used to think silence was weakness. Now I know it was protection. I was waiting for a safe place — and I found it here.', likes: 134, liked: false, tag: 'Healing', comments: [{ id: 103, author: 'GentleRose42', text: 'Thank you for sharing this.' }], reported: false },
];

const seedRequests = [
  { id: '1', request: 'I need a sanitary kit for this month.', verified: true, supporters: 3, helped: false },
  { id: '2', request: "I want to learn online but can't afford textbooks.", verified: true, supporters: 7, helped: false },
  { id: '3', request: 'Looking for warm clothes for winter for me and my child.', verified: true, supporters: 2, helped: false },
];

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [stories, setStories] = useState(seedStories);
  const [requests, setRequests] = useState(seedRequests);
  const [letters, setLetters] = useState([]);
  const [mutedUsers, setMutedUsers] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState(['GentleRose42', 'SilentMoon7', 'BloomingWave23', 'SupportiveSister', 'SafeHaven']);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const restore = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved.user) setUser(saved.user);
        if (Array.isArray(saved.stories)) setStories(saved.stories);
        if (Array.isArray(saved.requests)) setRequests(saved.requests);
        if (Array.isArray(saved.letters)) setLetters(saved.letters);
        if (Array.isArray(saved.mutedUsers)) setMutedUsers(saved.mutedUsers);
        if (Array.isArray(saved.registeredUsers)) setRegisteredUsers(saved.registeredUsers);
      } catch {
        // A corrupted offline cache should never stop someone from entering the app.
      } finally {
        setIsHydrated(true);
      }
    };
    restore();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ user, stories, requests, letters, mutedUsers, registeredUsers })).catch(() => {});
  }, [user, stories, requests, letters, mutedUsers, registeredUsers, isHydrated]);

  const resetLocalDemoData = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
    setStories(seedStories);
    setRequests(seedRequests);
    setLetters([]);
    setMutedUsers([]);
    setRegisteredUsers(['GentleRose42', 'SilentMoon7', 'BloomingWave23', 'SupportiveSister', 'SafeHaven']);
  };

  const value = useMemo(() => ({
    user, setUser, stories, setStories, requests, setRequests, letters, setLetters,
    mutedUsers, setMutedUsers, registeredUsers, setRegisteredUsers,
    isHydrated, resetLocalDemoData,
  }), [user, stories, requests, letters, mutedUsers, registeredUsers, isHydrated]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
