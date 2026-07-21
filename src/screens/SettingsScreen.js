import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export default function SettingsScreen({ navigation }) {
  const { mutedUsers, setMutedUsers, resetLocalDemoData } = useApp();

  const unmuteUser = (userId) => {
    setMutedUsers(mutedUsers.filter(id => id !== userId));
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('@silenced_voices_nav_state_v2');
      await resetLocalDemoData();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (e) {
      // Handle error
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Safety</Text>
          <Text style={styles.sectionDesc}>
            Manage your safe space. Users you mute will not know they are muted, but their posts and comments will be hidden from your feed.
          </Text>
        </View>

        <View style={styles.muteSection}>
          <Text style={styles.listTitle}>Muted Users</Text>
          {mutedUsers.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="volume-high-outline" size={30} color={colors.textSecondary} style={{ opacity: 0.5 }} />
              <Text style={styles.emptyText}>You haven't muted anyone.</Text>
            </View>
          ) : (
            mutedUsers.map((userId) => (
              <View key={userId} style={styles.mutedUserCard}>
                <View style={styles.userInfo}>
                  <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
                  <Text style={styles.userIdText}>{userId}</Text>
                </View>
                <TouchableOpacity style={styles.unmuteBtn} onPress={() => unmuteUser(userId)}>
                  <Text style={styles.unmuteBtnText}>Unmute</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Exit / Session reset */}
        <View style={[styles.section, { marginTop: 20 }]}>
          <Text style={styles.sectionTitle}>Session & Exit</Text>
          <Text style={styles.sectionDesc}>
            Your navigation progress and anonymous session are saved automatically across browser refreshes. Tap below if you wish to exit your session.
          </Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={colors.white} />
            <Text style={styles.logoutBtnText}>Exit Session & Return to Entrance</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  scrollContent: { padding: 20 },
  section: {
    backgroundColor: colors.white, padding: 20, borderRadius: 16,
    marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  sectionDesc: { fontSize: 14, color: colors.textSecondary, lineHeight: 22 },
  muteSection: {
    backgroundColor: colors.white, padding: 20, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  listTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 16 },
  emptyBox: { alignItems: 'center', paddingVertical: 20 },
  emptyText: { marginTop: 10, color: colors.textSecondary, fontSize: 14, fontStyle: 'italic' },
  mutedUserCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  userIdText: { marginLeft: 10, fontSize: 15, fontWeight: '500', color: colors.textPrimary },
  unmuteBtn: { backgroundColor: '#F3E5F5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  unmuteBtnText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.error, paddingVertical: 12, borderRadius: 20, marginTop: 16
  },
  logoutBtnText: { color: colors.white, fontWeight: 'bold', marginLeft: 8, fontSize: 14 }
});
