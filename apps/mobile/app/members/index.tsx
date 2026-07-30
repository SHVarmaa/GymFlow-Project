import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { router } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../src/stores/authStore';
import { MemberRow } from '../../src/components/ui/MemberRow';
import api from '../../src/lib/api';
import { User, SubscriptionStatus, ApiResponse, PaginatedResponse } from '@gymflow/shared';

// ─── Types ────────────────────────────────────────────────────────────────────
type MemberWithStatus = User & {
  subscriptionStatus?: SubscriptionStatus;
  expiryDate?: string;
};

interface MembersPage {
  data: MemberWithStatus[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const PAGE_SIZE = 25;

// ─── Hook ─────────────────────────────────────────────────────────────────────
function useMembers(search: string, branchId?: string) {
  return useInfiniteQuery<MembersPage, Error>({
    queryKey: ['members', search, branchId],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        page: String(pageParam as number),
        limit: String(PAGE_SIZE),
        role: 'MEMBER',
        ...(search ? { search } : {}),
        ...(branchId ? { branchId } : {}),
      });
      const { data } = await api.get<ApiResponse<PaginatedResponse<MemberWithStatus>>>(
        `/users?${params.toString()}`,
      );
      if (!data.success || !data.data) throw new Error(data.message ?? 'Failed to load members');
      return data.data as MembersPage;
    },
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
  });
}

// ─── Filter bar ───────────────────────────────────────────────────────────────
const STATUS_FILTERS: Array<{ label: string; value: SubscriptionStatus | 'ALL' }> = [
  { label: 'All', value: 'ALL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Expiring', value: 'PAUSED' },
  { label: 'Expired', value: 'EXPIRED' },
];

// ─── Guard: staff only ────────────────────────────────────────────────────────
function AccessDenied() {
  return (
    <View style={styles.center}>
      <Text style={{ fontSize: 40 }}>🚫</Text>
      <Text style={styles.accessTitle}>Access Restricted</Text>
      <Text style={styles.accessBody}>
        Only trainers and admins can view the member directory.
      </Text>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backBtnText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function MembersScreen() {
  const jwtPayload = useAuthStore((s) => s.jwtPayload);
  const isStaff = ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(
    jwtPayload?.role ?? '',
  );

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | 'ALL'>('ALL');

  function handleSearchChange(text: string) {
    setSearch(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(text), 400);
  }

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
    isRefetching,
  } = useMembers(debouncedSearch, jwtPayload?.branchId);

  const allMembers = data?.pages.flatMap((p) => p.data) ?? [];
  const filteredMembers =
    statusFilter === 'ALL'
      ? allMembers
      : allMembers.filter((m) => m.subscriptionStatus === statusFilter);

  const total = data?.pages[0]?.total ?? 0;

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (!isStaff) {
    return (
      <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
        <SafeAreaView style={styles.safe} edges={['top']}>
          <AccessDenied />
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* ── Header ── */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>‹</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Members</Text>
            <Text style={styles.headerSub}>{total} total</Text>
          </View>
        </View>

        {/* ── Search ── */}
        <View style={styles.searchWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or email..."
            placeholderTextColor="#4b5563"
            value={search}
            onChangeText={handleSearchChange}
            autoCapitalize="none"
            autoCorrect={false}
            selectionColor="#3B82F6"
            clearButtonMode="while-editing"
          />
        </View>

        {/* ── Status filter chips ── */}
        <View style={styles.filterRow}>
          {STATUS_FILTERS.map((f) => (
            <TouchableOpacity
              key={f.value}
              style={[styles.chip, statusFilter === f.value && styles.chipActive]}
              onPress={() => setStatusFilter(f.value)}
            >
              <Text
                style={[
                  styles.chipText,
                  statusFilter === f.value && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── List ── */}
        {isLoading ? (
          <ActivityIndicator color="#3B82F6" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filteredMembers}
            keyExtractor={(m) => m.id}
            renderItem={({ item: member }) => (
              <MemberRow
                member={member}
                onPress={() =>
                  router.push({
                    pathname: '/members/[id]' as never,
                    params: { id: member.id },
                  })
                }
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor="#3B82F6"
                colors={['#3B82F6']}
              />
            }
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.3}
            ListFooterComponent={
              isFetchingNextPage ? (
                <ActivityIndicator color="#3B82F6" style={{ paddingVertical: 20 }} />
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>👥</Text>
                <Text style={styles.emptyTitle}>
                  {debouncedSearch ? 'No members found' : 'No members yet'}
                </Text>
                {debouncedSearch ? (
                  <Text style={styles.emptyBody}>
                    Try a different search term.
                  </Text>
                ) : null}
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.4 },
  headerSub: { fontSize: 12, color: '#6b7280' },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#111118',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: { color: '#ffffff', fontSize: 20, fontWeight: '600' },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#111118',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    height: '100%',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: '#111118',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  chipActive: {
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderColor: '#3B82F6',
  },
  chipText: { fontSize: 13, color: '#9ca3af', fontWeight: '500' },
  chipTextActive: { color: '#3B82F6', fontWeight: '700' },
  listContent: { paddingBottom: 40 },
  sep: { height: 1, backgroundColor: 'rgba(255,255,255,0.04)', marginLeft: 72 },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 10,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#e5e7eb' },
  emptyBody: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  accessTitle: { fontSize: 20, fontWeight: '700', color: '#ffffff' },
  accessBody: { fontSize: 14, color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
});
