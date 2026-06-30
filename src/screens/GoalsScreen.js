import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Dimensions } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../storage/theme';

const screenWidth = Dimensions.get('window').width;

export default function GoalsScreen() {
  const { theme } = useTheme();
  const [dailyGoal, setDailyGoal] = useState(2);
  const [weeklyGoal, setWeeklyGoal] = useState(10);
  const [todayHours, setTodayHours] = useState(0);
  const [weekHours, setWeekHours] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [tempDaily, setTempDaily] = useState('2');
  const [tempWeekly, setTempWeekly] = useState('10');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const savedGoals = await AsyncStorage.getItem('studyGoals');
      const savedSessions = await AsyncStorage.getItem('studySessions');
      
      if (savedGoals) {
        const parsed = JSON.parse(savedGoals);
        setDailyGoal(parsed.daily || 2);
        setWeeklyGoal(parsed.weekly || 10);
      }
      
      if (savedSessions) {
        const sessions = JSON.parse(savedSessions);
        calculateHours(sessions);
      }
    } catch (e) { console.log(e); }
  };

  const calculateHours = (sessions) => {
    const today = new Date().toDateString();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    let todayTotal = 0;
    let weekTotal = 0;

    sessions.forEach(s => {
      const sDate = new Date(s.date);
      const hours = s.duration / 3600;
      
      if (sDate.toDateString() === today) todayTotal += hours;
      if (sDate >= weekAgo) weekTotal += hours;
    });

    setTodayHours(Math.round(todayTotal * 10) / 10);
    setWeekHours(Math.round(weekTotal * 10) / 10);
  };

  const saveGoals = async () => {
    const newDaily = parseFloat(tempDaily) || 2;
    const newWeekly = parseFloat(tempWeekly) || 10;
    setDailyGoal(newDaily);
    setWeeklyGoal(newWeekly);
    await AsyncStorage.setItem('studyGoals', JSON.stringify({ daily: newDaily, weekly: newWeekly }));
    setEditMode(false);
  };

  const ProgressRing = ({ progress, color, size = 140, strokeWidth = 12, label, hours, goal }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (Math.min(progress, 1) * circumference);

    return (
      <View style={styles.ringWrapper}>
        <View style={styles.ringContainer}>
          <Svg width={size} height={size}>
            <Circle
              stroke={theme.border}
              fill="none"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
            />
            <Circle
              stroke={color}
              fill="none"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              rotation="-90"
              origin={`${size / 2}, ${size / 2}`}
            />
          </Svg>
          <View style={styles.ringText}>
            <Text style={[styles.ringPercent, { color: theme.text }]}>{Math.round(Math.min(progress, 1) * 100)}%</Text>
            <Text style={[styles.ringLabel, { color: theme.subtext }]}>{label}</Text>
          </View>
        </View>
        <Text style={[styles.ringHours, { color: theme.text }]}>{hours} / {goal}h</Text>
      </View>
    );
  };

  const dailyProgress = dailyGoal > 0 ? todayHours / dailyGoal : 0;
  const weeklyProgress = weeklyGoal > 0 ? weekHours / weeklyGoal : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={[styles.title, { color: theme.headerText }]}>Goals</Text>
        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>Track your study targets</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Progress Rings */}
        <View style={[styles.ringsCard, { backgroundColor: theme.card }]}>
          <ProgressRing 
            progress={dailyProgress} 
            color={theme.primary} 
            label="Today"
            hours={todayHours}
            goal={dailyGoal}
          />
          <View style={[styles.ringsDivider, { backgroundColor: theme.border }]} />
          <ProgressRing 
            progress={weeklyProgress} 
            color="#4CAF50" 
            label="This Week"
            hours={weekHours}
            goal={weeklyGoal}
          />
        </View>

        {/* Edit Goals */}
        {editMode ? (
          <View style={[styles.editCard, { backgroundColor: theme.card }]}>
            <View style={styles.editHeader}>
              <Ionicons name="create" size={20} color={theme.primary} />
              <Text style={[styles.editTitle, { color: theme.text }]}>Edit Goals</Text>
            </View>
            
            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: theme.subtext }]}>Daily (hours)</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                  keyboardType="numeric"
                  value={tempDaily}
                  onChangeText={setTempDaily}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: theme.subtext }]}>Weekly (hours)</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                  keyboardType="numeric"
                  value={tempWeekly}
                  onChangeText={setTempWeekly}
                />
              </View>
            </View>

            <View style={styles.editButtons}>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.primary }]} onPress={saveGoals}>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: theme.border }]} onPress={() => setEditMode(false)}>
                <Text style={[styles.cancelBtnText, { color: theme.subtext }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={[styles.editBtn, { backgroundColor: theme.card, borderColor: theme.primary }]} onPress={() => {
            setTempDaily(dailyGoal.toString());
            setTempWeekly(weeklyGoal.toString());
            setEditMode(true);
          }}>
            <Ionicons name="create-outline" size={18} color={theme.primary} />
            <Text style={[styles.editBtnText, { color: theme.primary }]}>Edit Goals</Text>
          </TouchableOpacity>
        )}

        {/* Tips */}
        <View style={[styles.tipsCard, { backgroundColor: theme.primary }]}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={20} color="#fff" />
            <Text style={styles.tipsTitle}>Study Tips</Text>
          </View>
          <View style={styles.tipRow}>
            <Ionicons name="checkmark-circle" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.tip}>Use 25-min Pomodoro sessions</Text>
          </View>
          <View style={styles.tipRow}>
            <Ionicons name="checkmark-circle" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.tip}>Take 5-min breaks between sessions</Text>
          </View>
          <View style={styles.tipRow}>
            <Ionicons name="checkmark-circle" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.tip}>Review notes within 24 hours</Text>
          </View>
          <View style={styles.tipRow}>
            <Ionicons name="checkmark-circle" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.tip}>Stay consistent — small daily wins!</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 13, marginTop: 4 },
  content: { padding: 16 },
  ringsCard: { flexDirection: 'row', borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  ringWrapper: { flex: 1, alignItems: 'center' },
  ringContainer: { justifyContent: 'center', alignItems: 'center' },
  ringText: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  ringPercent: { fontSize: 22, fontWeight: 'bold' },
  ringLabel: { fontSize: 12, marginTop: 2 },
  ringHours: { fontSize: 14, fontWeight: '600', marginTop: 8 },
  ringsDivider: { width: 1, marginVertical: 20 },
  editCard: { borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  editHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  editTitle: { fontSize: 18, fontWeight: 'bold' },
  inputRow: { flexDirection: 'row', gap: 12 },
  inputGroup: { flex: 1 },
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 15 },
  editButtons: { flexDirection: 'row', gap: 12, marginTop: 16 },
  saveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, gap: 6 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: 12, borderWidth: 1, justifyContent: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600' },
  editBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, borderWidth: 1.5, marginBottom: 16, gap: 6 },
  editBtnText: { fontSize: 15, fontWeight: '600' },
  tipsCard: { borderRadius: 20, padding: 20, marginBottom: 30 },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  tipsTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  tipRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  tip: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },
});