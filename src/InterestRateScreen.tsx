import React from 'react';
import { StyleSheet, Text } from 'react-native';
import RatesTable, { hasStringFields } from './RatesTable';

type InterestRate = {
  id: string;
  kind: string;
  deposit: string;
  rate: string;
};

function isInterestRate(value: unknown): value is InterestRate {
  return hasStringFields(value, ['id', 'kind', 'deposit', 'rate']);
}

export default function InterestRateScreen({
  navigation,
}: {
  navigation: { goBack: () => void };
}) {
  return (
    <RatesTable<InterestRate>
      title="Interest rate"
      endpoint="/api/interest-rates"
      isRow={isInterestRate}
      onBack={() => navigation.goBack()}
      columns={[
        {
          title: 'Interest kind',
          width: 2,
          render: (row) => <Text style={styles.kind}>{row.kind}</Text>,
        },
        {
          title: 'Deposit',
          width: 1,
          align: 'center',
          render: (row) => <Text style={styles.deposit}>{row.deposit}</Text>,
        },
        {
          title: 'Rate',
          width: 1,
          align: 'right',
          render: (row) => <Text style={styles.rate}>{row.rate}</Text>,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  kind: { fontSize: 15, color: '#2B2B2B', fontWeight: '500' },
  deposit: { fontSize: 15, color: '#666666' },
  rate: { fontSize: 16, color: '#3629B7', fontWeight: '700' },
});