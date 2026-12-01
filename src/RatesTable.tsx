import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#3629B7';
const DARK = '#1D1668';

type RateRow = { id: string };
type Endpoint = '/api/interest-rates' | '/api/exchange-rates';

type Column<T> = {
  title: string;
  width: number;
  align?: 'left' | 'center' | 'right';
  render: (row: T) => React.ReactNode;
};

type Props<T extends RateRow> = {
  title: string;
  endpoint: Endpoint;
  columns: Column<T>[];
  isRow: (value: unknown) => value is T;
  onBack: () => void;
};

export function hasStringFields(value: unknown, keys: string[]) {
  if (typeof value !== 'object' || value === null) return false;

  const record = value as Record<string, unknown>;
  return keys.every((key) => typeof record[key] === 'string');
}

export default function RatesTable<T extends RateRow>({
  title,
  endpoint,
  columns,
  isRow,
  onBack,
}: Props<T>) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [requestId, setRequestId] = useState(0);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    activeRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 10000);

    async function load() {
      setLoading(true);
      setError('');

      try {
        const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

        if (!baseUrl) {
          throw new Error('EXPO_PUBLIC_API_URL is missing.');
        }

        const response = await fetch(`${baseUrl}${endpoint}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Server returned HTTP ${response.status}.`);
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data) || !data.every(isRow)) {
          throw new Error('Unexpected API response.');
        }

        if (activeRequest.current === controller) setRows(data);
      } catch (cause) {
        if (activeRequest.current !== controller) return;

        const message = controller.signal.aborted
          ? 'The request timed out.'
          : cause instanceof Error
            ? cause.message
            : 'Unable to load rates.';

        setError(message);
      } finally {
        clearTimeout(timeout);
        if (activeRequest.current === controller) setLoading(false);
      }
    }

    void load();

    return () => {
      activeRequest.current = null;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [endpoint, isRow, requestId]);

  function refresh() {
    setRequestId((current) => current + 1);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          hitSlop={8}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={DARK} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      </View>

      <View style={[styles.row, styles.tableHeader]}>
        {columns.map(({ title: label, width, align = 'left' }) => (
          <Text
            key={label}
            style={[styles.columnTitle, { flex: width, textAlign: align }]}
          >
            {label}
          </Text>
        ))}
      </View>

      {error !== '' && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={refresh}>
            <Text style={styles.retry}>Retry</Text>
          </Pressable>
        </View>
      )}

      {loading && rows === null ? (
        <ActivityIndicator color={PURPLE} style={styles.loader} />
      ) : (
        <FlatList
          data={rows ?? []}
          keyExtractor={(row) => row.id}
          refreshing={loading}
          onRefresh={refresh}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            error ? null : <Text style={styles.empty}>No rates available.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              {columns.map(({ title: label, width, align = 'left', render }) => (
                <View
                  key={label}
                  style={{
                    flex: width,
                    minWidth: 0,
                    alignItems:
                      align === 'center'
                        ? 'center'
                        : align === 'right'
                          ? 'flex-end'
                          : 'flex-start',
                  }}
                >
                  {render(item)}
                </View>
              ))}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  back: { marginRight: 12, padding: 4 },
  title: { fontSize: 22, fontWeight: '700', color: DARK },
  tableHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E9E9EE',
  },
  columnTitle: { fontSize: 13, fontWeight: '600', color: '#686872' },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: '#E9E9EE' },
  loader: { marginTop: 28 },
  empty: { marginTop: 20, color: '#686872', textAlign: 'center' },
  errorBox: { margin: 20, padding: 12, borderRadius: 10, backgroundColor: '#F8F4FC' },
  error: { color: '#9C2246' },
  retry: { color: PURPLE, fontWeight: '700', paddingVertical: 10 },
});