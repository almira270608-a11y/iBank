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
  ui,
  WHITE,
} from './HomeOperationUI';
import type { HomeOperationProps } from './HomeOperationUI';

const illustration = require('../assets/transfer-success.png');
const presets = [10, 50, 100, 150, 200];

export default function WithdrawScreen({
  sources,
  onClose,
  onComplete,
}: HomeOperationProps) {
  const [sourceId, setSourceId] = useState<string>();
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState(false);
  const [checking, setChecking] = useState(false);
  const verificationOpen = useRef(false);

  const source = sources.find((item) => item.id === sourceId);
  const value = parseAmount(amount);
  const overBalance = source !== undefined && value > source.balance;
  const canVerify =
    source !== undefined &&
    /^\+?\d{8,15}$/.test(phone) &&
    value > 0 &&
    !overBalance &&
    !checking;

  function close() {
    Keyboard.dismiss();
    onClose();
  }

  function verify() {
    if (!source || !canVerify || verificationOpen.current) return;

    Keyboard.dismiss();
    verificationOpen.current = true;
    setChecking(true);

    Alert.alert(
      'Verify withdrawal',
      `${source.label}\n${phone}\n${money(value)}`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            verificationOpen.current = false;
            setChecking(false);
          },
        },
        {
          text: 'Confirm',
          onPress: () => {
            if (!verificationOpen.current) return;
            verificationOpen.current = false;
            onComplete(source.id, value);
            Alert.alert(
              'Withdrawal successful!',
              `Demo withdrawal of ${money(value)}.`,
              [{ text: 'Done', onPress: close }],
              { cancelable: false },
            );
          },
        },
      ],
      { cancelable: false },
    );
  }

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={close}
    >
      <SafeAreaView style={ui.screen}>
        <StatusBar barStyle="dark-content" />
        <OperationHeader title="Withdraw" onBack={close} />

        <KeyboardAvoidingView
          style={ui.grow}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View>
              <Image
                source={illustration}
                style={styles.illustration}
                resizeMode="contain"
                accessible={false}
              />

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

              <OperationInput
                label="Phone number"
                value={phone}
                onChangeText={(text) => setPhone(cleanPhone(text))}
                keyboardType="phone-pad"
              />

              <Text style={ui.label}>Choose amount</Text>

              {customAmount ? (
                <>
                  <OperationInput
                    label="Amount"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="decimal-pad"
                    maxLength={12}
                  />
                  <Pressable
                    accessibilityRole="button"
                    style={styles.reset}
                    onPress={() => {
                      setAmount('');
                      setCustomAmount(false);
                    }}
                  >
                    <Text style={ui.accent}>Choose a preset amount</Text>
                  </Pressable>
                </>
              ) : (
                <View style={styles.presets}>
                  {presets.map((preset) => {
                    const selected = amount === String(preset);

                    return (
                      <Pressable
                        key={preset}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={[styles.preset, selected && styles.selected]}
                        onPress={() => setAmount(String(preset))}
                      >
                        <Text style={selected ? styles.selectedText : ui.text}>
                          {money(preset)}
                        </Text>
                      </Pressable>
                    );
                  })}

                  <Pressable
                    accessibilityRole="button"
                    style={styles.preset}
                    onPress={() => {
                      setAmount('');
                      setCustomAmount(true);
                    }}
                  >
                    <Text style={ui.text}>Other</Text>
                  </Pressable>
                </View>
              )}

              {overBalance && (
                <Text style={ui.error}>
                  Amount exceeds your available balance.
                </Text>
              )}
            </View>

            <View style={styles.footer}>
              <ActionButton
                title="Verify"
                disabled={!canVerify}
                onPress={verify}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  illustration: {
    width: '100%',
    maxWidth: 342,
    aspectRatio: 342 / 199,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 28,
  },
  balance: {
    color: PURPLE,
    fontSize: 12,
    marginTop: -5,
    marginBottom: 12,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  preset: {
    width: '31%',
    minHeight: 49,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#EDEBF2',
    backgroundColor: WHITE,
    shadowColor: PURPLE,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  selected: {
    borderColor: PURPLE,
    backgroundColor: PURPLE,
  },
  selectedText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: '700',
  },
  reset: {
    paddingVertical: 8,
  },
  footer: {
    paddingTop: 22,
  },
});