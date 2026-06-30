import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../storage/theme';

const screenWidth = Dimensions.get('window').width;

export default function StatsScreen() {
  const { theme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    completionRate: 0,
    todayCompleted: 0,
    weekCompleted: 0,
    subjects: {},
    weeklyData: [0, 0, 0, 0, 0, 0, 0],
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const saved = await AsyncStorage.getItem('tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        setTasks(parsed);
        calculateStats(parsed);
      }
    } catch (e) { console.log(e); }
  };

  const calculateStats = (taskList) => {
    const total = taskList.length;
    const completed = taskList.filter(t => t.done).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const today = new Date().toDateString();
    const todayCompleted = taskList.filter(t => t.done && new Date(t.date).toDateString() === today).length;

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekCompleted = taskList.filter(t => t.done && new Date(t.date) >= weekAgo).length;

    const weeklyData = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toDateString();
      weeklyData[i] = taskList.filter(t => t.done && new Date(t.date).toDateString() === dateStr).length;
    }

    const subjects = {};
    taskList.forEach(t => {
      if (!subjects[t.subject]) {
        subjects[t.subject] = { total: 0, completed: 0 };
      }
      subjects[t.subject].total += 1;
      if (t.done) subjects[t.subject].completed += 1;
    });

    setStats({ total, completed, pending, completionRate, todayCompleted, weekCompleted, subjects, weeklyData });
  };

  const getStreak = () => {
    const dates = [...new Set(tasks.filter(t => t.done).map(t => new Date(t.date).toDateString()))].sort();
    if (dates.length === 0) return 0;
    let streak = 1;
    let maxStreak = 1;
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);
      const diff = (curr - prev) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        streak++;
        maxStreak = Math.max(maxStreak, streak);
      } else if (diff > 1) {
        streak = 1;
      }
    }
    return maxStreak;
  };

  const getDayLabels = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date().getDay();
    const labels = [];
    for (let i = 0; i < 7; i++) {
      labels.push(days[(today - 6 + i + 7) % 7]);
    }
    return labels;
  };

  const getSubjectPieData = () => {
    const colors = ['#6C63FF', '#4CAF50', '#FF9800', '#2196F3', '#E91E63', '#9C27B0', '#00BCD4'];
    return Object.entries(stats.subjects).map(([subject, data], index) => ({
      name: subject.length > 8 ? subject.substring(0, 8) + '..' : subject,
      population: data.total,
      color: colors[index % colors.length],
      legendFontColor: theme.text,
      legendFontSize: 12,
    }));
  };

  const chartConfig = {
    backgroundColor: theme.card,
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: { r: '4', strokeWidth: '2', stroke: '#6C63FF' },
  };

  const subjectEntries = Object.entries(stats.subjects).sort((a, b) => b[1].total - a[1].total);

  const StatCard = ({ icon, iconColor, label, value, subvalue }) => (
    <View style={[styles.statCard, { backgroundColor: theme.card }]}>
      <View style={[styles.iconBox, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.subtext }]}>{label}</Text>
      {subvalue && <Text style={[styles.statSub, { color: theme.subtext }]}>{subvalue}</Text>}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={[styles.title, { color: theme.headerText }]}>Statistics</Text>
        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>Your study analytics</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Overview Cards */}
        <View style={styles.overviewRow}>
          <StatCard icon="list" iconColor={theme.primary} label="Total" value={stats.total} />
          <StatCard icon="checkmark-circle" iconColor="#4CAF50" label="Done" value={stats.completed} />
        </View>
        <View style={styles.overviewRow}>
          <StatCard icon="time" iconColor="#FF9800" label="Pending" value={stats.pending} />
          <StatCard icon="trending-up" iconColor="#2196F3" label="Rate" value={`${stats.completionRate}%`} />
        </View>

        {/* Weekly Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bar-chart" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Weekly Activity</Text>
          </View>
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            {stats.weeklyData.every(v => v === 0) ? (
              <View style={styles.emptyChart}>
                <Ionicons name="analytics-outline" size={48} color={theme.border} />
                <Text style={[styles.emptyChartText, { color: theme.subtext }]}>Complete tasks to see your chart</Text>
              </View>
            ) : (
              <BarChart
                data={{ labels: getDayLabels(), datasets: [{ data: stats.weeklyData }] }}
                width={screenWidth - 64}
                height={180}
                chartConfig={chartConfig}
                style={styles.chart}
                showValuesOnTopOfBars
                fromZero
              />
            )}
          </View>
        </View>

        {/* Subject Pie Chart */}
        {Object.keys(stats.subjects).length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="pie-chart" size={20} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>By Subject</Text>
            </View>
            <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
              <PieChart
                data={getSubjectPieData()}
                width={screenWidth - 64}
                height={180}
                chartConfig={chartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                style={styles.chart}
              />
            </View>
          </View>
        )}

        {/* Activity Stats */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="flame" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Activity</Text>
          </View>
          <View style={[styles.activityCard, { backgroundColor: theme.card }]}>
            <View style={styles.activityItem}>
              <Ionicons name="flame" size={24} color={theme.warning} />
              <Text style={[styles.activityNumber, { color: theme.text }]}>{getStreak()}</Text>
              <Text style={[styles.activityLabel, { color: theme.subtext }]}>Day Streak</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.activityItem}>
              <Ionicons name="checkmark-done" size={24} color={theme.primary} />
              <Text style={[styles.activityNumber, { color: theme.text }]}>{stats.todayCompleted}</Text>
              <Text style={[styles.activityLabel, { color: theme.subtext }]}>Today</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.activityItem}>
              <Ionicons name="calendar" size={24} color="#4CAF50" />
              <Text style={[styles.activityNumber, { color: theme.text }]}>{stats.weekCompleted}</Text>
              <Text style={[styles.activityLabel, { color: theme.subtext }]}>This Week</Text>
            </View>
          </View>
        </View>

        {/* Subject Progress */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="book" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Subject Progress</Text>
          </View>
          {subjectEntries.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
              <Ionicons name="library-outline" size={48} color={theme.border} />
              <Text style={[styles.emptyText, { color: theme.subtext }]}>Add tasks to see progress</Text>
            </View>
          ) : (
            subjectEntries.map(([subject, data]) => (
              <View key={subject} style={[styles.subjectCard, { backgroundColor: theme.card }]}>
                <View style={styles.subjectHeader}>
                  <Text style={[styles.subjectName, { color: theme.text }]}>{subject}</Text>
                  <Text style={[styles.subjectCount, { color: theme.subtext }]}>{data.completed}/{data.total}</Text>
                </View>
                <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
                  <View style={[styles.progressFill, { width: `${data.total > 0 ? (data.completed / data.total) * 100 : 0}%`, backgroundColor: theme.primary }]} />
                </View>
              </View>
            ))
          )}
        </View>

        {/* Motivation */}
        <View style={[styles.motivationCard, { backgroundColor: theme.primary }]}>
          <Ionicons name="trophy" size={32} color="#fff" />
          <Text style={styles.motivationText}>
            {stats.completionRate >= 80 ? "Amazing work! Keep it up!" :
             stats.completionRate >= 50 ? "Good progress! You're doing great!" :
             stats.completionRate > 0 ? "Every task counts. Keep going!" :
             "Start adding tasks to see your progress!"}
          </Text>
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
  overviewRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { fontSize: 12, marginTop: 2 },
  statSub: { fontSize: 11, marginTop: 2 },
  section: { marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  chartCard: { borderRadius: 16, padding: 12, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  chart: { borderRadius: 16, marginVertical: 8 },
  emptyChart: { alignItems: 'center', paddingVertical: 40 },
  emptyChartText: { marginTop: 12, fontSize: 14 },
  activityCard: { flexDirection: 'row', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  activityItem: { flex: 1, alignItems: 'center' },
  activityNumber: { fontSize: 22, fontWeight: 'bold', marginTop: 8 },
  activityLabel: { fontSize: 12, marginTop: 4 },
  divider: { width: 1, marginVertical: 8 },
  emptyCard: { alignItems: 'center', paddingVertical: 40, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  emptyText: { marginTop: 12, fontSize: 14 },
  subjectCard: { borderRadius: 12, padding: 16, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  subjectHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  subjectName: { fontSize: 15, fontWeight: '600' },
  subjectCount: { fontSize: 14 },
  progressBar: { height: 8, borderRadius: 4 },
  progressFill: { height: 8, borderRadius: 4 },
  motivationCard: { borderRadius: 16, padding: 24, marginBottom: 30, alignItems: 'center' },
  motivationText: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center', marginTop: 12 },
});