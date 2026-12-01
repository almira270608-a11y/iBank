import React, { useState } from 'react';
import { Image, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { BankCardFace } from './AccountCardScreen';
import type { BankCard } from './HomeBankingData';
import {
  ActionButton, money, OperationInput, parseAmount, SourceField, ui,
} from './HomeOperationUI';
import type { PaymentSource } from './HomeOperationUI';
import { detailStyles as detail, HomeScreenModal, SuccessPanel } from './HomeCheckout';

const savingsImage = require('../assets/savings.png');
const addImage = require('../assets/savings-add.png');
const managementImage = require('../assets/savings-management.png');

const terms = [
  { months: 3, rate: 4 },
  { months: 6, rate: 4.5 },
  { months: 12, rate: 5 },
  { months: 16, rate: 5.5 },
  { months: 24, rate: 6 },
].map((term) => ({
  ...term,
  id: String(term.months),
  label: `${term.months} months (Interest rate ${term.rate}%)`,
  balance: 0,
}));

type Deposit = {
  id: string;
  source: string;
  amount: number;
  from: string;
  to: string;
  months: number;
  rate: number;
};

type Step = 'menu' | 'add' | 'cards' | 'management' | 'success';
let savedDeposits: Deposit[] = [];

export default function SaveOnlineScreen({
  sources,
  cards,
  balance,
  onClose,
  onAddCard,
  onSave,
}: {
  sources: PaymentSource[];
  cards: BankCard[];
  balance: number;
  onClose: () => void;
  onAddCard: () => void;
  onSave: (id: string, amount: number) => void;
}) {
  const [step, setStep] = useState<Step>('menu');
  const [sourceId, setSourceId] = useState<string>();
  const [termId, setTermId] = useState<string>();
  const [amount, setAmount] = useState('');
  const source = sources.find((item) => item.id === sourceId);
  const term = terms.find((item) => item.id === termId);
  const value = parseAmount(amount);
  const canSave = source !== undefined && term !== undefined && value >= 1000 && value <= source.balance;

  const titles: Record<Step, string> = {
    menu: 'Save online',
    add: 'Add',
    cards: 'Choose card',
    management: 'Management',
    success: 'Save online',
  };

  function back() {
    Keyboard.dismiss();
    if (step === 'menu') onClose();
    else setStep(step === 'cards' ? 'add' : 'menu');
  }

  function save() {
    if (!canSave || !source || !term) return;

    Keyboard.dismiss();
    const from = new Date();
    const to = new Date(from);
    const day = to.getDate();
    to.setDate(1);
    to.setMonth(to.getMonth() + term.months);
    const lastDay = new Date(to.getFullYear(), to.getMonth() + 1, 0).getDate();
    to.setDate(Math.min(day, lastDay));

    onSave(source.id, value);
    savedDeposits = [{
      id: `${from.getTime()}-${savedDeposits.length}`,
      source: source.label,
      amount: value,
      from: from.toLocaleDateString('en-GB'),
      to: to.toLocaleDateString('en-GB'),
      months: term.months,
      rate: term.rate,
    }, ...savedDeposits];

    setAmount('');
    setStep('success');
  }

  return (
    <HomeScreenModal title={titles[step]} onBack={back}>
      {step === 'menu' && (
        <>
          <Pressable
            accessibilityRole="button"
            style={[detail.panel, detail.row]}
            onPress={() => {
              setSourceId(undefined);
              setTermId(undefined);
              setAmount('');
              setStep('add');
            }}
          >
            <View>
              <Text style={detail.title}>Add</Text>
              <Text style={ui.label}>Add new save online account</Text>
            </View>
            <Image source={addImage} style={styles.icon} resizeMode="contain" accessible={false} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={[detail.panel, detail.row]}
            onPress={() => setStep('management')}
          >
            <View>
              <Text style={detail.title}>Management</Text>
              <Text style={ui.label}>Manage your save online account</Text>
            </View>
            <Image source={managementImage} style={styles.icon} resizeMode="contain" accessible={false} />
          </Pressable>
        </>
      )}

      {step === 'add' && (
        <>
          <Image source={savingsImage} style={detail.illustration} resizeMode="contain" accessible={false} />
          <View style={detail.panel}>
            <Pressable
              accessibilityRole="button"
              style={ui.field}
              onPress={() => {
                Keyboard.dismiss();
                setStep('cards');
              }}
            >
              <Text style={source ? ui.text : ui.mutedText}>{source?.label ?? 'Choose account/card'}</Text>
            </Pressable>
            {source && <Text style={ui.label}>Available balance: {money(source.balance)}</Text>}

            <SourceField
              sources={terms}
              selected={term}
              onOpen={Keyboard.dismiss}
              onSelect={setTermId}
              label="Choose time deposit"
            />

            <OperationInput
              label="Amount (At least $1000)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              maxLength={12}
            />
            {source && value > source.balance && <Text style={ui.error}>Insufficient balance.</Text>}
            <ActionButton title="Verify" disabled={!canSave} onPress={save} />
          </View>
        </>
      )}

      {step === 'cards' && (
        <>
          {cards.map((card) => (
            <Pressable
              key={card.id}
              accessibilityRole="button"
              accessibilityLabel={`Choose card ending in ${card.ending}`}
              style={styles.card}
              onPress={() => {
                setSourceId(card.id);
                setStep('add');
              }}
            >
              <BankCardFace card={card} />
            </Pressable>
          ))}
          <ActionButton title="Add new card" onPress={onAddCard} />
          {sources.filter((item) => !cards.some((card) => card.id === item.id)).map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              style={[ui.field, styles.account]}
              onPress={() => {
                setSourceId(item.id);
                setStep('add');
              }}
            >
              <Text style={ui.text}>{item.label}</Text>
            </Pressable>
          ))}
        </>
      )}

      {step === 'management' && (
        <>
          <Text style={detail.title}>Savings balance: {money(balance)}</Text>
          {savedDeposits.length === 0 && <Text style={ui.label}>No deposits yet.</Text>}
          {savedDeposits.map((deposit) => (
            <View key={deposit.id} style={detail.panel}>
              <Text style={detail.title}>{deposit.source}</Text>
              {[
                ['From', deposit.from],
                ['To', deposit.to],
                ['Time deposit', `${deposit.months} months`],
                ['Interest rate', `${deposit.rate}%`],
                ['Amount', money(deposit.amount)],
              ].map(([label, value]) => (
                <View key={label} style={detail.row}>
                  <Text style={ui.mutedText}>{label}</Text>
                  <Text style={ui.accent}>{value}</Text>
                </View>
              ))}
            </View>
          ))}
        </>
      )}

      {step === 'success' && (
        <SuccessPanel
          title="Save online successfully!"
          message="You have successfully opened a demo deposit."
          image={savingsImage}
          onConfirm={() => setStep('menu')}
        />
      )}
    </HomeScreenModal>
  );
}

const styles = StyleSheet.create({
  icon: { width: 65, height: 57 },
  card: { marginBottom: 14 },
  account: { marginTop: 12 },
});