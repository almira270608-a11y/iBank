import type { PaymentSource } from './HomeOperationUI';

export type Account = {
  id: string;
  number: string;
  branch: string;
  balance: number;
};

export type BankCard = {
  id: string;
  ending: string;
  brand: 'VISA' | 'Mastercard';
  balance: number;
};

export type Transaction = {
  id: string;
  title: string;
  date: string;
  amount: number;
  success?: boolean;
};

export const initialAccounts: Account[] = [
  { id: 'account-1', number: '1900 8988 1234', branch: 'New York', balance: 20000 },
  { id: 'account-2', number: '8988 1234', branch: 'New York', balance: 12000 },
  { id: 'account-3', number: '1900 1234 2222', branch: 'New York', balance: 230000 },
];

export const initialCards: BankCard[] = [
  { id: 'visa', ending: '9018', brand: 'VISA', balance: 3469.52 },
  { id: 'mastercard', ending: '1234', brand: 'Mastercard', balance: 3469.52 },
];

export const initialTransactions: Transaction[] = [
  { id: 'water', title: 'Water Bill', date: 'Today', amount: -280, success: false },
  { id: 'salary', title: 'Income: Salary Oct', date: 'Yesterday', amount: 1200 },
  { id: 'electric', title: 'Electric Bill', date: '', amount: -480, success: true },
  { id: 'jane', title: 'Income: Jane transfers', date: '', amount: 500 },
  { id: 'internet', title: 'Internet Bill', date: '', amount: -100, success: true },
];

export function sourceList(accounts: Account[], cards: BankCard[]): PaymentSource[] {
  return [
    ...cards.map(({ id, brand, ending, balance }) => ({
      id,
      label: `${brand} •••• ${ending}`,
      balance,
    })),
    ...accounts.map(({ id, number, balance }, index) => ({
      id,
      label: `Account ${index + 1} · •••• ${number.slice(-4)}`,
      balance,
    })),
  ];
}