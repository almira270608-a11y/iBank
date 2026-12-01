import React, { useRef, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ActionButton,
  cleanPhone,
  money,
  OperationHeader,
  OperationInput,
  parseAmount,
  PURPLE,
  SourceField,
  SummaryField,
  ui,
} from './HomeOperationUI';
import type { HomeOperationProps } from './HomeOperationUI';

const illustration = require('../assets/payment-success.png');

type Step = 'form' | 'confirm' | 'success';

export default function MobilePrepaidScreen({
  sources,
  onClose,
  onComplete,
}: HomeOperationProps) {
  const [step, setStep] = useState<Step>('form');
  const [sourceId, setSourceId] = useState<string>();
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [verified, setVerified] = useState(false);
  const completed = useRef(false);

  const source = sources.find((item) => item.id === sourceId);
  const value = parseAmount(amount);
  const overBalance = source !== undefined && value > source.balance;
  const canContinue =
    source !== undefined &&
    /^\+?\d{8,15}$/.test(phone) &&
    value > 0 &&
    !overBalance;

  function goBack() {
    Keyboard.dismiss();

    if (step === 'confirm') {
      setVerified(false);
      setStep('form');
      return;
    }

    onClose();
  }

  function reviewPayment() {
    if (!canContinue) return;
    Keyboard.dismiss();
    setVerified(false);
    setStep('confirm');
  }

  function verifyTouchId() {
    Alert.alert('Touch ID for CoBank', 'Simulate Touch ID verification?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Verify', onPress: () => setVerified(true) },
    ]);
  }

  function confirmPayment() {
    if (!source || !canContinue || !verified || completed.current) return;

    completed.current = true;
    onComplete(source.id, value);
    setStep('success');
  }

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={goBack}
    >
      <SafeAreaView style={ui.screen}>
        <StatusBar barStyle="dark-content" />

        {step !== 'success' && (
          <OperationHeader
            title={step === 'form' ? 'Mobile prepaid' : 'Confirm'}
            onBack={goBack}
          />
        )}

        {step === 'form' && (
          <KeyboardAvoidingView
            style={ui.grow}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
            >
              <Text style={styles.formTitle}>Recharge the phone</Text>

              <SourceField
                sources={sources}
                selected={source}
                onSelect={setSourceId}
                onOpen={Keyboard.dismiss}
              />

              {source && (
                <Text style={styles.balance}>
                  Available balance: {money(source.balance)}
                </Text>
              )}

              <Text style={ui.label}>Phone number</Text>
              <OperationInput
                label="Phone number"
                value={phone}
                onChangeText={(text) => setPhone(cleanPhone(text))}
                keyboardType="phone-pad"
              />

              <Text style={ui.label}>Amount</Text>
              <OperationInput
                label="Amount"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                maxLength={12}
              />

              {overBalance && (
                <Text style={ui.error}>
                  Amount exceeds your available balance.
                </Text>
              )}

              <ActionButton
                title="Continue"
                disabled={!canContinue}
                onPress={reviewPayment}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        )}

        {step === 'confirm' && (
          <ScrollView contentContainerStyle={styles.confirmContent}>
            <View>
              <Text style={ui.label}>Confirm transaction information</Text>
              <SummaryField label="From" value={source?.label ?? '—'} />
              <SummaryField label="To" value={phone} />
              <SummaryField label="Amount" value={money(value)} />

              <Text style={ui.label}>Use Touch ID to verify transaction</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Verify with Touch ID"
                onPress={verifyTouchId}
                style={styles.touch}
              >
                <Ionicons name="finger-print-outline" size={55} color={PURPLE} />
                {verified && <Text style={ui.accent}>Verified</Text>}
              </Pressable>
            </View>

            <View style={styles.footer}>
              <ActionButton
                title="Confirm"
                disabled={!verified || !canContinue}
                onPress={confirmPayment}
              />
            </View>
          </ScrollView>
        )}

        {step === 'success' && (
          <ScrollView contentContainerStyle={styles.successContent}>
            <Image
              source={illustration}
              style={styles.illustration}
              resizeMode="contain"
              accessible={false}
            />
            <Text accessibilityRole="header" style={styles.successTitle}>
              Payment success!
            </Text>
            <Text style={styles.successText}>
              You have successfully paid mobile prepaid!
            </Text>
            <ActionButton title="Confirm" onPress={onClose} />
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  formTitle: {
    color: '#282730',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  balance: {
    color: PURPLE,
    fontSize: 12,
    marginTop: -5,
    marginBottom: 12,
  },
  confirmContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 22,
  },
  touch: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  footer: {
    paddingTop: 20,
  },
  successContent: {
    paddingHorizontal: 20,
    paddingTop: 42,
    paddingBottom: 24,
  },
  illustration: {
    width: '100%',
    maxWidth: 327,
    aspectRatio: 327 / 204,
    alignSelf: 'center',
    marginBottom: 22,
  },
  successTitle: {
    color: PURPLE,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  successText: {
    color: '#282730',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 28,
  },
});