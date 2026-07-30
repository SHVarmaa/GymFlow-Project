import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { format, parseISO } from 'date-fns';
import { useAuthStore } from '../../src/stores/authStore';
import { useTodayAttendance, useCheckIn, useCheckOut, useBranchAttendance } from '../../src/hooks/useAttendance';
import { AttendanceLog } from '@gymflow/shared';

// ─── Permission gate ──────────────────────────────────────────────────────────
function CameraPermissionPrompt({ onRequest }: { onRequest: () => void }) {
  return (
    <View style={cam.permContainer}>
      <Text style={cam.permIcon}>📷</Text>
      <Text style={cam.permTitle}>Camera Access Required</Text>
      <Text style={cam.permBody}>
        GymFlow needs camera access to scan QR codes for check-in.
      </Text>
      <TouchableOpacity style={cam.permBtn} onPress={onRequest}>
        <Text style={cam.permBtnText}>Grant Permission</Text>
      </TouchableOpacity>
    </View>
  );
}

const cam = StyleSheet.create({
  permContainer: { alignItems: 'center', gap: 12, padding: 24 },
  permIcon: { fontSize: 48 },
  permTitle: { fontSize: 18, fontWeight: '700', color: '#ffffff' },
  permBody: { fontSize: 14, color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
  permBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  permBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
});

// ─── Attendance log row ────────────────────────────────────────────────────────
function AttendanceRow({ log }: { log: AttendanceLog }) {
  const isCheckIn = log.type === 'CHECK_IN';
  return (
    <View style={ar.row}>
      <View style={[ar.badge, { backgroundColor: isCheckIn ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)' }]}>
        <Text style={{ fontSize: 16 }}>{isCheckIn ? '↓' : '↑'}</Text>
      </View>
      <View style={ar.info}>
        <Text style={ar.type}>{isCheckIn ? 'Check-In' : 'Check-Out'}</Text>
        <Text style={ar.time}>
          {format(parseISO(log.timestamp), 'h:mm a')} · {log.method}
        </Text>
      </View>
      {log.member ? (
        <Text style={ar.member}>
          {log.member.firstName} {log.member.lastName}
        </Text>
      ) : null}
    </View>
  );
}

const ar = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  badge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 3 },
  type: { fontSize: 14, fontWeight: '600', color: '#e5e7eb' },
  time: { fontSize: 12, color: '#6b7280' },
  member: { fontSize: 13, color: '#9ca3af', fontWeight: '500' },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function AttendanceScreen() {
  const jwtPayload = useAuthStore((s) => s.jwtPayload);
  const branchId = jwtPayload?.branchId ?? '';
  const isStaff = ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(
    jwtPayload?.role ?? '',
  );

  const [permission, requestPermission] = useCameraPermissions();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanLocked, setScanLocked] = useState(false);

  const { data: todayLogs = [], isLoading: loadingToday } = useTodayAttendance();
  const { data: branchData, isLoading: loadingBranch } = useBranchAttendance(branchId);
  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();

  const lastLog = todayLogs[todayLogs.length - 1];
  const isCheckedIn = lastLog?.type === 'CHECK_IN';
  const canCheckOut = isCheckedIn;

  // ── QR scan handler ──────────────────────────────────────────────────────
  async function handleQRScan({ data: qrToken }: { data: string }) {
    if (scanLocked) return;
    setScanLocked(true);
    setScannerOpen(false);

    try {
      await checkInMutation.mutateAsync({ method: 'QR', qrToken, branchId });
      Alert.alert('Checked In! ✅', 'You have successfully checked in.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'QR check-in failed';
      Alert.alert('Check-In Failed', msg);
    } finally {
      setTimeout(() => setScanLocked(false), 3000);
    }
  }

  async function handleManualCheckIn() {
    try {
      await checkInMutation.mutateAsync({ method: 'MANUAL', branchId });
      Alert.alert('Checked In! ✅', 'Manual check-in successful.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Check-in failed';
      Alert.alert('Check-In Failed', msg);
    }
  }

  async function handleCheckOut() {
    try {
      await checkOutMutation.mutateAsync({ branchId });
      Alert.alert('Checked Out ✅', 'See you next time!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Check-out failed';
      Alert.alert('Check-Out Failed', msg);
    }
  }

  const isBusy = checkInMutation.isPending || checkOutMutation.isPending;

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>Attendance</Text>
          <Text style={styles.headerDate}>{format(new Date(), 'EEE, MMM d')}</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── QR Scanner modal ── */}
          {scannerOpen ? (
            <View style={styles.scannerWrapper}>
              {!permission?.granted ? (
                <CameraPermissionPrompt onRequest={requestPermission} />
              ) : (
                <View style={styles.cameraContainer}>
                  <CameraView
                    style={styles.camera}
                    facing="back"
                    onBarcodeScanned={handleQRScan}
                    barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  />
                  <View style={styles.scanOverlay}>
                    <View style={styles.scanFrame} />
                    <Text style={styles.scanHint}>Align the QR code within the frame</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeScannerBtn}
                    onPress={() => setScannerOpen(false)}
                  >
                    <Text style={styles.closeScannerText}>Close Scanner</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            <>
              {/* ── Status card ── */}
              <View style={styles.statusCard}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: isCheckedIn ? '#22C55E' : '#6b7280' },
                  ]}
                />
                <Text style={styles.statusText}>
                  {loadingToday
                    ? 'Loading...'
                    : isCheckedIn
                    ? "You're checked in"
                    : 'Not checked in yet'}
                </Text>
              </View>

              {/* ── Actions ── */}
              <View style={styles.actionsGrid}>
                {!isCheckedIn ? (
                  <>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.primaryBtn]}
                      onPress={() => {
                        if (!permission?.granted) {
                          void requestPermission().then(() => setScannerOpen(true));
                        } else {
                          setScannerOpen(true);
                        }
                      }}
                      disabled={isBusy}
                      activeOpacity={0.85}
                    >
                      <LinearGradient
                        colors={['#3B82F6', '#2563EB']}
                        style={styles.actionBtnInner}
                      >
                        {checkInMutation.isPending ? (
                          <ActivityIndicator color="#fff" />
                        ) : (
                          <>
                            <Text style={styles.actionBtnIcon}>⊡</Text>
                            <Text style={styles.actionBtnText}>Scan QR Code</Text>
                          </>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionBtn, styles.secondaryBtn]}
                      onPress={handleManualCheckIn}
                      disabled={isBusy}
                      activeOpacity={0.85}
                    >
                      {checkInMutation.isPending ? (
                        <ActivityIndicator color="#3B82F6" />
                      ) : (
                        <>
                          <Text style={styles.actionBtnIcon}>✋</Text>
                          <Text style={[styles.actionBtnText, { color: '#3B82F6' }]}>
                            Manual Check-In
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </>
                ) : (
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.checkOutBtn]}
                    onPress={handleCheckOut}
                    disabled={isBusy}
                    activeOpacity={0.85}
                  >
                    {checkOutMutation.isPending ? (
                      <ActivityIndicator color="#EF4444" />
                    ) : (
                      <>
                        <Text style={styles.actionBtnIcon}>↑</Text>
                        <Text style={[styles.actionBtnText, { color: '#EF4444' }]}>
                          Check Out
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>

              {/* ── Today's sessions ── */}
              <Text style={styles.sectionTitle}>Today's Sessions</Text>
              <View style={styles.logsCard}>
                {loadingToday ? (
                  <ActivityIndicator color="#3B82F6" style={{ padding: 24 }} />
                ) : todayLogs.length === 0 ? (
                  <Text style={styles.emptyText}>No sessions recorded today.</Text>
                ) : (
                  todayLogs.map((log) => <AttendanceRow key={log.id} log={log} />)
                )}
              </View>

              {/* ── Branch log (staff only) ── */}
              {isStaff && branchId ? (
                <>
                  <Text style={styles.sectionTitle}>Branch Log — Today</Text>
                  <View style={styles.logsCard}>
                    {loadingBranch ? (
                      <ActivityIndicator color="#3B82F6" style={{ padding: 24 }} />
                    ) : (branchData?.data?.length ?? 0) === 0 ? (
                      <Text style={styles.emptyText}>No branch activity today.</Text>
                    ) : (
                      branchData!.data.map((log) => <AttendanceRow key={log.id} log={log} />)
                    )}
                  </View>
                </>
              ) : null}
            </>
          )}
        </ScrollView>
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
  headerDate: { fontSize: 13, color: '#6b7280' },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111118',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  statusText: { fontSize: 15, fontWeight: '600', color: '#e5e7eb' },
  actionsGrid: { gap: 12 },
  actionBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  primaryBtn: { borderColor: '#3B82F6' },
  secondaryBtn: {
    backgroundColor: 'rgba(59,130,246,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  checkOutBtn: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  actionBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  actionBtnIcon: { fontSize: 20 },
  actionBtnText: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#f3f4f6', letterSpacing: -0.2 },
  logsCard: {
    backgroundColor: '#111118',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 0,
    marginTop: -4,
  },
  emptyText: { fontSize: 14, color: '#6b7280', textAlign: 'center', paddingVertical: 16 },
  scannerWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#111118',
    marginTop: 8,
  },
  cameraContainer: { position: 'relative' },
  camera: { width: '100%', height: 380 },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  scanFrame: {
    width: 220,
    height: 220,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3B82F6',
    backgroundColor: 'transparent',
  },
  scanHint: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  closeScannerBtn: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 14,
    alignItems: 'center',
  },
  closeScannerText: { color: '#ffffff', fontWeight: '600', fontSize: 14 },
});
