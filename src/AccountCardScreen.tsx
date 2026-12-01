import React, { useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton, money, OperationHeader, PALE, PURPLE, ui, WHITE } from './HomeOperationUI';
import type { Account, BankCard } from './HomeBankingData';

type Tab = 'Account' | 'Card';

type Props = {
  accounts: Account[];
  cards: BankCard[];
  initialTab: Tab;
  initialCardId: string | null;
  onAddCard: () => void;
  onDeleteCard: (id: string) => void;
  onClose: () => void;
};

export function BankCardFace({ card, stacked = false }: { card: BankCard; stacked?: boolean }) {
  const gold = card.brand === 'Mastercard';

  return (
    <View style={stacked && styles.stacked}>
      {stacked && (
        <>
          <View style={[styles.layer, styles.backLayer]} />
          <View style={[styles.layer, styles.frontLayer]} />
        </>
      )}
      <View style={[styles.card, gold && styles.goldCard]}>
        <View style={[styles.circle, gold && styles.goldCircle]} />
        <View style={[styles.smallCircle, gold && styles.goldSmallCircle]} />
        <Text style={styles.cardName}>John Smith</Text>
        <View>
          <Text style={styles.cardText}>Amazon Platinum</Text>
          <Text style={styles.cardText}>4756  ••••  ••••  {card.ending}</Text>
        </View>
        <View style={ui.row}>
          <Text style={styles.balance}>{money(card.balance)}</Text>
          {gold ? (
            <View accessible accessibilityLabel="Mastercard" style={styles.brand}>
              <View style={styles.dot} />
              <View style={[styles.dot, styles.secondDot]} />
            </View>
          ) : <Text style={styles.balance}>VISA</Text>}
        </View>
      </View>
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={[ui.row, styles.infoRow]}>
      <Text style={ui.mutedText}>{label}</Text>
      <Text style={ui.accent}>{value}</Text>
    </View>
  );
}

export default function AccountCardScreen({
  accounts,
  cards,
  initialTab,
  initialCardId,
  onAddCard,
  onDeleteCard,
  onClose,
}: Props) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [selectedCardId, setSelectedCardId] = useState(initialCardId);
  const card = cards.find((item) => item.id === selectedCardId);

  function back() {
    if (card) {
      setSelectedCardId(null);
      return;
    }

    onClose();
  }

  function remove(current: BankCard) {
    Alert.alert('Delete card', `Remove the demo card ending in ${current.ending}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete card',
        style: 'destructive',
        onPress: () => {
          setSelectedCardId(null);
          onDeleteCard(current.id);
        },
      },
    ]);
  }

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={back}>
      <SafeAreaView style={ui.screen}>
        <StatusBar barStyle="dark-content" />
        <OperationHeader title={card ? 'Card' : 'Account and card'} onBack={back} />

        {card ? (
          <ScrollView contentContainerStyle={styles.details}>
            <View>
              <Info label="Name" value="Push Puttichai" />
              <Info label="Card number" value={`•••• •••• ${card.ending}`} />
              <Info label="Valid from" value="10/15" />
              <Info label="Good thru" value="10/20" />
              <Info label="Available balance" value={money(card.balance)} />
            </View>
            <Pressable accessibilityRole="button" style={styles.deleteButton} onPress={() => remove(card)}>
              <Text style={ui.error}>Delete card</Text>
            </Pressable>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.tabs}>
              {(['Account', 'Card'] as const).map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: item === tab }}
                  onPress={() => setTab(item)}
                  style={[styles.tab, item === tab && styles.activeTab]}
                >
                  <Text style={item === tab ? styles.activeLabel : ui.text}>{item}</Text>
                </Pressable>
              ))}
            </View>

            {tab === 'Account' ? (
              <>
                <Image source={require('../assets/шрек.png')} style={styles.avatar} />
                <Text style={[ui.accent, styles.name]}>Push Puttichai</Text>
                {accounts.map((account, index) => (
                  <View key={account.id} style={styles.panel}>
                    <View style={ui.row}>
                      <Text style={ui.text}>Account {index + 1}</Text>
                      <Text style={ui.text}>{account.number}</Text>
                    </View>
                    <Info label="Available balance" value={money(account.balance)} />
                    <Info label="Branch" value={account.branch} />
                  </View>
                ))}
              </>
            ) : (
              <>
                {cards.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Open card ending in ${item.ending}`}
                    onPress={() => setSelectedCardId(item.id)}
                    style={styles.cardItem}
                  >
                    <BankCardFace card={item} />
                  </Pressable>
                ))}
                <ActionButton title="Add card" onPress={onAddCard} />
              </>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  details: { flexGrow: 1, justifyContent: 'space-between', padding: 20 },
  tabs: { flexDirection: 'row', gap: 10, marginBottom: 17 },
  tab: { flex: 1, minHeight: 44, backgroundColor: PALE, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  activeTab: { backgroundColor: PURPLE },
  activeLabel: { color: WHITE, fontWeight: '700' },
  avatar: { width: 86, height: 86, borderRadius: 43, alignSelf: 'center', marginVertical: 12 },
  name: { textAlign: 'center', marginBottom: 18 },
  panel: { padding: 12, borderRadius: 14, backgroundColor: '#F9F8FD', marginBottom: 12 },
  infoRow: { minHeight: 43, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EDECF2' },
  deleteButton: { padding: 14, marginTop: 24, alignSelf: 'center' },
  cardItem: { marginBottom: 14 },
  stacked: { paddingBottom: 17 },
  layer: { position: 'absolute', height: 36, borderRadius: 15 },
  backLayer: { left: 25, right: 25, bottom: 0, backgroundColor: '#5A55CA' },
  frontLayer: { left: 13, right: 13, bottom: 8, backgroundColor: '#FF4267' },
  card: { minHeight: 172, backgroundColor: '#1D1668', borderRadius: 16, padding: 18, gap: 8, justifyContent: 'space-between', overflow: 'hidden' },
  goldCard: { backgroundColor: '#A96508' },
  circle: { position: 'absolute', left: '48%', top: -124, width: 340, height: 340, borderRadius: 170, backgroundColor: '#1975F5' },
  goldCircle: { backgroundColor: '#F6A32A' },
  smallCircle: { position: 'absolute', right: -32, top: -50, width: 144, height: 144, borderRadius: 72, backgroundColor: '#48ADF3' },
  goldSmallCircle: { backgroundColor: '#FFD887' },
  cardName: { color: WHITE, fontSize: 24, fontWeight: '500' },
  cardText: { color: WHITE, fontSize: 13, marginBottom: 4 },
  balance: { color: WHITE, fontSize: 20, fontWeight: '800' },
  brand: { flexDirection: 'row' },
  dot: { width: 17, height: 17, backgroundColor: WHITE, borderRadius: 9 },
  secondDot: { marginLeft: -6, opacity: 0.6 },
});