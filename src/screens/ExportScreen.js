import { View, Text, StyleSheet, TouchableOpacity, Alert, Share } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../storage/theme';

export default function ExportScreen() {
  const { theme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, sessions: 0, hours: 0 });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const t = await AsyncStorage.getItem('tasks');
      const s = await AsyncStorage.getItem('studySessions');
      const tasksData = t ? JSON.parse(t) : [];
      const sessionsData = s ? JSON.parse(s) : [];
      
      setTasks(tasksData);
      setSessions(sessionsData);
      
      const totalHours = Math.round(sessionsData.reduce((a, s) => a + (s.duration || 0), 0) / 3600 * 10) / 10;
      
      setStats({
        total: tasksData.length,
        completed: tasksData.filter(t => t.done).length,
        sessions: sessionsData.length,
        hours: totalHours,
      });
    } catch (e) { console.log(e); }
  };

  const exportToJSON = async () => {
    const data = {
      exportDate: new Date().toISOString(),
      appName: 'StudyScheduler',
      version: '1.0',
      tasks: tasks,
      studySessions: sessions,
      summary: {
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.done).length,
        totalSessions: sessions.length,
        totalStudyHours: stats.hours,
      }
    };
    
    const json = JSON.stringify(data, null, 2);
    
    try {
      await Share.share({
        message: json,
        title: 'StudyScheduler Backup',
      });
    } catch (e) { 
      Alert.alert('Error', 'Could not share data. Please try again.'); 
    }
  };

  const exportSummary = async () => {
    const summary = `📊 StudyScheduler Summary
📅 Exported: ${new Date().toLocaleDateString()}

📚 Tasks: ${stats.total}
✅ Completed: ${stats.completed}
⏱️ Sessions: ${stats.sessions}
🔥 Study Hours: ${stats.hours}h

Keep up the great work! 🎉`;

    try {
      await Share.share({
        message: summary,
        title: 'My Study Progress',
      });
    } catch (e) { 
      Alert.alert('Error', 'Could not share. Please try again.'); 
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data?',
      'This will permanently delete all tasks, sessions, and settings. This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Everything', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.multiRemove(['tasks', 'studySessions', 'studyGoals', 'darkMode']);
            setTasks([]);
            setSessions([]);
            setStats({ total: 0, completed: 0, sessions: 0, hours: 0 });
            Alert.alert('Deleted', 'All data has been cleared successfully.');
          }
        }
      ]
    );
  };

  const DataCard = ({ icon, iconColor, label, value, subtitle }) => (
    <View style={[styles.dataCard, { backgroundColor: theme.card }]}>
      <View style={[styles.dataIcon, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <View style={styles.dataInfo}>
        <Text style={[styles.dataValue, { color: theme.text }]}>{value}</Text>
        <Text style={[styles.dataLabel, { color: theme.subtext }]}>{label}</Text>
        {subtitle && <Text style={[styles.dataSub, { color: theme.subtext }]}>{subtitle}</Text>}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={[styles.title, { color: theme.headerText }]}>Data & Backup</Text>
        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>Export and manage your data</Text>
      </View>

      <View style={styles.content}>
        {/* Data Overview */}
        <View style={styles.dataGrid}>
          <DataCard icon="list" iconColor={theme.primary} label="Total Tasks" value={stats.total} />
          <DataCard icon="checkmark-circle" iconColor="#4CAF50" label="Completed" value={stats.completed} />
          <DataCard icon="timer" iconColor="#FF9800" label="Sessions" value={stats.sessions} />
          <DataCard icon="time" iconColor="#2196F3" label="Study Hours" value={stats.hours} />
        </View>

        {/* Export Actions */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Export</Text>
        
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.card }]} onPress={exportSummary}>
          <View style={[styles.actionIcon, { backgroundColor: theme.primary + '15' }]}>
            <Ionicons name="share-social" size={22} color={theme.primary} />
          </View>
          <View style={styles.actionInfo}>
            <Text style={[styles.actionTitle, { color: theme.text }]}>Share Summary</Text>
            <Text style={[styles.actionDesc, { color: theme.subtext }]}>Quick text summary of your progress</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.subtext} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.card }]} onPress={exportToJSON}>
          <View style={[styles.actionIcon, { backgroundColor: '#4CAF50' + '15' }]}>
            <Ionicons name="download" size={22} color="#4CAF50" />
          </View>
          <View style={styles.actionInfo}>
            <Text style={[styles.actionTitle, { color: theme.text }]}>Export Full Data</Text>
            <Text style={[styles.actionDesc, { color: theme.subtext }]}>Complete JSON backup of all data</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.subtext} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.card }]} onPress={loadData}>
          <View style={[styles.actionIcon, { backgroundColor: '#FF9800' + '15' }]}>
            <Ionicons name="refresh" size={22} color="#FF9800" />
          </View>
          <View style={styles.actionInfo}>
            <Text style={[styles.actionTitle, { color: theme.text }]}>Refresh Data</Text>
            <Text style={[styles.actionDesc, { color: theme.subtext }]}>Reload statistics from storage</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.subtext} />
        </TouchableOpacity>

        {/* Danger Zone */}
        <Text style={[styles.dangerTitle, { color: theme.danger }]}>Danger Zone</Text>
        
        <TouchableOpacity style={[styles.dangerBtn, { backgroundColor: theme.card, borderColor: theme.danger }]} onPress={clearAllData}>
          <View style={[styles.dangerIcon, { backgroundColor: theme.danger + '15' }]}>
            <Ionicons name="trash" size={22} color={theme.danger} />
          </View>
          <View style={styles.actionInfo}>
            <Text style={[styles.dangerBtnTitle, { color: theme.danger }]}>Clear All Data</Text>
            <Text style={[styles.actionDesc, { color: theme.subtext }]}>Permanently delete everything</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 13, marginTop: 4 },
  content: { padding: 16 },
  dataGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  dataCard: { width: '47%', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  dataIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  dataInfo: { marginTop: 4 },
  dataValue: { fontSize: 22, fontWeight: 'bold' },
  dataLabel: { fontSize: 12, marginTop: 2 },
  dataSub: { fontSize: 11, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, marginTop: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  actionIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionInfo: { flex: 1, marginLeft: 14 },
  actionTitle: { fontSize: 15, fontWeight: '600' },
  actionDesc: { fontSize: 12, marginTop: 2 },
  dangerTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 24, marginBottom: 12 },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, marginBottom: 30, borderWidth: 1.5, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  dangerIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  dangerBtnTitle: { fontSize: 15, fontWeight: '600' },
});