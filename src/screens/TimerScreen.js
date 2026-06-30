import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../storage/theme';

const FOCUS_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

export default function TimerScreen() {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('focus');
  const [sessions, setSessions] = useState(0);
  const progressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let interval;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      if (mode === 'focus') {
        setSessions(s => s + 1);
        saveSession();
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    const totalTime = mode === 'focus' ? FOCUS_TIME : BREAK_TIME;
    Animated.timing(progressAnim, {
      toValue: timeLeft / totalTime,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, mode]);

  const saveSession = async () => {
    try {
      const saved = await AsyncStorage.getItem('studySessions');
      const sessions = saved ? JSON.parse(saved) : [];
      const newSession = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        duration: FOCUS_TIME,
        mode: 'pomodoro',
      };
      sessions.push(newSession);
      await AsyncStorage.setItem('studySessions', JSON.stringify(sessions));
    } catch (e) { console.log(e); }
  };

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'focus' ? FOCUS_TIME : BREAK_TIME);
    progressAnim.setValue(1);
  };

  const switchMode = () => {
    const newMode = mode === 'focus' ? 'break' : 'focus';
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(newMode === 'focus' ? FOCUS_TIME : BREAK_TIME);
    progressAnim.setValue(1);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = mode === 'focus' ? FOCUS_TIME : BREAK_TIME;
  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const getModeIcon = () => mode === 'focus' ? 'brain' : 'cafe';
  const getModeLabel = () => mode === 'focus' ? 'Focus Time' : 'Break Time';
  const getModeSubtext = () => mode === 'focus' ? 'Stay concentrated' : 'Recharge your mind';

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={[styles.title, { color: theme.headerText }]}>Timer</Text>
        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>Pomodoro Technique</Text>
      </View>

      <View style={styles.content}>
        {/* Mode Toggle */}
        <View style={[styles.modeCard, { backgroundColor: theme.card }]}>
          <TouchableOpacity 
            style={[styles.modeBtn, mode === 'focus' && { backgroundColor: theme.primary }]}
            onPress={() => { setMode('focus'); setTimeLeft(FOCUS_TIME); setIsRunning(false); }}
          >
            <Ionicons name="brain" size={18} color={mode === 'focus' ? '#fff' : theme.subtext} />
            <Text style={[styles.modeText, { color: mode === 'focus' ? '#fff' : theme.subtext }]}>Focus</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.modeBtn, mode === 'break' && { backgroundColor: '#4CAF50' }]}
            onPress={() => { setMode('break'); setTimeLeft(BREAK_TIME); setIsRunning(false); }}
          >
            <Ionicons name="cafe" size={18} color={mode === 'break' ? '#fff' : theme.subtext} />
            <Text style={[styles.modeText, { color: mode === 'break' ? '#fff' : theme.subtext }]}>Break</Text>
          </TouchableOpacity>
        </View>

        {/* Timer Circle */}
        <View style={[styles.timerCard, { backgroundColor: theme.card }]}>
          <View style={styles.timerHeader}>
            <Ionicons name={getModeIcon()} size={24} color={mode === 'focus' ? theme.primary : '#4CAF50'} />
            <Text style={[styles.timerLabel, { color: theme.text }]}>{getModeLabel()}</Text>
          </View>
          
          <View style={styles.timerCircle}>
            <Animated.View style={[styles.progressRing, { width: progressWidth, backgroundColor: mode === 'focus' ? theme.primary : '#4CAF50' }]} />
            <Text style={[styles.timerText, { color: theme.text }]}>{formatTime(timeLeft)}</Text>
            <Text style={[styles.timerSubtext, { color: theme.subtext }]}>{getModeSubtext()}</Text>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity 
              style={[styles.mainBtn, { backgroundColor: isRunning ? theme.warning : mode === 'focus' ? theme.primary : '#4CAF50' }]}
              onPress={toggleTimer}
            >
              <Ionicons name={isRunning ? 'pause' : 'play'} size={20} color="#fff" />
              <Text style={styles.mainBtnText}>{isRunning ? 'Pause' : 'Start'}</Text>
            </TouchableOpacity>

            <View style={styles.secondaryControls}>
              <TouchableOpacity style={[styles.secondaryBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={resetTimer}>
                <Ionicons name="refresh" size={18} color={theme.subtext} />
                <Text style={[styles.secondaryBtnText, { color: theme.subtext }]}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.secondaryBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={switchMode}>
                <Ionicons name="swap-horizontal" size={18} color={theme.subtext} />
                <Text style={[styles.secondaryBtnText, { color: theme.subtext }]}>Switch</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsCard, { backgroundColor: theme.card }]}>
          <View style={styles.statItem}>
            <Ionicons name="flame" size={24} color={theme.warning} />
            <Text style={[styles.statNumber, { color: theme.text }]}>{sessions}</Text>
            <Text style={[styles.statLabel, { color: theme.subtext }]}>Sessions</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Ionicons name="time" size={24} color={theme.primary} />
            <Text style={[styles.statNumber, { color: theme.text }]}>{Math.round(sessions * 25 / 60 * 10) / 10}</Text>
            <Text style={[styles.statLabel, { color: theme.subtext }]}>Hours</Text>
          </View>
        </View>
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
  modeCard: { flexDirection: 'row', borderRadius: 16, padding: 4, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  modeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 6 },
  modeText: { fontSize: 14, fontWeight: '600' },
  timerCard: { borderRadius: 20, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  timerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 8 },
  timerLabel: { fontSize: 16, fontWeight: 'bold' },
  timerCircle: { width: 220, height: 220, borderRadius: 110, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', borderWidth: 4, borderColor: '#E0E0E0' },
  progressRing: { position: 'absolute', bottom: 0, height: '100%', opacity: 0.15 },
  timerText: { fontSize: 52, fontWeight: 'bold', zIndex: 1 },
  timerSubtext: { fontSize: 13, marginTop: 4, zIndex: 1 },
  controls: { width: '100%', marginTop: 24 },
  mainBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14, gap: 8, marginBottom: 12 },
  mainBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  secondaryControls: { flexDirection: 'row', gap: 12 },
  secondaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1, gap: 6 },
  secondaryBtnText: { fontSize: 14, fontWeight: '600' },
  statsCard: { flexDirection: 'row', borderRadius: 16, padding: 20, marginTop: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', marginTop: 8 },
  statLabel: { fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, marginVertical: 8 },
});