import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BankCardFace } from './AccountCardScreen';
import { money, PURPLE, ui, WHITE } from './HomeOperationUI';
import type { BankCard, Transaction } from './HomeBankingData';

const chart = [
  ['Jan', 19, 16],
  ['Feb', 33, 27],
  ['Mar', 48, 38],
  ['Apr', 29, 26],
  ['May', 16, 25],
  ['Jun', 37, 20],
] as const;

export default function TransactionReportScreen({
  card,
  transactions,
  onClose,
}: {
  card?: BankCard;
  transactions: Transaction[];
  onClose: () => void;
}) {
  const [showChart, setShowChart] = useState(true);

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
        <StatusBar barStyle="light-content" />

        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onClose} style={ui.iconButton}>
            <Ionicons name="chevron-back" size={23} color={WHITE} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>Transaction report</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showChart ? 'Show transaction list' : 'Show balance chart'}
            onPress={() => setShowChart((current) => !current)}
            style={ui.iconButton}
          >
            <Ionicons name={showChart ? 'list-outline' : 'bar-chart-outline'} size={23} color={WHITE} />
          </Pressable>
        </View>

        <SafeAreaView edges={['bottom']} style={styles.body}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {card && <BankCardFace card={card} stacked />}

            {showChart && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Show transaction list"
                style={styles.panel}
                onPress={() => setShowChart(false)}
              >
                <Text style={ui.label}>Balance</Text>
                <Text style={styles.balance}>{money(card?.balance ?? 0)}</Text>
                <View style={styles.chart}>
                  {chart.map(([month, income, expense]) => (
                    <View key={month} style={styles.column}>
                      <View style={styles.topBar}>
                        <View style={[styles.income, { height: income }]} />
                      </View>
                      <View style={styles.bottomBar}>
                        <View style={[styles.expense, { height: expense }]} />
                      </View>
                      <Text style={styles.month}>{month}</Text>
                    </View>
                  ))}
                </View>
              </Pressable>
            )}

            {transactions.map((item, index) => (
              <View key={item.id}>
                {item.date && item.date !== transactions[index - 1]?.date
                  ? <Text style={styles.date}>{item.date}</Text>
                  : null}
                <View style={[ui.row, styles.transaction]}>
                  <View style={styles.transactionIcon}>
                    <Ionicons name={item.amount < 0 ? 'receipt-outline' : 'cash-outline'} size={18} color={WHITE} />
                  </View>
                  <View style={ui.grow}>
                    <Text style={ui.text}>{item.title}</Text>
                    {item.success !== undefined && (
                      <Text style={ui.label}>{item.success ? 'Successfully' : 'Unsuccessfully'}</Text>
                    )}
                  </View>
                  <Text style={item.amount < 0 ? styles.negative : ui.accent}>
                    {item.amount < 0 ? '−' : '+'}{money(Math.abs(item.amount))}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PURPLE },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  title: { flex: 1, color: WHITE, fontSize: 18, fontWeight: '700' },
  body: { flex: 1, backgroundColor: WHITE, borderTopLeftRadius: 23, borderTopRightRadius: 23 },
  content: { padding: 20 },
  panel: { backgroundColor: '#F8F7FD', borderRadius: 15, padding: 14, marginTop: 15 },
  balance: { color: PURPLE, fontSize: 26, fontWeight: '700' },
  chart: { flexDirection: 'row', marginTop: 10 },
  column: { flex: 1, alignItems: 'center' },
  topBar: { height: 50, justifyContent: 'flex-end' },
  bottomBar: { height: 43, paddingTop: 4 },
  income: { width: 5, borderRadius: 3, backgroundColor: PURPLE },
  expense: { width: 5, borderRadius: 3, backgroundColor: '#FF4267' },
  month: { fontSize: 10, color: '#71707C' },
  date: { color: '#71707C', fontSize: 12, marginTop: 15 },
  transaction: { minHeight: 60, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EDECF2' },
  transactionIcon: { width: 35, height: 35, borderRadius: 8, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center' },
  negative: { color: '#B3244A', fontSize: 13, fontWeight: '700' },
});