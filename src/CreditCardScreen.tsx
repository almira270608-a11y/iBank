import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { BankCardFace } from './AccountCardScreen';
import type { BankCard } from './HomeBankingData';
import { ActionButton, money, ui } from './HomeOperationUI';
import {
  Checkout, detailStyles as detail, HomeScreenModal, SuccessPanel,
} from './HomeCheckout';
import type { PaymentProps } from './HomeCheckout';

const successImage = require('../assets/payment-success.png');

const purchases = [
  { id: 'camera-1', title: 'Buy Camera', amount: 1200 },
  { id: 'tv-1', title: 'Buy Television', amount: 800 },
  { id: 'camera-2', title: 'Buy Camera', amount: 700 },
  { id: 'tv-2', title: 'Buy Television', amount: 400 },
];

let paid = false;

export default function CreditCardScreen({
  card,
  sources,
  onClose,
  onPay,
}: PaymentProps & { card?: BankCard }) {
  const [step, setStep] = useState<'summary' | 'checkout' | 'success'>('summary');
  const total = paid ? 0 : purchases.reduce((sum, item) => sum + item.amount, 0);

  function back() {
    if (step === 'checkout') {
      setStep('summary');
      return;
    }
    onClose();
  }

  return (
    <HomeScreenModal title="Credit card" onBack={back}>
      {step === 'success' ? (
        <SuccessPanel
          title="Transaction successfully!"
          message="Your credit card payment was successful."
          image={successImage}
          onConfirm={onClose}
        />
      ) : (
        <>
          {step === 'summary' && card && <BankCardFace card={card} stacked />}
          <View style={detail.panel}>
            {purchases.map((item) => (
              <View key={item.id} style={detail.row}>
                <View>
                  <Text style={ui.text}>{item.title}</Text>
                  <Text style={ui.label}>02/11/2018</Text>
                </View>
                <Text style={detail.negative}>−{money(item.amount)}</Text>
              </View>
            ))}
            <View style={detail.row}>
              <Text style={detail.title}>{paid ? 'Outstanding balance' : 'TOTAL'}</Text>
              <Text style={detail.negative}>{money(total)}</Text>
            </View>
          </View>

          {step === 'summary' ? (
            <ActionButton title={paid ? 'Paid' : 'Pay'} disabled={paid} onPress={() => setStep('checkout')} />
          ) : (
            <Checkout
              sources={sources.filter((item) => item.id !== card?.id)}
              total={total}
              button="Pay"
              onPay={(id, amount) => {
                onPay(id, amount);
                paid = true;
                setStep('success');
              }}
            />
          )}
        </>
      )}
    </HomeScreenModal>
  );
}