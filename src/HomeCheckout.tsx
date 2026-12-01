import React, { useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ActionButton,
  money,
  OperationHeader,
  OperationInput,
  PURPLE,
  SourceField,
  ui,
  WHITE,
} from './HomeOperationUI';
import type { PaymentSource } from './HomeOperationUI';

const DEMO_OTP = '23798';

export type PaymentProps = {
  sources: PaymentSource[];
  onClose: () => void;
  onPay: (id: string, amount: number) => void;
};

export function HomeScreenModal({
  title,
  onBack,
  children,
}: React.PropsWithChildren<{ title: string; onBack: () => void }>) {
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onBack}>
      <SafeAreaView style={ui.screen}>
        <StatusBar barStyle="dark-content" />
        <OperationHeader title={title} onBack={onBack} />
        <KeyboardAvoidingView
          style={ui.grow}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

export function Checkout({
  sources,
  total,
  button,
  onPay,
}: {
  sources: PaymentSource[];
  total: number;
  button: string;
  onPay: PaymentProps['onPay'];
}) {
  const [sourceId, setSourceId] = useState<string>();
  const [requested, setRequested] = useState(false);
  const [otp, setOtp] = useState('');
  const submitted = useRef(false);
  const source = sources.find((item) => item.id === sourceId);
  const canRequest = source !== undefined && total > 0 && source.balance >= total;
  const canPay = canRequest && requested && otp === DEMO_OTP;

  function pay() {
    if (!source || !canPay || submitted.current) return;
    submitted.current = true;
    Keyboard.dismiss();
    onPay(source.id, total);
  }

  return (
    <View style={styles.checkout}>
      <SourceField
        sources={sources}
        selected={source}
        onOpen={Keyboard.dismiss}
        onSelect={(id) => {
          setSourceId(id);
          setRequested(false);
          setOtp('');
        }}
      />

      {source && (
        <Text style={ui.label}>Available balance: {money(source.balance)}</Text>
      )}
      {source && source.balance < total && (
        <Text style={ui.error}>Insufficient balance.</Text>
      )}

      <Text style={ui.label}>Get OTP to verify transaction</Text>
      <View style={styles.otpRow}>
        <View style={ui.grow}>
          <OperationInput
            label="OTP"
            value={otp}
            onChangeText={(text) => setOtp(text.replace(/\D/g, '').slice(0, 5))}
            keyboardType="number-pad"
            maxLength={5}
            editable={requested}
          />
        </View>
        <ActionButton
          title="Get OTP"
          disabled={!canRequest}
          onPress={() => {
            setRequested(true);
            setOtp('');
          }}
        />
      </View>

      {requested && <Text style={ui.label}>Demo code: {DEMO_OTP}</Text>}
      {requested && otp.length === 5 && otp !== DEMO_OTP && (
        <Text style={ui.error}>Incorrect OTP.</Text>
      )}
      <ActionButton title={button} disabled={!canPay} onPress={pay} />
    </View>
  );
}

export function SuccessPanel({
  title,
  message,
  image,
  onConfirm,
}: {
  title: string;
  message: string;
  image: ImageSourcePropType;
  onConfirm: () => void;
}) {
  return (
    <View>
      <Image source={image} style={styles.illustration} resizeMode="contain" accessible={false} />
      <Text accessibilityRole="header" style={styles.successTitle}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <ActionButton title="Confirm" onPress={onConfirm} />
    </View>
  );
}

export const detailStyles = StyleSheet.create({
  panel: {
    backgroundColor: WHITE,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#EEEAF6',
    padding: 14,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 7,
  },
  title: { fontSize: 15, color: '#282730', fontWeight: '700', marginBottom: 8 },
  negative: { color: '#C82953', fontWeight: '700' },
  illustration: { width: '100%', height: 168, marginBottom: 12 },
  center: { textAlign: 'center', marginBottom: 15 },
});

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 28 },
  checkout: { marginTop: 8 },
  otpRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  illustration: { width: '100%', height: 185, marginVertical: 20 },
  successTitle: {
    color: PURPLE,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    color: '#282730',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 25,
  },
});