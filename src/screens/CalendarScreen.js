import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../storage/theme';

export default function CalendarScreen() {
  const { theme } = useTheme();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tasks, setTasks] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [taskSubject, setTaskSubject] = useState('');

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    try {
      const saved = await AsyncStorage.getItem('tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        setTasks(parsed);
        updateMarkedDates(parsed);
      }
    } catch (e) { console.log(e); }
  };

  const updateMarkedDates = (taskList) => {
    const marks = {};
    taskList.forEach(task => {
      const date = task.date.split('T')[0];
      if (!marks[date]) {
        marks[date] = { dots: [], selectedColor: theme.primary };
      }
      marks[date].dots.push({
        color: task.done ? '#4CAF50' : theme.primary,
        key: task.id,
      });
    });
    setMarkedDates(marks);
  };

  const saveTasks = async (newTasks) => {
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
      setTasks(newTasks);
      updateMarkedDates(newTasks);
    } catch (e) { console.log(e); }
  };

  const addTask = () => {
    if (!taskName || !taskSubject) return;
    const newTask = {
      id: Date.now().toString(),
      name: taskName,
      subject: taskSubject,
      priority: 'medium',
      done: false,
      date: new Date(selectedDate).toISOString(),
    };
    const updated = [...tasks, newTask];
    saveTasks(updated);
    setTaskName('');
    setTaskSubject('');
    setModalVisible(false);
  };

  const toggleTask = (id) => {
    const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    saveTasks(updated);
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(t => t.id !== id);
    saveTasks(updated);
  };

  const dayTasks = tasks.filter(t => t.date.split('T')[0] === selectedDate);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const getPriorityColor = (p) => {
    switch(p) {
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#FF9800';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={[styles.title, { color: theme.headerText }]}>Calendar</Text>
        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.7)' }]}>
          Plan your study schedule
        </Text>
      </View>

      <View style={[styles.calendarCard, { backgroundColor: theme.card }]}>
        <Calendar
          onDayPress={(day) => setSelectedDate(day.dateString)}
          markedDates={{
            ...markedDates,
            [selectedDate]: { 
              ...(markedDates[selectedDate] || {}),
              selected: true, 
              selectedColor: theme.primary,
              selectedTextColor: '#fff',
            },
          }}
          markingType="multi-dot"
          theme={{
            backgroundColor: theme.card,
            calendarBackground: theme.card,
            textSectionTitleColor: theme.text,
            selectedDayBackgroundColor: theme.primary,
            selectedDayTextColor: '#fff',
            todayTextColor: theme.primary,
            dayTextColor: theme.text,
            textDisabledColor: theme.border,
            dotColor: theme.primary,
            monthTextColor: theme.text,
            textMonthFontWeight: 'bold',
            textMonthFontSize: 16,
            arrowColor: theme.primary,
          }}
          style={styles.calendar}
        />
      </View>

      <View style={styles.daySection}>
        <View style={styles.dayHeader}>
          <View style={styles.dayTitleRow}>
            <Ionicons name="calendar-outline" size={18} color={theme.primary} />
            <Text style={[styles.dayTitle, { color: theme.text }]}>{formatDate(selectedDate)}</Text>
          </View>
          <TouchableOpacity style={[styles.addBtnSmall, { backgroundColor: theme.primary }]} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.addBtnSmallText}>Add</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
          {dayTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-clear-outline" size={48} color={theme.border} />
              <Text style={[styles.empty, { color: theme.subtext }]}>No tasks for this day</Text>
            </View>
          ) : (
            dayTasks.map(task => (
              <View key={task.id} style={[styles.taskCard, { backgroundColor: theme.card }]}>
                <TouchableOpacity onPress={() => toggleTask(task.id)} style={styles.checkbox}>
                  <Ionicons 
                    name={task.done ? 'checkbox' : 'square-outline'} 
                    size={22} 
                    color={task.done ? '#4CAF50' : theme.border} 
                  />
                </TouchableOpacity>
                <View style={styles.taskContent}>
                  <Text style={[styles.taskName, { color: theme.text }, task.done && styles.strikethrough]}>{task.name}</Text>
                  <View style={styles.taskMeta}>
                    <Text style={[styles.taskSubject, { color: theme.subtext }]}>{task.subject}</Text>
                    <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(task.priority) }]} />
                  </View>
                </View>
                <TouchableOpacity onPress={() => deleteTask(task.id)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={18} color={theme.danger} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Add Task</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.subtext} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Task Name</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              placeholder="What to study?"
              placeholderTextColor={theme.subtext}
              value={taskName}
              onChangeText={setTaskName}
            />
            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Subject</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              placeholder="e.g. Mathematics"
              placeholderTextColor={theme.subtext}
              value={taskSubject}
              onChangeText={setTaskSubject}
            />
            <TouchableOpacity style={[styles.submitBtn, { backgroundColor: theme.primary }]} onPress={addTask}>
              <Text style={styles.submitBtnText}>Create Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 13, marginTop: 4 },
  calendarCard: { marginHorizontal: 16, borderRadius: 20, padding: 8, marginTop: 8, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  calendar: { borderRadius: 16 },
  daySection: { flex: 1, padding: 16 },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  dayTitleRow: { flexDirection: 'row', alignItems: 'center' },
  dayTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  addBtnSmall: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  addBtnSmallText: { color: '#fff', fontWeight: '600', fontSize: 13, marginLeft: 4 },
  taskList: { flex: 1 },
  emptyState: { alignItems: 'center', marginTop: 40 },
  empty: { marginTop: 12, fontSize: 14 },
  taskCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  checkbox: { marginRight: 12 },
  taskContent: { flex: 1 },
  taskName: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  taskMeta: { flexDirection: 'row', alignItems: 'center' },
  taskSubject: { fontSize: 12 },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 8 },
  strikethrough: { textDecorationLine: 'line-through', opacity: 0.5 },
  deleteBtn: { padding: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 8 },
  submitBtn: { borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});