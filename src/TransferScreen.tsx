import React, { useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { ImageSourcePropType, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#3023AE';
const ORANGE = '#FFAA24';
const BALANCE = 10000;
const FEE = 10;
const DEMO_OTP = '6789';

const successIllustration = require('../assets/transfer-success.png');

const accounts = [
  'VISA **** **** **** 1234',
  'Account **** **** 5689',
];

const banks = [
  'Fifth Third',
  'Bank of the West',
  'Wells Fargo',
  'JPMorgan Chase',
  'US Bank',
  'HSBC',
  'Citibank',
  'American Express',
];

const branches = ['New York', 'Chicago', 'Los Angeles'];

const transferTypes = [
  { id: 'card', label: 'Transfer via card number', icon: 'card-outline' },
  { id: 'same_bank', label: 'Transfer to the same bank', icon: 'person-outline' },
  { id: 'other_bank', label: 'Transfer to another bank', icon: 'business-outline' },
] as const;

const methods = ['OTP', 'Touch ID', 'Face ID'] as const;

const pickerTitles = {
  account: 'Choose account/card',
  bank: 'Choose beneficiary bank',
  branch: 'Choose branch',
  beneficiary: 'Find beneficiary',
};

type TransferType = (typeof transferTypes)[number]['id'];
type Method = (typeof methods)[number];
type Picker = keyof typeof pickerTitles;
type Stage = 'form' | 'confirm' | 'success';

type Recipient = {
  id: string;
  name: string;
  card: string;
  bank?: string;
  branch?: string;
  image?: ImageSourcePropType;
};

type Option = {
  id: string;
  label: string;
  selected: boolean;
  select: () => void;
};

const initialRecipients: Recipient[] = [
  {
    id: 'emma',
    name: 'Emma',
    card: '0123456789109',
    bank: 'Citibank',
    branch: 'New York',
    image: require('../assets/фиона.png'),
  },
  {
    id: 'justin',
    name: 'Justin',
    card: '12356478990',
    bank: 'US Bank',
    branch: 'Chicago',
    image: require('../assets/осел.png'),
  },
];

function dollars(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={10}
        onPress={onBack}
      >
        <Ionicons name="chevron-back" size={24} color="#151526" />
      </TouchableOpacity>
      <Text accessibilityRole="header" style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

function Button({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.buttonDisabled]}
    >
      <Text style={[styles.buttonText, disabled && styles.disabledText]}>{title}</Text>
    </TouchableOpacity>
  );
}

function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor="#777782"
      style={styles.field}
      {...props}
    />
  );
}

function Select({
  label,
  value,
  onPress,
  disabled = false,
}: {
  label: string;
  value: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}, ${value}` : label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={[styles.field, styles.select, disabled && styles.faded]}
      >
        <Text style={value ? styles.value : styles.muted}>{value || label}</Text>
        <Ionicons name="chevron-forward" size={17} color="#777782" />
      </TouchableOpacity>
    </View>
  );
}

export default function TransferScreen({
  navigation,
}: {
  navigation: { goBack: () => void };
}) {
  const [stage, setStage] = useState<Stage>('form');
  const [picker, setPicker] = useState<Picker | null>(null);
  const [query, setQuery] = useState('');

  const [account, setAccount] = useState(accounts[0]);
  const [type, setType] = useState<TransferType>('card');
  const [recipients, setRecipients] = useState(initialRecipients);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [card, setCard] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [bank, setBank] = useState('');
  const [branch, setBranch] = useState('');
  const [saveRecipient, setSaveRecipient] = useState(false);

  const [method, setMethod] = useState<Method>('OTP');
  const [otpRequested, setOtpRequested] = useState(false);
  const [otp, setOtp] = useState('');
  const [biometricVerified, setBiometricVerified] = useState(false);

  const otherBank = type === 'other_bank';
  const noteLabel = otherBank ? 'Note' : 'Content';
  const amountValue = Number(amount.replace(',', '.'));
  const validAmount = /^\d+(?:[.,]\d{1,2})?$/.test(amount) && amountValue > 0;
  const overBalance = validAmount && amountValue + FEE > BALANCE;
  const canContinue =
    name.trim().length > 0 &&
    /^\d{10,19}$/.test(card) &&
    validAmount &&
    !overBalance &&
    (!otherBank || (bank.length > 0 && branch.length > 0));

  const verified = method === 'OTP'
    ? otpRequested && otp === DEMO_OTP
    : biometricVerified;

  function openPicker(next: Picker) {
    Keyboard.dismiss();
    setQuery('');
    setPicker(next);
  }

  function chooseRecipient(recipient: Recipient) {
    setSelectedId(recipient.id);
    setName(recipient.name);
    setCard(recipient.card);
    setBank(recipient.bank ?? '');
    setBranch(recipient.branch ?? '');
    setSaveRecipient(false);
  }

  function clearRecipient() {
    setSelectedId(null);
    setName('');
    setCard('');
    setBank('');
    setBranch('');
    setSaveRecipient(false);
  }

  function chooseBank(next: string) {
    if (next === bank) return;
    setBank(next);
    setBranch('');
    setSelectedId(null);
  }

  function changeMethod(next: Method) {
    setMethod(next);
    setOtpRequested(false);
    setOtp('');
    setBiometricVerified(false);
  }

  function startConfirmation() {
    if (!canContinue) return;
    Keyboard.dismiss();
    changeMethod('OTP');
    setStage('confirm');
  }

  function verifyBiometric() {
    Alert.alert(method, 'Simulate biometric verification for this demo transfer?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Verify', onPress: () => setBiometricVerified(true) },
    ]);
  }

  function completeTransfer() {
    if (stage !== 'confirm' || !canContinue || !verified) return;
    Keyboard.dismiss();

    if (saveRecipient) {
      const recipient: Recipient = {
        id: `${otherBank ? bank : 'card'}-${card}`,
        name: name.trim(),
        card,
        bank: otherBank ? bank : undefined,
        branch: otherBank ? branch : undefined,
      };

      setRecipients((current) => {
        const exists = current.some(
          (person) => person.card === recipient.card && person.bank === recipient.bank,
        );
        return exists ? current : [...current, recipient];
      });
    }

    setStage('success');
  }

  function closeConfirmation() {
    if (stage === 'success') {
      clearRecipient();
      setAmount('');
      setNote('');
    }
    setStage('form');
  }

  const details = [
    { label: 'From', value: `**** **** ${account.slice(-4)}` },
    { label: 'To', value: name.trim() },
    ...(otherBank
      ? [{ label: 'Beneficiary bank', value: bank }, { label: 'Branch', value: branch }]
      : []),
    { label: 'Card number', value: card },
    { label: 'Transaction fee', value: dollars(FEE) },
    { label: noteLabel, value: note.trim() || '—' },
    { label: 'Amount', value: validAmount ? dollars(amountValue) : '—' },
  ];

  function makeOptions(
    values: string[],
    selected: string,
    onSelect: (value: string) => void,
  ): Option[] {
    return values.map((value) => ({
      id: value,
      label: value,
      selected: selected === value,
      select: () => onSelect(value),
    }));
  }

  let options: Option[] = [];

  switch (picker) {
    case 'account':
      options = makeOptions(accounts, account, setAccount);
      break;
    case 'bank':
      options = makeOptions(banks, bank, chooseBank);
      break;
    case 'branch':
      options = makeOptions(branches, branch, (value) => {
        setBranch(value);
        setSelectedId(null);
      });
      break;
    case 'beneficiary':
      options = recipients.map((recipient) => ({
        id: recipient.id,
        label: recipient.name,
        selected: recipient.id === selectedId,
        select: () => chooseRecipient(recipient),
      }));
      break;
  }

  const visibleOptions = options.filter(({ label }) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Transfer" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Select
          label="Choose account/card"
          value={account}
          onPress={() => openPicker('account')}
        />
        <Text style={styles.balance}>Available balance: {dollars(BALANCE)}</Text>

        <Text style={styles.label}>Choose transaction</Text>
        <ScrollView
          horizontal
          contentContainerStyle={styles.cards}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {transferTypes.map((item) => {
            const active = item.id === type;

            return (
              <TouchableOpacity
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setType(item.id)}
                style={[
                  styles.typeCard,
                  active && styles.active,
                  active && item.id === 'other_bank' && styles.otherBankActive,
                ]}
              >
                <Ionicons name={item.icon} size={24} color={active ? '#FFF' : PURPLE} />
                <Text style={[styles.typeText, active && styles.white]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.beneficiaryHeader}>
          <Text style={[styles.label, styles.noMargin]}>Choose beneficiary</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => openPicker('beneficiary')}
          >
            <Text style={styles.link}>Find beneficiary</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          contentContainerStyle={styles.cards}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Enter a new beneficiary"
            style={styles.personCard}
            onPress={clearRecipient}
          >
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="add" size={24} color={PURPLE} />
            </View>
          </TouchableOpacity>

          {recipients.map((recipient) => {
            const active = recipient.id === selectedId;

            return (
              <TouchableOpacity
                key={recipient.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => chooseRecipient(recipient)}
                style={[styles.personCard, active && styles.active]}
              >
                {recipient.image ? (
                  <Image source={recipient.image} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.link}>{recipient.name.charAt(0).toUpperCase()}</Text>
                  </View>
                )}
                <Text numberOfLines={1} style={[styles.personName, active && styles.white]}>
                  {recipient.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.form}>
          {otherBank && (
            <>
              <Select label="Choose bank" value={bank} onPress={() => openPicker('bank')} />
              <Select
                label="Choose branch"
                value={branch}
                disabled={!bank}
                onPress={() => openPicker('branch')}
              />
            </>
          )}

          <Field
            label="Name"
            value={name}
            onChangeText={(value) => {
              setName(value);
              setSelectedId(null);
            }}
          />
          <Field
            label="Card number"
            value={card}
            keyboardType="number-pad"
            onChangeText={(value) => {
              setCard(value.replace(/\D/g, '').slice(0, 19));
              setSelectedId(null);
            }}
          />
          <Field label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
          {overBalance && (
            <Text style={styles.error}>Amount and fee exceed your available balance.</Text>
          )}
          <Field label={noteLabel} value={note} onChangeText={setNote} />

          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: saveRecipient }}
            style={styles.checkboxRow}
            onPress={() => setSaveRecipient((current) => !current)}
          >
            <View style={[styles.checkbox, saveRecipient && styles.checked]}>
              {saveRecipient && <Ionicons name="checkmark" size={15} color="#FFF" />}
            </View>
            <Text style={styles.value}>Save to directory of beneficiary</Text>
          </TouchableOpacity>

          <Button title="Confirm" disabled={!canContinue} onPress={startConfirmation} />
        </View>
      </ScrollView>

      <Modal
        transparent
        animationType="fade"
        visible={picker !== null}
        onRequestClose={() => setPicker(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>{picker ? pickerTitles[picker] : ''}</Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={8}
                onPress={() => setPicker(null)}
              >
                <Ionicons name="close" size={22} color="#151526" />
              </TouchableOpacity>
            </View>

            {(picker === 'bank' || picker === 'beneficiary') && (
              <Field label="Search" value={query} onChangeText={setQuery} />
            )}

            <ScrollView keyboardShouldPersistTaps="handled" style={styles.optionList}>
              {visibleOptions.length === 0 && <Text style={styles.muted}>No results</Text>}
              {visibleOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: option.selected }}
                  style={styles.option}
                  onPress={() => {
                    option.select();
                    setPicker(null);
                  }}
                >
                  <Text style={styles.value}>{option.label}</Text>
                  {option.selected && <Ionicons name="checkmark" size={18} color={PURPLE} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        visible={stage !== 'form'}
        onRequestClose={closeConfirmation}
      >
        <SafeAreaView style={styles.screen}>
          <Header title="Confirm" onBack={closeConfirmation} />

          {stage === 'success' ? (
            <ScrollView contentContainerStyle={styles.body}>
              <Image
                source={successIllustration}
                style={styles.successIllustration}
                resizeMode="contain"
                accessible={false}
              />

              <Text accessibilityRole="header" style={styles.successTitle}>
                Transfer successful!
              </Text>
              <Text style={styles.successMessage}>
                You have successfully transferred{' '}
                <Text style={styles.successAmount}>{dollars(amountValue)}</Text> to{' '}
                <Text style={styles.link}>{name.trim()}</Text>.
              </Text>

              <Button title="Confirm" onPress={closeConfirmation} />
            </ScrollView>
          ) : (
            <ScrollView
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.sectionHeading}>Confirm transaction information</Text>

              {details.map(({ label, value }) => (
                <View key={label} style={styles.fieldGroup}>
                  <Text style={styles.label}>{label}</Text>
                  <View style={[styles.field, styles.readOnly]}>
                    <Text style={styles.value}>{value}</Text>
                  </View>
                </View>
              ))}

              <Text style={styles.sectionHeading}>Verify transaction</Text>

              <View style={styles.methods}>
                {methods.map((item) => (
                  <TouchableOpacity
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected: method === item }}
                    style={[styles.method, method === item && styles.active]}
                    onPress={() => {
                      if (item !== method) changeMethod(item);
                    }}
                  >
                    <Text style={[styles.methodText, method === item && styles.white]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {method === 'OTP' ? (
                <>
                  <View style={styles.otpRow}>
                    <View style={styles.otpInput}>
                      <Field
                        label="OTP"
                        value={otp}
                        keyboardType="number-pad"
                        maxLength={4}
                        onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 4))}
                      />
                    </View>
                    <Button
                      title="Get OTP"
                      onPress={() => {
                        setOtpRequested(true);
                        setOtp('');
                      }}
                    />
                  </View>
                  {otpRequested && <Text style={styles.label}>Demo code: {DEMO_OTP}</Text>}
                  {otpRequested && otp.length === 4 && !verified && (
                    <Text style={styles.error}>Incorrect code.</Text>
                  )}
                </>
              ) : (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Verify with ${method}`}
                  style={styles.biometric}
                  onPress={verifyBiometric}
                >
                  <Ionicons
                    name={method === 'Touch ID' ? 'finger-print-outline' : 'scan-outline'}
                    color={PURPLE}
                    size={52}
                  />
                  <Text style={styles.link}>
                    {biometricVerified ? 'Verified' : 'Tap to verify'}
                  </Text>
                </TouchableOpacity>
              )}

              <Button title="Confirm" disabled={!verified} onPress={completeTransfer} />
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
  },
  headerTitle: { color: '#151526', fontSize: 22, fontWeight: '700' },
  body: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28 },
  label: { color: '#666674', fontSize: 12, marginBottom: 6 },
  noMargin: { marginBottom: 0 },
  value: { color: '#151526', fontSize: 14 },
  muted: { color: '#777782', fontSize: 14 },
  link: { color: PURPLE, fontSize: 13, fontWeight: '700' },
  white: { color: '#FFF' },
  faded: { opacity: 0.55 },
  active: { backgroundColor: PURPLE },
  otherBankActive: { backgroundColor: ORANGE },
  balance: { color: PURPLE, fontSize: 12, fontWeight: '700', marginBottom: 20 },
  fieldGroup: { marginBottom: 12 },
  field: {
    minHeight: 44,
    backgroundColor: '#FFF',
    borderColor: '#DEDEE6',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#151526',
    marginBottom: 10,
  },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  readOnly: { justifyContent: 'center', marginBottom: 0 },
  cards: { gap: 10, paddingTop: 4, paddingBottom: 16 },
  typeCard: {
    width: 112,
    height: 93,
    borderRadius: 14,
    backgroundColor: '#EEEEF2',
    padding: 12,
    justifyContent: 'space-between',
  },
  typeText: { color: '#302C4C', fontSize: 12, fontWeight: '600' },
  beneficiaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  personCard: {
    width: 78,
    height: 86,
    borderRadius: 14,
    backgroundColor: '#F8F8FC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    gap: 5,
  },
  personName: { color: '#151526', fontSize: 12, fontWeight: '600' },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  avatarPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EEEDF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: { backgroundColor: '#FAFAFD', padding: 12, borderRadius: 16 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: '#BDBDCA',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { borderColor: PURPLE, backgroundColor: PURPLE },
  button: {
    minHeight: 44,
    backgroundColor: PURPLE,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: { backgroundColor: '#F0EFF8' },
  buttonText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  disabledText: { color: '#777687' },
  error: { color: '#AB2446', fontSize: 12, marginBottom: 10 },
  sectionHeading: { color: '#666674', fontSize: 13, marginBottom: 12 },
  methods: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  method: {
    flex: 1,
    backgroundColor: '#F0EFF8',
    borderRadius: 9,
    alignItems: 'center',
    paddingVertical: 10,
  },
  methodText: { color: PURPLE, fontSize: 12, fontWeight: '700' },
  otpRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  otpInput: { flex: 1 },
  biometric: { alignItems: 'center', paddingVertical: 16, gap: 6 },
  successIllustration: {
    width: '100%',
    maxWidth: 342,
    aspectRatio: 342 / 199,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  successTitle: {
    color: PURPLE,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  successMessage: {
    color: '#151526',
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 22,
  },
  successAmount: { color: '#CF2E50', fontWeight: '700' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 20, 32, 0.38)',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    maxHeight: '90%',
  },
  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dialogTitle: { color: '#151526', fontSize: 16, fontWeight: '700' },
  optionList: { maxHeight: 300 },
  option: {
    minHeight: 44,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#DEDEE6',
  },
});