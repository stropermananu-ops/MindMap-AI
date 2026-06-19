import { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { aiService, type ChatMessage } from '@/services/ai';

interface Message extends ChatMessage {
  id: string;
  streaming?: boolean;
}

const STARTER_PROMPTS = [
  "I've been feeling anxious lately",
  "Help me reflect on my week",
  "I need some motivation",
  "I'm struggling with sleep",
];

export default function MiraChatModal() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content:
        "Hi, I'm Mira 👋 I'm here to listen and support you. How are you feeling right now?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<FlatList>(null);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isTyping) return;

      const userMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: text.trim(),
      };

      const assistantMsgId = (Date.now() + 1).toString();
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        streaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setInput('');
      setIsTyping(true);

      // Build history for API (exclude streaming placeholder)
      const history: ChatMessage[] = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: text.trim() },
      ];

      try {
        await aiService.chatWithMira(history, (token) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: m.content + token }
                : m
            )
          );
        });

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, streaming: false } : m
          )
        );
      } catch (error) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: "I'm having trouble connecting right now. Please try again.", streaming: false }
              : m
          )
        );
      } finally {
        setIsTyping(false);
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
      }
    },
    [messages, isTyping]
  );

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.miraBubble]}>
        {!isUser && (
          <View style={styles.miraAvatar}>
            <Text style={styles.miraAvatarText}>M</Text>
          </View>
        )}
        <View style={[styles.bubbleContent, isUser ? styles.userContent : styles.miraContent]}>
          <Text style={[styles.bubbleText, isUser && styles.userText]}>
            {item.content}
            {item.streaming && (
              <Text style={{ color: Colors.brand.violet }}> ▋</Text>
            )}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="chevron-down" size={24} color={Colors.text.secondary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName}>Mira</Text>
          <Text style={styles.headerStatus}>
            {isTyping ? '✍️ typing...' : '● online'}
          </Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
        ListFooterComponent={
          messages.length === 1 ? (
            <View style={styles.starters}>
              <Text style={styles.starterLabel}>Or try one of these:</Text>
              {STARTER_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  style={styles.starterChip}
                  onPress={() => sendMessage(prompt)}
                >
                  <Text style={styles.starterText}>{prompt}</Text>
                </Pressable>
              ))}
            </View>
          ) : null
        }
      />

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Talk to Mira..."
          placeholderTextColor={Colors.text.muted}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={600}
          onSubmitEditing={() => sendMessage(input)}
        />
        <Pressable
          style={[styles.sendButton, (!input.trim() || isTyping) && styles.sendDisabled]}
          onPress={() => sendMessage(input)}
          disabled={!input.trim() || isTyping}
        >
          <Ionicons name="arrow-up" size={20} color={Colors.text.inverse} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: 16,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.subtle,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { alignItems: 'center' },
  headerName: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.primary,
  },
  headerStatus: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.xs,
    color: Colors.status.success,
  },
  messagesList: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  userBubble: { justifyContent: 'flex-end' },
  miraBubble: { justifyContent: 'flex-start' },
  miraAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.brand.violetDim,
    borderWidth: 1,
    borderColor: Colors.brand.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miraAvatarText: {
    fontFamily: Typography.body.bold,
    fontSize: 14,
    color: Colors.brand.violetLight,
  },
  bubbleContent: {
    maxWidth: '75%',
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  miraContent: {
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    borderBottomLeftRadius: 4,
  },
  userContent: {
    backgroundColor: Colors.brand.violet,
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.primary,
    lineHeight: 22,
  },
  userText: { color: '#fff' },
  starters: {
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  starterLabel: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.muted,
    marginBottom: Spacing.xs,
  },
  starterChip: {
    backgroundColor: Colors.background.card,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignSelf: 'flex-start',
  },
  starterText: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.secondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    padding: Spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 32 : Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.subtle,
    backgroundColor: Colors.background.secondary,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.primary,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.brand.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.4,
  },
});
