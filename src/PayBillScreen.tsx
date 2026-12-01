import React, { useState } from 'react';
import { Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ActionButton, money, OperationInput, PALE, PURPLE, SourceField, ui, WHITE,
} from './HomeOperationUI';
import {
  Checkout, detailStyles as detail, HomeScreenModal, SuccessPanel,
} from './HomeCheckout';
import type { PaymentProps } from './HomeCheckout';

const previewImage = require('../assets/transfer-success.png');
const successImage = require('../assets/payment-success.png');

const bills = [
  { name: 'Electric', fee: 470, image: require('../assets/bill-electric.png') },
  { name: 'Water', fee: 270, image: require('../assets/bill-water.png') },
  { name: 'Mobile', fee: 40, image: require('../assets/bill-mobile.png') },
  { name: 'Internet', fee: 50, image: require('../assets/bill-internet.png') },
] as const;

const companies = [
  { id: 'capl', label: 'Capl Telecom', balance: 0 },
  { id: 'city', label: 'City Internet', balance: 0 },
];

const TAX = 10;
type Bill = (typeof bills)[number];
type Step = 'list' | 'history' | 'historyDetail' | 'code' | 'preview' | 'checkout' | 'success';
type Receipt = {
  id: string;
  month: string;
  date: string;
  success: boolean;
  code: string;
  company?: string;
};

const months = ['October', 'September', 'August', 'July', 'June', 'May'];
const paid: Partial<Record<Bill['name'], Receipt[]>> = {};

function BillDetails({ bill, code, company }: { bill: Bill; code: string; company?: string }) {
  const rows = [
    ['Name', 'Jackson Maine'],
    ['Address', '403 East 4th Street, Santa Ana'],
    ['Phone number', '+8424599721'],
    ['Code', `#${code}`],
    ['From', '01/10/2019'],
    ['To', '01/11/2019'],
  ];

  if (company) rows.push(['Company', company]);

  return (
    <View style={detail.panel}>
      <Text style={detail.title}>All the Bills</Text>
      {rows.map(([label, value]) => (
        <View key={label} style={detail.row}>
          <Text style={ui.mutedText}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
      <View style={detail.row}>
        <Text style={ui.mutedText}>{bill.name} fee</Text>
        <Text style={ui.accent}>{money(bill.fee)}</Text>
      </View>
      <View style={detail.row}>
        <Text style={ui.mutedText}>Tax</Text>
        <Text style={ui.accent}>{money(TAX)}</Text>
      </View>
      <View style={detail.row}>
        <Text style={detail.title}>TOTAL</Text>
        <Text style={detail.negative}>{money(bill.fee + TAX)}</Text>
      </View>
    </View>
  );
}

export default function PayBillScreen({ sources, onClose, onPay }: PaymentProps) {
  const [step, setStep] = useState<Step>('list');
  const [bill, setBill] = useState<Bill>(bills[0]);
  const [code, setCode] = useState('');
  const [companyId, setCompanyId] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>();
  const company = companies.find((item) => item.id === companyId);
  const needsCompany = bill.name === 'Internet';

  function start(next: Bill) {
    setBill(next);
    setCode('');
    setCompanyId(undefined);
    setInvalid(false);
    setStep('code');
  }

  function back() {
    Keyboard.dismiss();

    switch (step) {
      case 'list': onClose(); break;
      case 'historyDetail': setStep('history'); break;
      case 'preview': setStep('code'); break;
      case 'checkout': setStep('preview'); break;
      default: setStep('list');
    }
  }

  function check() {
    Keyboard.dismiss();
    setInvalid(code !== '2468');
    if (code === '2468') setStep('preview');
  }

  const titles: Record<Step, string> = {
    list: 'Pay the bill',
    history: 'Payment history',
    historyDetail: `${bill.name} payment`,
    code: 'Pay the bill',
    preview: `${bill.name} bill`,
    checkout: `${bill.name} bill`,
    success: `${bill.name} bill`,
  };

  const history = [
    ...(paid[bill.name] ?? []),
    ...months.map((month, index): Receipt => ({
      id: month,
      month,
      date: `30/${String(10 - index).padStart(2, '0')}/2019`,
      success: index !== 0,
      code: '2343543',
      company: needsCompany ? 'Capl Telecom' : undefined,
    })),
  ];

  return (
    <HomeScreenModal title={titles[step]} onBack={back}>
      {step === 'list' && (
        <>
          {bills.map((item) => (
            <Pressable
              key={item.name}
              accessibilityRole="button"
              style={[detail.panel, detail.row]}
              onPress={() => start(item)}
            >
              <View>
                <Text style={detail.title}>{item.name} bill</Text>
                <Text style={ui.label}>Pay {item.name.toLowerCase()} bill this month</Text>
              </View>
              <Image source={item.image} style={styles.icon} resizeMode="contain" accessible={false} />
            </Pressable>
          ))}
          <ActionButton title="Payment history" onPress={() => setStep('history')} />
        </>
      )}

      {step === 'history' && (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {bills.map((item) => (
              <Pressable
                key={item.name}
                accessibilityRole="button"
                accessibilityState={{ selected: item === bill }}
                style={[styles.tab, item === bill && styles.selected]}
                onPress={() => setBill(item)}
              >
                <Text style={item === bill ? styles.white : ui.text}>{item.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {history.map((item) => (
            <Pressable
              key={item.id}
              style={detail.panel}
              accessibilityRole="button"
              onPress={() => {
                setReceipt(item);
                setStep('historyDetail');
              }}
            >
              <View style={detail.row}>
                <Text style={detail.title}>{item.month}</Text>
                <Text style={ui.label}>{item.date}</Text>
              </View>
              <View style={detail.row}>
                <Text style={item.success ? ui.accent : detail.negative}>
                  {item.success ? 'Successfully' : 'Unsuccessfully'}
                </Text>
                <Text style={ui.accent}>{money(bill.fee + TAX)}</Text>
              </View>
              {item.company && <Text style={ui.label}>Company: {item.company}</Text>}
            </Pressable>
          ))}
        </>
      )}

      {step === 'historyDetail' && receipt && (
        <BillDetails bill={bill} code={receipt.code} company={receipt.company} />
      )}

      {step === 'code' && (
        <View style={detail.panel}>
          {needsCompany && (
            <SourceField
              sources={companies}
              selected={company}
              onSelect={setCompanyId}
              onOpen={Keyboard.dismiss}
              label="Choose company"
            />
          )}
          <Text style={ui.label}>Type {bill.name.toLowerCase()} bill code</Text>
          <OperationInput
            label="Bill code"
            value={code}
            onChangeText={(text) => {
              setCode(text.replace(/\D/g, ''));
              setInvalid(false);
            }}
            keyboardType="number-pad"
            maxLength={12}
          />
          <Text style={invalid ? ui.error : ui.label}>
            {invalid ? 'Bill not found. Demo bill code: 2468.' : 'Please enter the correct bill code to check information.'}
          </Text>
          <ActionButton title="Check" disabled={!code || (needsCompany && !company)} onPress={check} />
        </View>
      )}

      {step === 'preview' && (
        <>
          <Image source={previewImage} style={detail.illustration} resizeMode="contain" accessible={false} />
          <Text style={[ui.label, detail.center]}>01/10/2019 – 01/11/2019</Text>
          <BillDetails bill={bill} code={code} company={company?.label} />
          <ActionButton title="Pay the bill" onPress={() => setStep('checkout')} />
        </>
      )}

      {step === 'checkout' && (
        <>
          <BillDetails bill={bill} code={code} company={company?.label} />
          <Checkout
            sources={sources}
            total={bill.fee + TAX}
            button="Pay the bill"
            onPay={(id, amount) => {
              onPay(id, amount);
              const current = paid[bill.name] ?? [];
              const date = new Date();
              paid[bill.name] = [{
                id: `paid-${date.getTime()}-${current.length}`,
                month: date.toLocaleDateString('en-US', { month: 'long' }),
                date: date.toLocaleDateString('en-GB'),
                success: true,
                code,
                company: company?.label,
              }, ...current];
              setStep('success');
            }}
          />
        </>
      )}

      {step === 'success' && (
        <SuccessPanel
          title="Transaction successfully!"
          message={`You paid your ${bill.name.toLowerCase()} bill.`}
          image={successImage}
          onConfirm={() => setStep('list')}
        />
      )}
    </HomeScreenModal>
  );
}

const styles = StyleSheet.create({
  value: { flex: 1, color: '#282730', fontSize: 13, textAlign: 'right' },
  icon: { width: 72, height: 65 },
  tabs: { gap: 8, paddingBottom: 14 },
  tab: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 10, backgroundColor: PALE },
  selected: { backgroundColor: PURPLE },
  white: { color: WHITE, fontWeight: '700' },
});