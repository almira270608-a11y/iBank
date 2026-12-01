import React, { useState } from 'react';
import { Image, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActionButton, OperationInput, PALE, PURPLE, SourceField, ui, WHITE,
} from './HomeOperationUI';
import { detailStyles as detail, HomeScreenModal } from './HomeCheckout';

const groups = [
  { id: 'card', label: 'Transfer via card number', icon: 'card-outline' },
  { id: 'same', label: 'Transfer to the same bank', icon: 'person-outline' },
  { id: 'other', label: 'Transfer to another bank', icon: 'business-outline' },
] as const;

type Group = (typeof groups)[number]['id'];
type Person = {
  id: string;
  group: Group;
  name: string;
  card: string;
  bank: string;
  branch: string;
};

const banks = ['Citibank', 'US Bank', 'Wells Fargo'].map((label) => ({
  id: label, label, balance: 0,
}));

const branches = ['New York', 'Chicago', 'Los Angeles'].map((label) => ({
  id: label, label, balance: 0,
}));

let directory: Person[] = [
  { id: '1', group: 'card', name: 'Push', card: '12788980890', bank: '', branch: '' },
  { id: '2', group: 'card', name: 'Olivia', card: '0345876231', bank: '', branch: '' },
  { id: '3', group: 'same', name: 'Alexander', card: '12788980891', bank: '', branch: '' },
  { id: '4', group: 'same', name: 'Harper', card: '0345876232', bank: '', branch: '' },
  { id: '5', group: 'other', name: 'Thomas', card: '12788980892', bank: 'Citibank', branch: 'New York' },
  { id: '6', group: 'other', name: 'Samantha', card: '0345876233', bank: 'US Bank', branch: 'Chicago' },
  { id: '7', group: 'other', name: 'Justin Bieber', card: '12788980893', bank: 'Wells Fargo', branch: 'Los Angeles' },
];

const empty: Person = { id: '', group: 'card', name: '', card: '', bank: '', branch: '' };
const avatar = require('../assets/шрек.png');

export default function BeneficiaryScreen({ onClose }: { onClose: () => void }) {
  const [people, setPeople] = useState(directory);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<Person | null>(null);

  function update(changes: Partial<Person>) {
    setForm((current) => current ? { ...current, ...changes } : current);
  }

  const valid = form !== null &&
    form.name.trim().length > 0 &&
    /^\d{10,19}$/.test(form.card) &&
    (form.group !== 'other' || Boolean(form.bank && form.branch));

  const filter = query.trim().toLowerCase();
  const visible = people.filter((person) =>
    `${person.name} ${person.bank} ${person.card}`.toLowerCase().includes(filter),
  );

  function save() {
    if (!form || !valid) return;

    const person = {
      ...form,
      id: form.id || `person-${Date.now()}-${people.length}`,
      name: form.name.trim(),
      bank: form.group === 'other' ? form.bank : '',
      branch: form.group === 'other' ? form.branch : '',
    };

    directory = form.id
      ? people.map((item) => item.id === form.id ? person : item)
      : [...people, person];

    setPeople(directory);
    setQuery('');
    setForm(null);
    Keyboard.dismiss();
  }

  function back() {
    Keyboard.dismiss();
    if (form) setForm(null);
    else onClose();
  }

  return (
    <HomeScreenModal title={form && !form.id ? 'Add new' : 'Beneficiary'} onBack={back}>
      {form ? (
        <>
          <Image source={avatar} style={styles.largeAvatar} />
          <Text style={[ui.accent, detail.center]}>{form.name || 'New beneficiary'}</Text>

          <View style={styles.groups}>
            {groups.map((group) => {
              const active = form.group === group.id;

              return (
                <Pressable
                  key={group.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.group, active && styles.active, active && group.id === 'other' && styles.orange]}
                  onPress={() => update({ group: group.id })}
                >
                  <Ionicons name={group.icon} size={21} color={active ? WHITE : PURPLE} />
                  <Text style={active ? styles.white : styles.groupText}>{group.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={detail.panel}>
            {form.group === 'other' && (
              <>
                <SourceField
                  sources={banks}
                  selected={banks.find((item) => item.id === form.bank)}
                  onOpen={Keyboard.dismiss}
                  onSelect={(bank) => update({ bank, branch: '' })}
                  label="Choose bank"
                />
                {form.bank ? (
                  <SourceField
                    sources={branches}
                    selected={branches.find((item) => item.id === form.branch)}
                    onOpen={Keyboard.dismiss}
                    onSelect={(branch) => update({ branch })}
                    label="Choose branch"
                  />
                ) : <Text style={ui.label}>Select a bank to choose a branch.</Text>}
              </>
            )}
            <OperationInput label="Transaction name" value={form.name} onChangeText={(name) => update({ name })} />
            <OperationInput
              label="Card number"
              value={form.card}
              onChangeText={(card) => update({ card: card.replace(/\D/g, '').slice(0, 19) })}
              keyboardType="number-pad"
            />
            <ActionButton title={form.id ? 'Confirm' : 'Save to directory'} disabled={!valid} onPress={save} />
          </View>
        </>
      ) : (
        <>
          <OperationInput label="Find beneficiary" value={query} onChangeText={setQuery} />
          {visible.length === 0 && <Text style={ui.label}>No results</Text>}
          {groups.map((group) => {
            const matches = visible.filter((person) => person.group === group.id);
            if (!matches.length) return null;

            return (
              <View key={group.id}>
                <Text style={ui.label}>{group.label}</Text>
                <View style={detail.panel}>
                  {matches.map((person) => (
                    <Pressable
                      key={person.id}
                      accessibilityRole="button"
                      style={styles.person}
                      onPress={() => setForm(person)}
                    >
                      <Image source={avatar} style={styles.avatar} />
                      <View style={ui.grow}>
                        <Text style={ui.text}>{person.name}</Text>
                        <Text style={ui.label}>•••• {person.card.slice(-4)}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={PURPLE} />
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add new beneficiary"
            style={styles.plus}
            onPress={() => setForm({ ...empty })}
          >
            <Ionicons name="add" size={26} color={WHITE} />
          </Pressable>
        </>
      )}
    </HomeScreenModal>
  );
}

const styles = StyleSheet.create({
  largeAvatar: { width: 85, height: 85, borderRadius: 43, alignSelf: 'center', marginBottom: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54 },
  groups: { flexDirection: 'row', gap: 7, marginBottom: 15 },
  group: { flex: 1, minHeight: 76, padding: 8, gap: 5, borderRadius: 11, backgroundColor: PALE },
  active: { backgroundColor: PURPLE },
  orange: { backgroundColor: '#A94F00' },
  groupText: { color: '#282730', fontSize: 11 },
  white: { color: WHITE, fontSize: 11 },
  plus: { width: 46, height: 46, borderRadius: 23, alignSelf: 'flex-end', alignItems: 'center', justifyContent: 'center', backgroundColor: PURPLE },
});