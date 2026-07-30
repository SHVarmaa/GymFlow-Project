import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import { VictoryChart, VictoryAxis, VictoryTheme, VictoryArea } from 'victory-native';

import api from '../../src/lib/api';
import { ProgressLog, TransformationPhoto, ApiResponse, PaginatedResponse } from '@gymflow/shared';

// ─── Hooks ────────────────────────────────────────────────────────────────────
const progressKeys = {
  logs: () => ['progress', 'logs'] as const,
  photos: () => ['progress', 'photos'] as const,
};

function useProgressLogs() {
  return useQuery({
    queryKey: progressKeys.logs(),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<ProgressLog>>>(
        '/progress/logs?limit=30&sortBy=recordedAt&sortOrder=asc',
      );
      return data.data?.data ?? [];
    },
  });
}

function useTransformationPhotos() {
  return useQuery({
    queryKey: progressKeys.photos(),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<TransformationPhoto[]>>('/progress/photos');
      return data.data ?? [];
    },
  });
}

function useLogMeasurement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<ProgressLog>) => {
      const { data } = await api.post<ApiResponse<ProgressLog>>('/progress/logs', payload);
      if (!data.success) throw new Error(data.message ?? 'Failed to log measurement');
      return data.data!;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: progressKeys.logs() });
    },
  });
}

function useUploadPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { uri: string; type: 'FRONT' | 'SIDE' | 'BACK' }) => {
      const formData = new FormData();
      formData.append('photo', {
        uri: payload.uri,
        type: 'image/jpeg',
        name: `transformation-${payload.type.toLowerCase()}.jpg`,
      } as unknown as Blob);
      formData.append('type', payload.type);

      const { data } = await api.post<ApiResponse<TransformationPhoto>>(
        '/progress/photos',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      if (!data.success) throw new Error(data.message ?? 'Failed to upload photo');
      return data.data!;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: progressKeys.photos() });
    },
  });
}

// ─── Log measurement modal ─────────────────────────────────────────────────────
function LogMeasurementModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const mutation = useLogMeasurement();
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [notes, setNotes] = useState('');

  async function handleSave() {
    if (!weight && !chest && !waist && !hips) {
      Alert.alert('Validation', 'Please enter at least one measurement.');
      return;
    }
    try {
      await mutation.mutateAsync({
        weight: weight ? parseFloat(weight) : undefined,
        chest: chest ? parseFloat(chest) : undefined,
        waist: waist ? parseFloat(waist) : undefined,
        hips: hips ? parseFloat(hips) : undefined,
        bodyFatPercent: bodyFat ? parseFloat(bodyFat) : undefined,
        notes: notes || undefined,
      });
      onClose();
      setWeight(''); setChest(''); setWaist(''); setHips(''); setBodyFat(''); setNotes('');
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to save');
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={modal.overlay}>
        <TouchableOpacity style={modal.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={modal.container}>
          <View style={modal.handle} />
          <Text style={modal.title}>Log Measurements</Text>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
            <View style={modal.fields}>
              {([
                ['Weight (kg)', weight, setWeight],
                ['Chest (cm)', chest, setChest],
                ['Waist (cm)', waist, setWaist],
                ['Hips (cm)', hips, setHips],
                ['Body Fat (%)', bodyFat, setBodyFat],
              ] as [string, string, (v: string) => void][]).map(([label, val, setter]) => (
                <View key={label} style={modal.field}>
                  <Text style={modal.label}>{label}</Text>
                  <TextInput
                    style={modal.input}
                    value={val}
                    onChangeText={setter}
                    keyboardType="decimal-pad"
                    placeholder="—"
                    placeholderTextColor="#4b5563"
                    selectionColor="#3B82F6"
                  />
                </View>
              ))}
              <View style={modal.field}>
                <Text style={modal.label}>Notes</Text>
                <TextInput
                  style={[modal.input, { height: 72, textAlignVertical: 'top', paddingTop: 10 }]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Optional notes..."
                  placeholderTextColor="#4b5563"
                  multiline
                  selectionColor="#3B82F6"
                />
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[modal.saveBtn, mutation.isPending && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={mutation.isPending}
          >
            <LinearGradient colors={['#3B82F6', '#2563EB']} style={modal.saveBtnGradient}>
              {mutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={modal.saveBtnText}>Save Measurements</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const modal = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.65)' },
  container: {
    backgroundColor: '#111118',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 12,
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#374151',
    marginBottom: 4,
  },
  title: { fontSize: 20, fontWeight: '700', color: '#ffffff' },
  fields: { gap: 12 },
  field: { gap: 6 },
  label: { fontSize: 12, fontWeight: '500', color: '#9ca3af' },
  input: {
    backgroundColor: '#0a0a0f',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: 15,
  },
  saveBtn: { borderRadius: 14, overflow: 'hidden' },
  saveBtnGradient: { height: 52, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ProgressScreen() {
  const [logModalOpen, setLogModalOpen] = useState(false);
  const { data: logs = [], isLoading: loadingLogs } = useProgressLogs();
  const { data: photos = [] } = useTransformationPhotos();
  const uploadPhotoMutation = useUploadPhoto();

  const weightData = logs
    .filter((l: ProgressLog) => l.weight !== undefined)
    .map((l: ProgressLog) => ({ x: format(parseISO(l.recordedAt), 'MM/dd'), y: l.weight! }));

  async function handlePhotoCapture(type: 'FRONT' | 'SIDE' | 'BACK') {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (result.canceled) return;
    const uri = result.assets[0].uri;
    try {
      await uploadPhotoMutation.mutateAsync({ uri, type });
    } catch (err: unknown) {
      Alert.alert('Upload Failed', err instanceof Error ? err.message : 'Photo upload failed');
    }
  }

  const photoTypes: Array<'FRONT' | 'SIDE' | 'BACK'> = ['FRONT', 'SIDE', 'BACK'];
  const latestPhotos = photoTypes.reduce(
    (acc, type) => {
      const match = photos
        .filter((p: TransformationPhoto) => p.type === type)
        .sort(
          (a: TransformationPhoto, b: TransformationPhoto) =>
            new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime(),
        )[0];
      acc[type] = match ?? null;
      return acc;
    },
    {} as Record<'FRONT' | 'SIDE' | 'BACK', TransformationPhoto | null>,
  );

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>Progress</Text>
          <TouchableOpacity
            style={styles.fabInline}
            onPress={() => setLogModalOpen(true)}
            activeOpacity={0.85}
          >
            <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.fabGradient}>
              <Text style={styles.fabText}>+ Log</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Weight Chart ── */}
          <View style={styles.chartCard}>
            <Text style={styles.cardTitle}>Weight (kg)</Text>
            {loadingLogs ? (
              <ActivityIndicator color="#3B82F6" style={{ height: 200 }} />
            ) : weightData.length < 2 ? (
              <View style={styles.chartEmpty}>
                <Text style={styles.chartEmptyText}>
                  Log at least 2 measurements to see a chart.
                </Text>
              </View>
            ) : (
              <VictoryChart
                theme={VictoryTheme.material}
                height={200}
                padding={{ top: 20, bottom: 40, left: 50, right: 20 }}
              >
                <VictoryAxis
                  style={{
                    axis: { stroke: 'rgba(255,255,255,0.1)' },
                    tickLabels: { fill: '#6b7280', fontSize: 10 },
                  }}
                  tickCount={5}
                />
                <VictoryAxis
                  dependentAxis
                  style={{
                    axis: { stroke: 'rgba(255,255,255,0.1)' },
                    tickLabels: { fill: '#6b7280', fontSize: 10 },
                  }}
                />
                <VictoryArea
                  data={weightData}
                  style={{
                    data: {
                      fill: 'rgba(59,130,246,0.15)',
                      stroke: '#3B82F6',
                      strokeWidth: 2,
                    },
                  }}
                  interpolation="monotoneX"
                />
              </VictoryChart>
            )}
          </View>

          {/* ── Body Photo Grid ── */}
          <Text style={styles.sectionTitle}>Transformation Photos</Text>
          <View style={styles.photoGrid}>
            {photoTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={styles.photoCell}
                onPress={() => handlePhotoCapture(type)}
                activeOpacity={0.8}
              >
                {latestPhotos[type] ? (
                  <Image
                    source={{ uri: latestPhotos[type]!.photoUrl }}
                    style={styles.photoImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Text style={styles.photoPlaceholderIcon}>📷</Text>
                  </View>
                )}
                <View style={styles.photoLabel}>
                  <Text style={styles.photoLabelText}>{type}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Recent Measurements ── */}
          <Text style={styles.sectionTitle}>Recent Measurements</Text>
          <View style={styles.logsCard}>
            {loadingLogs ? (
              <ActivityIndicator color="#3B82F6" style={{ padding: 24 }} />
            ) : logs.length === 0 ? (
              <Text style={styles.emptyText}>No measurements logged yet.</Text>
            ) : (
              logs
                .slice()
                .sort(
                  (a: ProgressLog, b: ProgressLog) =>
                    new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime(),
                )
                .slice(0, 10)
                .map((log: ProgressLog) => (
                  <View key={log.id} style={styles.logRow}>
                    <Text style={styles.logDate}>
                      {format(parseISO(log.recordedAt), 'MMM d, yyyy')}
                    </Text>
                    <View style={styles.logMetrics}>
                      {log.weight !== undefined && (
                        <View style={styles.metricBadge}>
                          <Text style={styles.metricText}>{log.weight} kg</Text>
                        </View>
                      )}
                      {log.bodyFatPercent !== undefined && (
                        <View style={styles.metricBadge}>
                          <Text style={styles.metricText}>{log.bodyFatPercent}% BF</Text>
                        </View>
                      )}
                      {log.waist !== undefined && (
                        <View style={styles.metricBadge}>
                          <Text style={styles.metricText}>{log.waist} cm waist</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))
            )}
          </View>
        </ScrollView>

        <LogMeasurementModal
          visible={logModalOpen}
          onClose={() => setLogModalOpen(false)}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  fabInline: { borderRadius: 20, overflow: 'hidden' },
  fabGradient: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 20 },
  fabText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  chartCard: {
    backgroundColor: '#111118',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#e5e7eb', marginBottom: 8 },
  chartEmpty: { height: 120, alignItems: 'center', justifyContent: 'center' },
  chartEmptyText: { fontSize: 13, color: '#6b7280', textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#f3f4f6', letterSpacing: -0.2 },
  photoGrid: { flexDirection: 'row', gap: 10 },
  photoCell: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#111118',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  photoImage: { width: '100%', height: 130 },
  photoPlaceholder: {
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e',
  },
  photoPlaceholderIcon: { fontSize: 32 },
  photoLabel: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 4,
    alignItems: 'center',
  },
  photoLabelText: { fontSize: 11, fontWeight: '700', color: '#9ca3af', letterSpacing: 1 },
  logsCard: {
    backgroundColor: '#111118',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 0,
  },
  logRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    gap: 8,
  },
  logDate: { fontSize: 13, fontWeight: '600', color: '#9ca3af' },
  logMetrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metricBadge: {
    backgroundColor: 'rgba(59,130,246,0.12)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  metricText: { fontSize: 12, color: '#93c5fd', fontWeight: '600' },
  emptyText: { fontSize: 14, color: '#6b7280', textAlign: 'center', paddingVertical: 16 },
});
