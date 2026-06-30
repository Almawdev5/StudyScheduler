import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../storage/theme';

export default function HomeScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState('medium');
  const [editingTask, setEditingTask] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    try {
      const saved = await AsyncStorage.getItem('tasks');
      if (saved) setTasks(JSON.parse(saved));
    } catch (e) { console.log(e); }
  };

  const saveTasks = async (newTasks) => {
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
    } catch (e) { console.log(e); }
  };

  const addTask = () => {
    if (!taskName || !subject) return;
    const newTask = {
      id: Date.now().toString(),
      name: taskName,
      subject: subject,
      priority: priority,
      done: false,
      date: new Date().toISOString(),
    };
    const updated = [newTask, ...tasks];
    setTasks(updated);
    saveTasks(updated);
    resetForm();
    setModalVisible(false);
  };

  const updateTask = () => {
    if (!taskName || !subject || !editingTask) return;
    const updated = tasks.map(t => 
      t.id === editingTask.id 
        ? { ...t, name: taskName, subject: subject, priority: priority }
        : t
    );
    setTasks(updated);
    saveTasks(updated);
    resetForm();
    setEditModalVisible(false);
    setEditingTask(null);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskName(task.name);
    setSubject(task.subject);
    setPriority(task.priority || 'medium');
    setEditModalVisible(true);
  };

  const resetForm = () => {
    setTaskName('');
    setSubject('');
    setPriority('medium');
    setEditingTask(null);
  };

  const toggleTask = (id) => {
    const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    setTasks(updated);
    saveTasks(updated);
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveTasks(updated);
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'all' || t.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const todayTasks = tasks.filter(t => new Date(t.date).toDateString() === new Date().toDateString());
  const doneTasks = todayTasks.filter(t => t.done).length;

  const getPriorityColor = (p) => {
    switch(p) {
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#FF9800';
    }
  };

  const getPriorityLabel = (p) => {
    switch(p) {
      case 'high': return 'High';
      case 'medium': return 'Medium';
      case 'low': return 'Low';
      default: return 'Medium';
    }
  };

  const PriorityButton = ({ label, value, icon }) => (
    <TouchableOpacity 
      style={[
        styles.priorityBtn, 
        priority === value && { 
          backgroundColor: getPriorityColor(value), 
          borderColor: getPriorityColor(value) 
        }
      ]}
      onPress={() => setPriority(value)}
    >
      <Ionicons name={icon} size={16} color={priority === value ? '#fff' : getPriorityColor(value)} />
      <Text style={[styles.priorityText, priority === value && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );

  const PriorityBadge = ({ priority }) => (
    <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(priority) + '20' }]}>
      <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(priority) }]} />
      <Text style={[styles.priorityBadgeText, { color: getPriorityColor(priority) }]}>
        {getPriorityLabel(priority)}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { color: theme.headerText }]}>Hello, Student!</Text>
            <Text style={[styles.date, { color: 'rgba(255,255,255,0.7)' }]}>{today}</Text>
          </View>
          <TouchableOpacity style={styles.themeBtn} onPress={toggleTheme}>
            <Ionicons name={isDark ? 'sunny' : 'moon'} size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressLabel, { color: 'rgba(255,255,255,0.8)' }]}>Today's Progress</Text>
            <Text style={[styles.progressValue, { color: '#fff' }]}>
              {Math.round((doneTasks / (todayTasks.length || 1)) * 100)}%
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <View style={[styles.progressFill, { width: `${todayTasks.length ? (doneTasks / todayTasks.length) * 100 : 0}%` }]} />
          </View>
          <Text style={[styles.progressText, { color: 'rgba(255,255,255,0.6)' }]}>
            {doneTasks} of {todayTasks.length} tasks completed
          </Text>
        </View>

        <View style={styles.searchSection}>
          <View style={[styles.searchBox, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Ionicons name="search" size={18} color="rgba(255,255,255,0.7)" />
            <TextInput
              style={[styles.searchInput, { color: '#fff' }]}
              placeholder="Search tasks..."
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery !== '' && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {[
            { key: 'all', label: 'All', icon: 'apps' },
            { key: 'high', label: 'High', icon: 'flag' },
            { key: 'medium', label: 'Medium', icon: 'flag-outline' },
            { key: 'low', label: 'Low', icon: 'flag-outline' },
          ].map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.filterChip,
                filterPriority === item.key && { backgroundColor: '#fff' }
              ]}
              onPress={() => setFilterPriority(item.key)}
            >
              <Ionicons 
                name={item.icon} 
                size={14} 
                color={filterPriority === item.key ? '#6C63FF' : '#fff'} 
              />
              <Text style={[
                styles.filterChipText,
                { color: filterPriority === item.key ? '#6C63FF' : '#fff' }
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {filteredTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="clipboard-outline" size={64} color={theme.border} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No tasks found</Text>
            <Text style={[styles.emptySub, { color: theme.subtext }]}>
              {searchQuery ? 'Try a different search' : 'Tap + to add your first task'}
            </Text>
          </View>
        ) : (
          filteredTasks.map((task, index) => (
            <View key={task.id} style={[
              styles.taskCard, 
              { backgroundColor: theme.card },
              task.done && styles.taskDone
            ]}>
              <TouchableOpacity onPress={() => toggleTask(task.id)} style={styles.checkbox}>
                <Ionicons 
                  name={task.done ? 'checkbox' : 'square-outline'} 
                  size={24} 
                  color={task.done ? '#4CAF50' : theme.border} 
                />
              </TouchableOpacity>
              
              <View style={styles.taskContent}>
                <Text style={[
                  styles.taskName, 
                  { color: theme.text },
                  task.done && styles.strikethrough
                ]}>
                  {task.name}
                </Text>
                <View style={styles.taskMeta}>
                  <Text style={[styles.taskSubject, { color: theme.subtext }]}>{task.subject}</Text>
                  <PriorityBadge priority={task.priority} />
                </View>
              </View>

              <View style={styles.taskActions}>
                <TouchableOpacity onPress={() => openEditModal(task)} style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={20} color={theme.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteTask(task.id)} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={20} color={theme.danger} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: theme.primary }]} 
        onPress={() => { resetForm(); setModalVisible(true); }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Task Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>New Task</Text>
              <TouchableOpacity onPress={() => { resetForm(); setModalVisible(false); }}>
                <Ionicons name="close" size={24} color={theme.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Task Name</Text>
            <TextInput 
              style={[styles.input, { borderColor: theme.border, color: theme.text }]} 
              placeholder="What do you need to study?"
              placeholderTextColor={theme.subtext}
              value={taskName} 
              onChangeText={setTaskName} 
            />

            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Subject</Text>
            <TextInput 
              style={[styles.input, { borderColor: theme.border, color: theme.text }]} 
              placeholder="e.g. Mathematics, History"
              placeholderTextColor={theme.subtext}
              value={subject} 
              onChangeText={setSubject} 
            />

            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Priority</Text>
            <View style={styles.priorityRow}>
              <PriorityButton label="High" value="high" icon="flag" />
              <PriorityButton label="Medium" value="medium" icon="flag-outline" />
              <PriorityButton label="Low" value="low" icon="flag-outline" />
            </View>

            <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={addTask}>
              <Text style={styles.addBtnText}>Create Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Task Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Edit Task</Text>
              <TouchableOpacity onPress={() => { resetForm(); setEditModalVisible(false); }}>
                <Ionicons name="close" size={24} color={theme.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Task Name</Text>
            <TextInput 
              style={[styles.input, { borderColor: theme.border, color: theme.text }]} 
              placeholder="Task name"
              placeholderTextColor={theme.subtext}
              value={taskName} 
              onChangeText={setTaskName} 
            />

            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Subject</Text>
            <TextInput 
              style={[styles.input, { borderColor: theme.border, color: theme.text }]} 
              placeholder="Subject"
              placeholderTextColor={theme.subtext}
              value={subject} 
              onChangeText={setSubject} 
            />

            <Text style={[styles.inputLabel, { color: theme.subtext }]}>Priority</Text>
            <View style={styles.priorityRow}>
              <PriorityButton label="High" value="high" icon="flag" />
              <PriorityButton label="Medium" value="medium" icon="flag-outline" />
              <PriorityButton label="Low" value="low" icon="flag-outline" />
            </View>

            <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={updateTask}>
              <Text style={styles.addBtnText}>Save Changes</Text>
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
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: 24, fontWeight: 'bold' },
  date: { fontSize: 13, marginTop: 4 },
  themeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  progressSection: { marginBottom: 16 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  progressLabel: { fontSize: 13, fontWeight: '600' },
  progressValue: { fontSize: 20, fontWeight: 'bold' },
  progressBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: '#fff', borderRadius: 3 },
  progressText: { fontSize: 12, marginTop: 6 },
  searchSection: { marginBottom: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 12, height: 44 },
  searchInput: { flex: 1, fontSize: 15, marginLeft: 8, height: 44 },
  filterScroll: { flexDirection: 'row' },
  filterChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8, backgroundColor: 'rgba(255,255,255,0.15)' },
  filterChipText: { fontSize: 13, fontWeight: '600', marginLeft: 6 },
  body: { flex: 1, padding: 16 },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 16 },
  emptySub: { fontSize: 14, marginTop: 8 },
  taskCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  taskDone: { opacity: 0.6 },
  checkbox: { marginRight: 12 },
  taskContent: { flex: 1 },
  taskName: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  taskMeta: { flexDirection: 'row', alignItems: 'center' },
  taskSubject: { fontSize: 13 },
  strikethrough: { textDecorationLine: 'line-through', opacity: 0.5 },
  priorityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginLeft: 8 },
  priorityDot: { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
  priorityBadgeText: { fontSize: 11, fontWeight: '600' },
  taskActions: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: { padding: 8, marginLeft: 4 },
  fab: { position: 'absolute', right: 20, bottom: 30, width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 8 },
  priorityRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  priorityBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', gap: 6 },
  priorityText: { fontSize: 13, fontWeight: '600' },
  addBtn: { borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});