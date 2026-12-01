import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type PaymentSource = {
  id: string;
  label: string;
  balance: number;
};

export type HomeOperationProps = {
  sources: PaymentSource[];
  onClose: () => void;
  onComplete: (sourceId: string, amount: number) => void;
};

export const PURPLE = '#3629B7';
export const INK = '#282730';
export const MUTED = '#71707C';
export const WHITE = '#FFFFFF';
export const PALE = '#F0EFF9';

export function money(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

export function parseAmount(value: string) {
  const normalized = value.trim();

  if (!/^\d+(?:[.,]\d{1,2})?$/.test(normalized)) return 0;

  const amount = Number(normalized.replace(',', '.'));
  const cents = Math.round(amount * 100);
  return Number.isSafeInteger(cents) ? amount : 0;
}

export function cleanPhone(value: string) {
  const prefix = value.trim().startsWith('+') ? '+' : '';
  return prefix + value.replace(/\D/g, '').slice(0, 15);
}

export function OperationHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <View style={ui.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={ui.iconButton}
        onPress={onBack}
      >
        <Ionicons name="chevron-back" size={23} color={INK} />
      </Pressable>

      <Text accessibilityRole="header" style={ui.title}>
        {title}
      </Text>
    </View>
  );
}

export function ActionButton({
  title,
  disabled = false,
  onPress,
}: {
  title: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[ui.button, disabled && ui.buttonDisabled]}
    >
      <Text style={[ui.buttonText, disabled && ui.disabledText]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function OperationInput({
  label,
  style,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={MUTED}
      {...props}
      style={[ui.field, style]}
    />
  );
}

export function SummaryField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View>
      <Text style={ui.label}>{label}</Text>
      <View style={ui.field}>
        <Text style={ui.text}>{value}</Text>
      </View>
    </View>
  );
}

type PickerOption = {
  id: string;
  label: string;
};

export function SourceField({
  sources,
  selected,
  onSelect,
  onOpen,
  label = 'Choose account/card',
}: {
  sources: ReadonlyArray<PickerOption>;
  selected: PickerOption | undefined;
  onSelect: (id: string) => void;
  onOpen: () => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  function close() {
    setOpen(false);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={selected ? `${label}, ${selected.label}` : label}
        style={[ui.field, ui.row]}
        onPress={() => {
          onOpen();
          setOpen(true);
        }}
      >
        <Text style={[ui.grow, selected ? ui.text : ui.mutedText]}>
          {selected?.label ?? label}
        </Text>
        <Ionicons name="chevron-down" size={18} color={MUTED} />
      </Pressable>

      {open && (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={close}
        >
          <View style={ui.overlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close picker"
              style={StyleSheet.absoluteFill}
              onPress={close}
            />

            <View style={ui.dialog} accessibilityViewIsModal>
              <View style={ui.row}>
                <Text accessibilityRole="header" style={[ui.title, ui.grow]}>
                  {label}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  style={ui.iconButton}
                  onPress={close}
                >
                  <Ionicons name="close" size={21} color={MUTED} />
                </Pressable>
              </View>

              <ScrollView style={ui.options} keyboardShouldPersistTaps="handled">
                {sources.length === 0 && (
                  <Text style={ui.mutedText}>No options available.</Text>
                )}

                {sources.map((source) => {
                  const active = selected?.id === source.id;

                  return (
                    <Pressable
                      key={source.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[ui.source, ui.row]}
                      onPress={() => {
                        onSelect(source.id);
                        close();
                      }}
                    >
                      <Text style={[ui.grow, active ? ui.accent : ui.text]}>
                        {source.label}
                      </Text>
                      {active && (
                        <Ionicons name="checkmark" size={20} color={PURPLE} />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: WHITE },
  grow: { flex: 1 },
  header: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: INK, fontSize: 18, fontWeight: '700' },
  text: { color: INK, fontSize: 14 },
  label: { color: MUTED, fontSize: 12, marginBottom: 7 },
  mutedText: { color: MUTED, fontSize: 14 },
  accent: { color: PURPLE, fontSize: 13, fontWeight: '700' },
  error: { color: '#B3244A', fontSize: 13, marginBottom: 12 },
  field: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DEDEE5',
    borderRadius: 12,
    color: INK,
    fontSize: 14,
    backgroundColor: WHITE,
  },
  button: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: PURPLE,
  },
  buttonDisabled: { backgroundColor: PALE },
  buttonText: { color: WHITE, fontSize: 14, fontWeight: '700' },
  disabledText: { color: MUTED },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
  },
  dialog: {
    maxHeight: '80%',
    padding: 15,
    borderRadius: 15,
    backgroundColor: WHITE,
  },
  options: { maxHeight: 280 },
  source: {
    minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#DEDEE5',
  },
});