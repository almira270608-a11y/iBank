import React, { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

const PURPLE = '#3023AE';
const INK = '#24232A';
const MUTED = '#76747F';
const PALE = '#F0EFF8';

const threads = [
  {
    id: 'bank',
    name: 'Bank of America',
    date: 'Today',
    icon: 'business-outline',
    color: PURPLE,
    preview: 'Bank of America: 256486 is your authorization code.',
  },
  {
    id: 'account',
    name: 'Account',
    date: '12/10',
    icon: 'person-outline',
    color: '#F33B66',
    preview: 'Your account is limited. Please review your account details.',
  },
  {
    id: 'alert',
    name: 'Alert',
    date: '11/10',
    icon: 'clipboard-outline',
    color: '#0099F7',
    preview: 'Your statement is ready to view.',
  },
  {
    id: 'paypal',
    name: 'Paypal',
    date: '10/11',
    icon: 'wallet-outline',
    color: '#FFAC27',
    preview: 'You have an update about your account.',
  },
  {
    id: 'withdraw',
    name: 'Withdraw',
    date: '10/12',
    icon: 'cash-outline',
    color: '#45CDB2',
    preview: 'Dear customer, your withdrawal has been processed.',
  },
] as const;

type ThreadId = (typeof threads)[number]['id'];

type MessageRoutes = {
  Home: undefined;
  Search: undefined;
  Setting: undefined;
  Message: undefined;
  MessageChat: { threadId: ThreadId };
};

type ChatMessage = {
  id: string;
  text: string;
  outgoing?: boolean;
  date?: string;
};

const bankMessages: ChatMessage[] = [
  {
    id: 'bank-1',
    date: '8/10/2018',
    text: 'Did you attempt a transaction on the debit card ending in 0000 for $1,200? Reply YES or NO.',
  },
  { id: 'bank-2', text: 'Yes', outgoing: true },
  {
    id: 'bank-3',
    date: '8/10/2018',
    text: 'Bank of America: 256486 is your authorization code. It expires in 10 minutes.',
  },
];

const replies: Partial<Record<ThreadId, ChatMessage[]>> = {};
let nextReplyId = 0;

const navItems = [
  { route: 'Home', label: 'Home', icon: 'home-outline' },
  { route: 'Search', label: 'Search', icon: 'search-outline' },
  { route: 'Setting', label: 'Setting', icon: 'settings-outline' },
] as const;

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack}
        hitSlop={10}
      >
        <Ionicons name="chevron-back" size={23} color={INK} />
      </TouchableOpacity>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

export default function MessageScreen({
  navigation,
}: NativeStackScreenProps<MessageRoutes, 'Message'>) {
  return (
    <SafeAreaView style={styles.screen}>
      <Header title="Message" onBack={() => navigation.goBack()} />

      <FlatList
        data={threads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.inbox}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.thread}
            onPress={() => navigation.navigate('MessageChat', { threadId: item.id })}
          >
            <View style={[styles.threadIcon, { backgroundColor: item.color }]}>
              <Ionicons name={item.icon} size={21} color="#FFF" />
            </View>
            <View style={styles.threadContent}>
              <Text numberOfLines={1} style={styles.threadName}>
                {item.name}
              </Text>
              <Text numberOfLines={1} style={styles.preview}>
                {item.preview}
              </Text>
            </View>
            <Text style={styles.threadDate}>{item.date}</Text>
          </TouchableOpacity>
        )}
      />

      <View style={styles.bottomNav}>
        {navItems.map((item) => (
          <React.Fragment key={item.route}>
            {item.route === 'Setting' && (
              <View
                accessible
                accessibilityLabel="Message"
                accessibilityState={{ selected: true }}
                style={styles.activeNav}
              >
                <Ionicons name="mail" size={18} color="#FFF" />
                <Text style={styles.activeNavText}>Message</Text>
              </View>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={styles.navItem}
              onPress={() => navigation.navigate(item.route)}
            >
              <Ionicons name={item.icon} size={23} color={MUTED} />
            </TouchableOpacity>
          </React.Fragment>
        ))}
      </View>
    </SafeAreaView>
  );
}

export function MessageChatScreen({
  navigation,
  route,
}: NativeStackScreenProps<MessageRoutes, 'MessageChat'>) {
  const thread = threads.find((item) => item.id === route.params.threadId) ?? threads[0];
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<ChatMessage[]>(() => replies[thread.id] ?? []);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const initialMessages: ChatMessage[] =
    thread.id === 'bank'
      ? bankMessages
      : [{ id: `${thread.id}-intro`, date: thread.date, text: thread.preview }];

  const messages = [...initialMessages, ...sent];
  const canSend = draft.trim().length > 0;

  function send() {
    const text = draft.trim();
    if (!text) return;

    const message = {
      id: `reply-${nextReplyId++}`,
      text,
      outgoing: true,
    };

    const updated = [...(replies[thread.id] ?? []), message];
    replies[thread.id] = updated;
    setSent(updated);
    setDraft('');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Header title={thread.name} onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.chat}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
          renderItem={({ item }) => (
            <View>
              {item.date && <Text style={styles.messageDate}>{item.date}</Text>}
              <View
                style={[styles.bubble, item.outgoing ? styles.outgoing : styles.incoming]}
              >
                <Text style={[styles.bubbleText, item.outgoing && styles.outgoingText]}>
                  {item.text}
                </Text>
              </View>
            </View>
          )}
        />

        <View style={styles.composer}>
          <TextInput
            accessibilityLabel="Message text"
            placeholder="Type something..."
            placeholderTextColor={MUTED}
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            returnKeyType="send"
            blurOnSubmit={false}
            maxLength={1000}
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={send}
            style={[styles.send, !canSend && styles.sendDisabled]}
          >
            <Ionicons name="arrow-forward" size={21} color={canSend ? '#FFF' : MUTED} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFF' },
  header: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    gap: 9,
  },
  title: { fontSize: 20, fontWeight: '700', color: INK },
  inbox: { paddingHorizontal: 18, paddingTop: 5, paddingBottom: 16 },
  thread: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F3F2F6',
    shadowColor: '#292149',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  threadIcon: {
    width: 38,
    height: 38,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadContent: { flex: 1, minWidth: 0 },
  threadName: { color: INK, fontSize: 15, fontWeight: '600' },
  preview: { marginTop: 3, fontSize: 12, color: MUTED },
  threadDate: { alignSelf: 'flex-start', marginTop: 3, color: MUTED, fontSize: 10 },
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#EDEBF2',
  },
  navItem: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  activeNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: 20,
    backgroundColor: PURPLE,
  },
  activeNavText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  chat: { flex: 1 },
  chatContent: { paddingHorizontal: 18, paddingTop: 4, paddingBottom: 12 },
  messageDate: {
    color: MUTED,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 8,
    marginBottom: 12,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 15,
    marginBottom: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  incoming: { alignSelf: 'flex-start', backgroundColor: PALE },
  outgoing: { alignSelf: 'flex-end', backgroundColor: PURPLE },
  bubbleText: { color: INK, fontSize: 14, lineHeight: 20 },
  outgoingText: { color: '#FFF' },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 9,
    backgroundColor: '#FFF',
  },
  input: {
    flex: 1,
    minHeight: 43,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DEDEE6',
    borderRadius: 12,
    color: INK,
    fontSize: 14,
  },
  send: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PURPLE,
  },
  sendDisabled: { backgroundColor: PALE },
});