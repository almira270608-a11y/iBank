import React, { useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#3023AE';
const INK = '#2C2C2E';
const WHITE = '#FFFFFF';

const menuItems = [
  { id: 'password', title: 'Password' },
  { id: 'touch-id', title: 'Touch ID' },
  { id: 'languages', title: 'Languages' },
  { id: 'app-info', title: 'App information' },
  { id: 'customer-care', title: 'Customer care', value: '19008989' },
] as const;

const appInfoRows = [
  { label: 'Date of manufacture', value: 'Dec 2019' },
  { label: 'Version', value: '9.0.2' },
  { label: 'Language', value: 'English' },
];

const navItems = [
  { route: 'Home', icon: 'home-outline' },
  { route: 'Search', icon: 'search-outline' },
  { route: 'Message', icon: 'mail-outline' },
] as const;

type MenuId = (typeof menuItems)[number]['id'];
type SettingPage = 'password' | 'app-info';
type SettingRoute = (typeof navItems)[number]['route'] | 'Language';

type SettingScreenProps = {
  navigation: {
    goBack: () => void;
    navigate: (route: SettingRoute) => void;
  };
};

function DetailHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.detailHeader}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back to settings"
        style={styles.detailBackButton}
        onPress={onBack}
      >
        <Ionicons name="chevron-back" size={23} color={INK} />
      </TouchableOpacity>

      <Text accessibilityRole="header" style={styles.detailTitle}>
        {title}
      </Text>
    </View>
  );
}

function AppInformationScreen({ onBack }: { onBack: () => void }) {
  return (
    <SafeAreaView style={styles.detailScreen}>
      <DetailHeader title="App information" onBack={onBack} />

      <ScrollView contentContainerStyle={styles.infoContent}>
        <Text style={styles.appName}>CaBank E-mobile Banking</Text>

        {appInfoRows.map(({ label, value }) => (
          <View key={label} style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function PasswordField({
  label,
  placeholder,
  value,
  onChangeText,
  type,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  type: 'current-password' | 'new-password';
}) {
  return (
    <View style={styles.passwordField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor="#8A8993"
        style={styles.passwordInput}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={type}
      />
    </View>
  );
}

function SettingsPasswordScreen({ onBack }: { onBack: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const sameAsCurrent =
    newPassword.length > 0 && newPassword === currentPassword;
  const confirmationMismatch =
    confirmation.length > 0 && confirmation !== newPassword;

  const canSubmit =
    currentPassword.trim().length > 0 &&
    newPassword.trim().length > 0 &&
    newPassword === confirmation &&
    !sameAsCurrent;

  function submitPassword() {
    if (!canSubmit) return;

    Keyboard.dismiss();
    Alert.alert(
      'Change password',
      'The form is valid. Password changes are unavailable in demo mode.',
    );
  }

  return (
    <SafeAreaView style={styles.detailScreen}>
      <DetailHeader title="Change password" onBack={onBack} />

      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.passwordContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.passwordCard}>
            <PasswordField
              label="Recent password"
              placeholder="Recent password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              type="current-password"
            />

            <PasswordField
              label="New password"
              placeholder="New password"
              value={newPassword}
              onChangeText={setNewPassword}
              type="new-password"
            />
            {sameAsCurrent && (
              <Text style={styles.error}>
                Choose a password different from your current password.
              </Text>
            )}

            <PasswordField
              label="Confirm password"
              placeholder="Confirm new password"
              value={confirmation}
              onChangeText={setConfirmation}
              type="new-password"
            />
            {confirmationMismatch && (
              <Text style={styles.error}>Passwords do not match.</Text>
            )}

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSubmit }}
              disabled={!canSubmit}
              onPress={submitPassword}
              style={[
                styles.changeButton,
                !canSubmit && styles.changeButtonDisabled,
              ]}
            >
              <Text
                style={[
                  styles.changeButtonText,
                  !canSubmit && styles.changeButtonTextDisabled,
                ]}
              >
                Change password
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function SettingScreen({ navigation }: SettingScreenProps) {
  const [page, setPage] = useState<SettingPage | null>(null);

  function closePage() {
    Keyboard.dismiss();
    setPage(null);
  }

  function openMenuItem(id: MenuId) {
    if (id === 'languages') {
      navigation.navigate('Language');
    } else if (id === 'password' || id === 'app-info') {
      setPage(id);
    }
  }

  return (
    <View style={styles.mainContainer}>
      <View style={styles.topBlueHeader}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerBar}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Ionicons name="chevron-back" size={24} color={WHITE} />
            </TouchableOpacity>

            <Text accessibilityRole="header" style={styles.headerTitle}>
              Setting
            </Text>
          </View>
        </SafeAreaView>
      </View>

      <View style={styles.whiteCard}>
        <View style={styles.avatarWrapper}>
          <Image
            source={require('../assets/шрек.png')}
            style={styles.avatarImage}
          />
          <Text style={styles.userName}>Push Puttichai</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        >
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              accessibilityRole="button"
              style={styles.menuRow}
              activeOpacity={0.7}
              onPress={() => openMenuItem(item.id)}
            >
              <Text style={styles.menuTitle}>{item.title}</Text>
              <View style={styles.menuRightGroup}>
                {'value' in item && (
                  <Text style={styles.menuValue}>{item.value}</Text>
                )}
                <Ionicons name="chevron-forward" size={18} color="#D1D1D6" />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.bottomArea}>
        <View style={styles.bottomNav}>
          {navItems.map(({ route, icon }) => (
            <TouchableOpacity
              key={route}
              accessibilityRole="button"
              accessibilityLabel={route}
              style={styles.navItem}
              onPress={() => navigation.navigate(route)}
            >
              <Ionicons name={icon} size={24} color="#A0A0A0" />
            </TouchableOpacity>
          ))}

          <View
            accessible
            accessibilityLabel="Setting"
            accessibilityState={{ selected: true }}
            style={[styles.navItem, styles.activeNav]}
          >
            <Ionicons name="settings" size={18} color={WHITE} />
            <Text style={styles.activeNavText}>Setting</Text>
          </View>
        </View>
      </SafeAreaView>

      <Modal
        visible={page !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={closePage}
      >
        {page === 'password' && (
          <SettingsPasswordScreen onBack={closePage} />
        )}
        {page === 'app-info' && (
          <AppInformationScreen onBack={closePage} />
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: WHITE,
  },
  topBlueHeader: {
    backgroundColor: PURPLE,
    height: 180,
    paddingHorizontal: 20,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: WHITE,
  },
  whiteCard: {
    flex: 1,
    backgroundColor: WHITE,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -40,
    paddingHorizontal: 24,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginTop: -50,
    marginBottom: 25,
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 4,
    borderColor: WHITE,
    backgroundColor: '#EAEAEA',
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: PURPLE,
    marginTop: 12,
  },
  listContainer: {
    paddingBottom: 20,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F3',
  },
  menuTitle: {
    fontSize: 16,
    color: INK,
    fontWeight: '600',
  },
  menuRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuValue: {
    fontSize: 14,
    color: '#8E8E93',
    marginRight: 6,
    fontWeight: '500',
  },
  bottomArea: {
    backgroundColor: WHITE,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  bottomNav: {
    minHeight: 60,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  activeNav: {
    flexDirection: 'row',
    backgroundColor: PURPLE,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  activeNavText: {
    color: WHITE,
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 13,
  },
  detailScreen: {
    flex: 1,
    backgroundColor: WHITE,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 18,
  },
  detailBackButton: {
    width: 36,
    height: 44,
    justifyContent: 'center',
    marginRight: 4,
  },
  detailTitle: {
    flex: 1,
    color: INK,
    fontSize: 19,
    fontWeight: '700',
  },
  infoContent: {
    paddingHorizontal: 21,
    paddingBottom: 24,
  },
  appName: {
    color: INK,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 49,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E9E8EF',
  },
  infoLabel: {
    flex: 1,
    paddingRight: 12,
    color: INK,
    fontSize: 14,
  },
  infoValue: {
    color: PURPLE,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  keyboardArea: {
    flex: 1,
  },
  passwordContent: {
    paddingHorizontal: 21,
    paddingTop: 10,
    paddingBottom: 24,
  },
  passwordCard: {
    backgroundColor: WHITE,
    borderRadius: 16,
    padding: 16,
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  passwordField: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: '#696874',
    fontSize: 12,
    marginBottom: 6,
  },
  passwordInput: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDDCE5',
    backgroundColor: WHITE,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: INK,
    fontSize: 14,
  },
  error: {
    marginTop: -9,
    marginBottom: 12,
    color: '#A7224A',
    fontSize: 12,
  },
  changeButton: {
    minHeight: 44,
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeButtonDisabled: {
    backgroundColor: '#F0EFF8',
  },
  changeButtonText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: '700',
  },
  changeButtonTextDisabled: {
    color: '#777687',
  },
});