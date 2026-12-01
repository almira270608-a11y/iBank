import React, { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StackActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import AccountCardScreen, { BankCardFace } from './AccountCardScreen';
import BeneficiaryScreen from './BeneficiaryScreen';
import CreditCardScreen from './CreditCardScreen';
import MobilePrepaidScreen from './MobilePrepaidScreen';
import PayBillScreen from './PayBillScreen';
import SaveOnlineScreen from './SaveOnlineScreen';
import TransactionReportScreen from './TransactionReportScreen';
import WithdrawScreen from './WithdrawScreen';
import {
  initialAccounts,
  initialCards,
  initialTransactions,
  sourceList,
} from './HomeBankingData';
import type { Account, BankCard, Transaction } from './HomeBankingData';
import { INK, MUTED, PURPLE, WHITE } from './HomeOperationUI';

const avatar = require('../assets/шрек.png');

const shortcuts = [
  { id: 'accounts', label: 'Account and Card', icon: 'wallet-outline', tint: '#EEF0FF', color: PURPLE },
  { id: 'transfer', label: 'Transfer', icon: 'swap-horizontal-outline', tint: '#FFEEF0', color: '#D83E58' },
  { id: 'withdraw', label: 'Withdraw', icon: 'card-outline', tint: '#E8F5E9', color: '#00838F' },
  { id: 'mobile', label: 'Mobile prepaid', icon: 'phone-portrait-outline', tint: '#FFF3E0', color: '#BD6600' },
  { id: 'bills', label: 'Pay the bill', icon: 'receipt-outline', tint: '#E0F7FA', color: '#00818F' },
  { id: 'savings', label: 'Save online', icon: 'trending-up-outline', tint: '#F3E5F5', color: '#5C6BC0' },
  { id: 'credit', label: 'Credit card', icon: 'card-outline', tint: '#FFEBEE', color: '#D93365' },
  { id: 'report', label: 'Transaction report', icon: 'document-text-outline', tint: '#E3F2FD', color: '#3F51B5' },
  { id: 'beneficiaries', label: 'Beneficiary', icon: 'people-outline', tint: '#FFEBEE', color: '#D93365' },
] as const;

const navItems = [
  { route: 'Search', icon: 'search-outline' },
  { route: 'Message', icon: 'mail-outline' },
  { route: 'Setting', icon: 'settings-outline' },
] as const;

const debitTitles = {
  withdraw: 'Withdrawal',
  mobile: 'Mobile prepaid',
  savings: 'Save online',
  bill: 'Bill payment',
  credit: 'Credit card payment',
};

type Shortcut = (typeof shortcuts)[number]['id'];
type Page = Exclude<Shortcut, 'transfer'>;
type Route = (typeof navItems)[number]['route'];
type DebitKind = keyof typeof debitTitles;

type BankingState = {
  accounts: Account[];
  cards: BankCard[];
  transactions: Transaction[];
  savings: number;
};

export default function HomeScreen({
  navigation,
}: {
  navigation: {
    navigate: (route: Route) => void;
    dispatch: (action: ReturnType<typeof StackActions.push>) => void;
  };
}) {
  const [page, setPage] = useState<Page | null>(null);
  const [openingCardId, setOpeningCardId] = useState<string | null>(null);
  const nextId = useRef(1);

  const [banking, setBanking] = useState<BankingState>({
    accounts: initialAccounts,
    cards: initialCards,
    transactions: initialTransactions,
    savings: 0,
  });

  const mainCard = banking.cards[0];
  const sources = sourceList(banking.accounts, banking.cards);

  function close() {
    setPage(null);
  }

  function openAccounts(cardId: string | null = null) {
    setOpeningCardId(cardId);
    setPage('accounts');
  }

  function openShortcut(id: Shortcut) {
    if (id === 'transfer') {
      navigation.dispatch(StackActions.push('Transfer'));
      return;
    }

    if (id === 'accounts') {
      openAccounts();
      return;
    }

    setPage(id);
  }

  function addCard() {
    const number = nextId.current++;
    const ending = String(8000 + number).slice(-4);

    setBanking((current) => ({
      ...current,
      cards: [
        ...current.cards,
        { id: `card-${number}`, ending, brand: 'Mastercard', balance: 0 },
      ],
    }));
  }

  function removeCard(id: string) {
    setBanking((current) => ({
      ...current,
      cards: current.cards.filter((card) => card.id !== id),
    }));
  }

  function debit(kind: DebitKind, sourceId: string, amount: number) {
    const id = `transaction-${nextId.current++}`;
    const cents = Math.round(amount * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0) return;

    setBanking((current) => {
      const source = sourceList(current.accounts, current.cards)
        .find((item) => item.id === sourceId);

      if (!source) return current;

      const remaining = Math.round(source.balance * 100) - cents;
      if (remaining < 0) return current;

      const transaction: Transaction = {
        id,
        title: debitTitles[kind],
        date: 'Today',
        amount: -cents / 100,
        success: true,
      };

      return {
        accounts: current.accounts.map((account) =>
          account.id === sourceId
            ? { ...account, balance: remaining / 100 }
            : account,
        ),
        cards: current.cards.map((card) =>
          card.id === sourceId
            ? { ...card, balance: remaining / 100 }
            : card,
        ),
        savings: kind === 'savings'
          ? (Math.round(current.savings * 100) + cents) / 100
          : current.savings,
        transactions: [transaction, ...current.transactions],
      };
    });
  }

  function renderPage() {
    switch (page) {
      case 'accounts':
        return (
          <AccountCardScreen
            accounts={banking.accounts}
            cards={banking.cards}
            initialTab={openingCardId ? 'Card' : 'Account'}
            initialCardId={openingCardId}
            onAddCard={addCard}
            onDeleteCard={removeCard}
            onClose={close}
          />
        );

      case 'withdraw':
        return (
          <WithdrawScreen
            sources={sources}
            onClose={close}
            onComplete={(id, amount) => debit('withdraw', id, amount)}
          />
        );

      case 'mobile':
        return (
          <MobilePrepaidScreen
            sources={sources}
            onClose={close}
            onComplete={(id, amount) => debit('mobile', id, amount)}
          />
        );

      case 'bills':
        return (
          <PayBillScreen
            sources={sources}
            onClose={close}
            onPay={(id, amount) => debit('bill', id, amount)}
          />
        );

      case 'savings':
        return (
          <SaveOnlineScreen
            sources={sources}
            cards={banking.cards}
            balance={banking.savings}
            onAddCard={addCard}
            onClose={close}
            onSave={(id, amount) => debit('savings', id, amount)}
          />
        );

      case 'credit':
        return (
          <CreditCardScreen
            card={mainCard}
            sources={sources}
            onClose={close}
            onPay={(id, amount) => debit('credit', id, amount)}
          />
        );

      case 'report':
        return (
          <TransactionReportScreen
            card={mainCard}
            transactions={banking.transactions}
            onClose={close}
          />
        );

      case 'beneficiaries':
        return <BeneficiaryScreen onClose={close} />;

      default:
        return null;
    }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Image source={avatar} style={styles.avatar} />
        <Text style={styles.greeting}>Hi, Push Puttichai</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={styles.iconButton}
          onPress={() => navigation.navigate('Message')}
        >
          <Ionicons name="notifications" size={24} color={WHITE} />
          <View pointerEvents="none" style={styles.badge} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {mainCard && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open card details"
            style={styles.card}
            onPress={() => openAccounts(mainCard.id)}
          >
            <BankCardFace card={mainCard} stacked />
          </Pressable>
        )}

        <View style={styles.grid}>
          {shortcuts.map(({ id, label, icon, color, tint }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => openShortcut(id)}
              style={styles.shortcut}
            >
              <View style={[styles.shortcutIcon, { backgroundColor: tint }]}>
                <Ionicons name={icon} color={color} size={24} />
              </View>
              <Text style={styles.shortcutText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.navArea}>
        <View style={styles.nav}>
          <View
            accessible
            accessibilityLabel="Home"
            accessibilityState={{ selected: true }}
            style={styles.activeNav}
          >
            <Ionicons name="home" size={19} color={WHITE} />
            <Text style={styles.activeLabel}>Home</Text>
          </View>

          {navItems.map(({ route, icon }) => (
            <Pressable
              key={route}
              accessibilityRole="button"
              accessibilityLabel={route}
              style={styles.iconButton}
              onPress={() => navigation.navigate(route)}
            >
              <Ionicons name={icon} size={23} color={MUTED} />
            </Pressable>
          ))}
        </View>
      </SafeAreaView>

      {renderPage()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PURPLE },
  header: {
    minHeight: 102,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    gap: 13,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: WHITE,
  },
  greeting: { flex: 1, color: WHITE, fontSize: 19, fontWeight: '700' },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF4267',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#FEFEFE',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  content: { paddingTop: 20, paddingBottom: 14 },
  card: { marginHorizontal: 24, marginBottom: 18 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  shortcut: {
    width: '31%',
    minHeight: 101,
    marginBottom: 13,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: WHITE,
    shadowColor: '#242043',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 2,
  },
  shortcutIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  shortcutText: {
    color: INK,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  navArea: {
    backgroundColor: WHITE,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E9E8EF',
  },
  nav: {
    minHeight: 56,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  activeNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: PURPLE,
    borderRadius: 24,
  },
  activeLabel: { color: WHITE, fontSize: 14, fontWeight: '700' },
});