import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RatesTable, { hasStringFields } from './RatesTable';

type ExchangeRate = {
  id: string;
  country: string;
  flag: string;
  buy: string;
  sell: string;
};

function isExchangeRate(value: unknown): value is ExchangeRate {
  return hasStringFields(value, ['id', 'country', 'flag', 'buy', 'sell']);
}

export default function ExchangeRateScreen({
  navigation,
}: {
  navigation: { goBack: () => void };
}) {
  return (
    <RatesTable<ExchangeRate>
      title="Exchange rate"
      endpoint="/api/exchange-rates"
      isRow={isExchangeRate}
      onBack={() => navigation.goBack()}
      columns={[
        {
          title: 'Country',
          width: 2,
          render: (row) => (
            <View style={styles.countryRow}>
              <Text style={styles.flag}>{row.flag}</Text>
              <Text style={styles.country}>{row.country}</Text>
            </View>
          ),
        },
        {
          title: 'Buy',
          width: 1,
          align: 'right',
          render: (row) => <Text style={styles.value}>{row.buy}</Text>,
        },
        {
          title: 'Sell',
          width: 1,
          align: 'right',
          render: (row) => <Text style={styles.value}>{row.sell}</Text>,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  flag: { fontSize: 20 },
  country: { flexShrink: 1, fontSize: 15, color: '#2B2B2B', fontWeight: '600' },
  value: { fontSize: 15, color: '#444444', fontWeight: '500' },
});