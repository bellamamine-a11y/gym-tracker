import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  Switch,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';

const STORAGE_KEY = '@gym_tracker_sessions';
const DARK_MODE_KEY = '@gym_tracker_dark_mode';

const todayString = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const THEME = {
  light: {
    bg: '#f5f5f5',
    card: '#fff',
    text: '#000',
    subText: '#666',
    inputBg: '#fff',
    inputBorder: '#ddd',
    label: '#555',
    accent: '#2196F3',
    accentLight: '#e3f2fd',
    delete: '#d32f2f',
    chartBg: '#fff',
    chartLine: '219, 150, 243',
    chartLabel: '0, 0, 0',
    notes: '#444',
    statusBar: 'dark',
  },
  dark: {
    bg: '#121212',
    card: '#1e1e1e',
    text: '#e0e0e0',
    subText: '#aaa',
    inputBg: '#2c2c2c',
    inputBorder: '#444',
    label: '#999',
    accent: '#64b5f6',
    accentLight: '#1a237e',
    delete: '#ef5350',
    chartBg: '#1e1e1e',
    chartLine: '100, 181, 246',
    chartLabel: '255, 255, 255',
    notes: '#aaa',
    statusBar: 'light',
  },
};

export default function App() {
  const [screen, setScreen] = useState('home');
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [sessionDate, setSessionDate] = useState(todayString());
  const [sessionNotes, setSessionNotes] = useState('');
  const [exercises, setExercises] = useState([]);
  const [currentExerciseName, setCurrentExerciseName] = useState('');
  const [currentSets, setCurrentSets] = useState([]);
  const [currentWeight, setCurrentWeight] = useState('');
  const [currentReps, setCurrentReps] = useState('');
  const [currentSetCount, setCurrentSetCount] = useState('');

  const [progressExercise, setProgressExercise] = useState(null);

  const colors = isDarkMode ? THEME.dark : THEME.light;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveSessions();
  }, [sessions]);

  useEffect(() => {
    AsyncStorage.setItem(DARK_MODE_KEY, JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const loadData = async () => {
    try {
      const [sessData, darkData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(DARK_MODE_KEY),
      ]);
      if (sessData) setSessions(JSON.parse(sessData));
      if (darkData) setIsDarkMode(JSON.parse(darkData));
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const saveSessions = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save sessions', e);
    }
  };

  const resetAddForm = () => {
    setSessionDate(todayString());
    setSessionNotes('');
    setExercises([]);
    setCurrentExerciseName('');
    setCurrentSets([]);
    setCurrentWeight('');
    setCurrentReps('');
    setCurrentSetCount('');
  };

  const addSetToCurrentExercise = () => {
    if (!currentWeight || !currentReps) return;
    const count = parseInt(currentSetCount, 10) || 1;
    const newSets = [];
    for (let i = 0; i < count; i++) {
      newSets.push({
        id: Date.now().toString() + '_' + i,
        weight: parseFloat(currentWeight),
        reps: parseInt(currentReps, 10),
      });
    }
    setCurrentSets([...currentSets, ...newSets]);
    setCurrentWeight('');
    setCurrentReps('');
    setCurrentSetCount('');
  };

  const removeCurrentSet = (id) => {
    setCurrentSets(currentSets.filter((s) => s.id !== id));
  };

  const saveCurrentExercise = () => {
    if (!currentExerciseName.trim() || currentSets.length === 0) return;
    setExercises([
      ...exercises,
      {
        id: Date.now().toString(),
        name: currentExerciseName.trim(),
        sets: currentSets,
      },
    ]);
    setCurrentExerciseName('');
    setCurrentSets([]);
  };

  const saveSession = () => {
    if (exercises.length === 0) return;
    const newSession = {
      id: Date.now().toString(),
      date: sessionDate,
      notes: sessionNotes.trim(),
      exercises,
    };
    setSessions([newSession, ...sessions]);
    resetAddForm();
    setScreen('home');
  };

  const deleteSession = (id) => {
    setSessions(sessions.filter((s) => s.id !== id));
    if (selectedSessionId === id) {
      setSelectedSessionId(null);
      setScreen('home');
    }
  };

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);

  const allExerciseNames = Array.from(
    new Set(sessions.flatMap((s) => s.exercises.map((e) => e.name)))
  ).sort();

  const buildProgressData = (exerciseName) => {
    const points = sessions
      .slice()
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((session) => {
        const ex = session.exercises.find((e) => e.name === exerciseName);
        if (!ex || ex.sets.length === 0) return null;
        const maxWeight = Math.max(...ex.sets.map((set) => set.weight));
        return { date: session.date, label: formatDate(session.date), value: maxWeight };
      })
      .filter(Boolean);
    return {
      labels: points.map((p) => p.label),
      data: points.map((p) => p.value),
      points,
    };
  };

  const renderHome = () => (
    <View style={[s.flex, { backgroundColor: colors.bg }]}>
      <View style={s.headerRow}>
        <Switch
          value={isDarkMode}
          onValueChange={setIsDarkMode}
          trackColor={{ false: '#ccc', true: colors.accent }}
          thumbColor={isDarkMode ? '#e0e0e0' : '#fff'}
        />
        <Text style={[s.header, { color: colors.text }]}>Gym Sessions</Text>
        <View style={{ width: 36 }} />
      </View>
      <View style={s.buttonRow}>
        <Button title="+ New Session" onPress={() => { resetAddForm(); setScreen('addSession'); }} />
        <View style={{ width: 12 }} />
        <Button title="Progress" onPress={() => setScreen('progress')} />
      </View>
      <FlatList
        data={sessions.slice().sort((a, b) => new Date(b.date) - new Date(a.date))}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[s.card, { backgroundColor: colors.card }]}
            onPress={() => { setSelectedSessionId(item.id); setScreen('sessionDetail'); }}
          >
            <View style={s.cardRow}>
              <Text style={[s.cardDate, { color: colors.text }]}>{formatDate(item.date)}</Text>
              <TouchableOpacity onPress={() => deleteSession(item.id)}>
                <Text style={{ color: colors.delete, fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={[s.cardSub, { color: colors.subText }]}>
              {item.exercises.length} exercise{item.exercises.length === 1 ? '' : 's'}
              {item.notes ? ' · ' + item.notes : ''}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={[s.empty, { color: colors.subText }]}>No sessions yet. Tap "New Session" to start.</Text>
        }
      />
    </View>
  );

  const renderAddSession = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[s.flex, { backgroundColor: colors.bg }]}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[s.header, { color: colors.text }]}>New Session</Text>

        <Text style={[s.label, { color: colors.label }]}>Date (YYYY-MM-DD)</Text>
        <TextInput
          style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
          value={sessionDate}
          onChangeText={setSessionDate}
          placeholder="2026-07-30"
          placeholderTextColor={colors.subText}
        />

        <Text style={[s.subHeader, { color: colors.text }]}>Exercises</Text>
        {exercises.map((ex) => (
          <View key={ex.id} style={[s.exerciseBlock, { backgroundColor: colors.card, borderLeftColor: colors.accent }]}>
            <Text style={[s.exerciseName, { color: colors.text }]}>{ex.name}</Text>
            {ex.sets.map((set, idx) => (
              <Text key={set.id} style={[s.setText, { color: colors.subText }]}>
                Set {idx + 1}: {set.weight} kg × {set.reps} reps
              </Text>
            ))}
          </View>
        ))}

        <View style={[s.addExerciseBox, { backgroundColor: colors.accentLight }]}>
          <Text style={[s.label, { color: colors.label }]}>Add Exercise</Text>
          <TextInput
            style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
            value={currentExerciseName}
            onChangeText={setCurrentExerciseName}
            placeholder="Exercise name (e.g. Squat)"
            placeholderTextColor={colors.subText}
          />

          {currentSets.map((set, idx) => (
            <View key={set.id} style={s.setRow}>
              <Text style={[s.setText, { color: colors.subText }]}>Set {idx + 1}: {set.weight} kg × {set.reps} reps</Text>
              <TouchableOpacity onPress={() => removeCurrentSet(set.id)}>
                <Text style={{ color: colors.delete, fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}

          <View style={s.inlineRow}>
            <TextInput
              style={[s.input, s.smallInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
              value={currentSetCount}
              onChangeText={setCurrentSetCount}
              placeholder="sets"
              placeholderTextColor={colors.subText}
              keyboardType="numeric"
            />
            <Text style={[s.x, { color: colors.text }]}>×</Text>
            <TextInput
              style={[s.input, s.smallInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
              value={currentWeight}
              onChangeText={setCurrentWeight}
              placeholder="kg"
              placeholderTextColor={colors.subText}
              keyboardType="numeric"
            />
            <Text style={[s.x, { color: colors.text }]}>×</Text>
            <TextInput
              style={[s.input, s.smallInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
              value={currentReps}
              onChangeText={setCurrentReps}
              placeholder="reps"
              placeholderTextColor={colors.subText}
              keyboardType="numeric"
            />
            <View style={s.inlineButton}>
              <Button title="Add" onPress={addSetToCurrentExercise} />
            </View>
          </View>

          <View style={s.saveExerciseBtn}>
            <Button
              title="Save Exercise"
              onPress={saveCurrentExercise}
              disabled={!currentExerciseName.trim() || currentSets.length === 0}
            />
          </View>
        </View>

        <Text style={[s.label, { color: colors.label }]}>Notes</Text>
        <TextInput
          style={[s.input, s.notesInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
          value={sessionNotes}
          onChangeText={setSessionNotes}
          placeholder="How did it feel?"
          placeholderTextColor={colors.subText}
          multiline
        />

        <View style={s.buttonRow}>
          <Button title="Cancel" onPress={() => { resetAddForm(); setScreen('home'); }} color="#888" />
          <View style={{ width: 12 }} />
          <Button title="Save Session" onPress={saveSession} disabled={exercises.length === 0} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const renderSessionDetail = () => {
    if (!selectedSession) return null;
    return (
      <ScrollView contentContainerStyle={[s.scroll, { backgroundColor: colors.bg }]}>
        <Text style={[s.header, { color: colors.text }]}>{formatDate(selectedSession.date)}</Text>
        {selectedSession.notes ? (
          <Text style={{ fontSize: 16, color: colors.notes, marginBottom: 16, fontStyle: 'italic' }}>
            Notes: {selectedSession.notes}
          </Text>
        ) : null}
        {selectedSession.exercises.map((ex) => (
          <View key={ex.id} style={[s.exerciseBlock, { backgroundColor: colors.card, borderLeftColor: colors.accent }]}>
            <Text style={[s.exerciseName, { color: colors.text }]}>{ex.name}</Text>
            {ex.sets.map((set, idx) => (
              <Text key={set.id} style={[s.setText, { color: colors.subText }]}>
                Set {idx + 1}: {set.weight} kg × {set.reps} reps
              </Text>
            ))}
          </View>
        ))}
        <View style={{ marginTop: 20 }}>
          <Button title="Back" onPress={() => setScreen('home')} />
        </View>
      </ScrollView>
    );
  };

  const renderProgress = () => {
    if (!progressExercise) {
      return (
        <View style={[s.flex, { backgroundColor: colors.bg }]}>
          <Text style={[s.header, { color: colors.text }]}>Progress</Text>
          <Text style={[s.label, { color: colors.label }]}>Pick an exercise:</Text>
          <FlatList
            data={allExerciseNames}
            keyExtractor={(item) => item}
            contentContainerStyle={s.list}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[s.card, { backgroundColor: colors.card }]}
                onPress={() => setProgressExercise(item)}
              >
                <Text style={[s.cardDate, { color: colors.text }]}>{item}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={[s.empty, { color: colors.subText }]}>No exercises logged yet.</Text>
            }
          />
          <Button title="Back" onPress={() => setScreen('home')} color="#888" />
        </View>
      );
    }

    const chart = buildProgressData(progressExercise);
    const hasData = chart.data.length > 0;

    return (
      <ScrollView contentContainerStyle={[s.scroll, { backgroundColor: colors.bg }]}>
        <Text style={[s.header, { color: colors.text }]}>{progressExercise}</Text>
        <Text style={[s.subHeader, { color: colors.text }]}>Max weight per session</Text>
        {hasData ? (
          <LineChart
            data={{
              labels: chart.labels,
              datasets: [{ data: chart.data }],
            }}
            width={Dimensions.get('window').width - 32}
            height={220}
            yAxisSuffix=" kg"
            chartConfig={{
              backgroundColor: colors.chartBg,
              backgroundGradientFrom: colors.chartBg,
              backgroundGradientTo: colors.chartBg,
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(${colors.chartLine}, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(${colors.chartLabel}, ${opacity})`,
              style: { borderRadius: 8 },
              propsForDots: { r: '5', strokeWidth: '2', stroke: colors.accent },
            }}
            bezier
            style={s.chart}
          />
        ) : (
          <Text style={[s.empty, { color: colors.subText }]}>No data for this exercise.</Text>
        )}
        <View style={{ marginTop: 20 }}>
          <Button title="Pick Another Exercise" onPress={() => setProgressExercise(null)} />
        </View>
        <View style={{ marginTop: 10 }}>
          <Button title="Back Home" onPress={() => { setProgressExercise(null); setScreen('home'); }} color="#888" />
        </View>
      </ScrollView>
    );
  };

  let content;
  switch (screen) {
    case 'addSession':
      content = renderAddSession();
      break;
    case 'sessionDetail':
      content = renderSessionDetail();
      break;
    case 'progress':
      content = renderProgress();
      break;
    case 'home':
    default:
      content = renderHome();
  }

  return (
    <View style={[s.container, { backgroundColor: colors.bg }]}>
      <StatusBar style={colors.statusBar} />
      {content}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
  },
  flex: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  subHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
    marginTop: 12,
  },
  list: {
    paddingBottom: 40,
    paddingTop: 4,
  },
  card: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDate: {
    fontSize: 18,
    fontWeight: '600',
  },
  cardSub: {
    fontSize: 14,
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  exerciseBlock: {
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  exerciseName: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 6,
  },
  setText: {
    fontSize: 15,
    marginTop: 2,
  },
  addExerciseBox: {
    padding: 14,
    borderRadius: 10,
    marginVertical: 10,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  smallInput: {
    flex: 1,
    marginBottom: 0,
    minWidth: 55,
  },
  x: {
    fontSize: 18,
    marginHorizontal: 8,
  },
  inlineButton: {
    flex: 1.5,
    marginLeft: 8,
  },
  setRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  saveExerciseBtn: {
    marginTop: 8,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 8,
  },
});
