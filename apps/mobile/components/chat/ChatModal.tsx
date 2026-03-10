import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import type { Story, ChatMessage } from '../../types/digest';

interface ChatModalProps {
  isVisible: boolean;
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  pinnedStory: Story | null;
  stories: Story[];
  onSend: (content: string, stories: Story[]) => void;
  onUnpin: () => void;
  onClose: () => void;
}

export function ChatModal({
  isVisible,
  messages,
  isLoading,
  error,
  pinnedStory,
  stories,
  onSend,
  onUnpin,
  onClose,
}: ChatModalProps) {
  const [input, setInput] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (messages.length > 0) {
      // Scroll to bottom when new messages arrive
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed, stories);
    setInput('');
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              maxHeight: 520,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 10,
            }}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 20,
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: '#F3F4F6',
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#1A3A5C' }}>
                Chat with your digest
              </Text>
              <TouchableOpacity onPress={onClose} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={{ fontSize: 20, color: '#6B7280' }}>›</Text>
              </TouchableOpacity>
            </View>

            {/* Pinned story chip */}
            {pinnedStory && (
              <View
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: '#F3F4F6',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                    backgroundColor: '#EEF3FB',
                  }}
                >
                  <Text style={{ fontSize: 12 }}>📌</Text>
                  <Text
                    style={{ flex: 1, fontSize: 12, fontWeight: '500', color: '#1A3A5C' }}
                    numberOfLines={1}
                  >
                    {pinnedStory.headline.slice(0, 70)}
                    {pinnedStory.headline.length > 70 ? '…' : ''}
                  </Text>
                  <TouchableOpacity onPress={onUnpin} activeOpacity={0.7} hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
                    <Text style={{ fontSize: 14, color: '#6B7280' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Messages */}
            <ScrollView
              ref={scrollViewRef}
              style={{ maxHeight: 320, paddingHorizontal: 16 }}
              contentContainerStyle={{ paddingVertical: 12, gap: 10 }}
              keyboardShouldPersistTaps="handled"
            >
              {messages.length === 0 && (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 20 }}>
                    Ask a question about today's stories.{'\n'}
                    {pinnedStory ? 'Focused on the pinned story.' : 'All stories are available as context.'}
                  </Text>
                </View>
              )}

              {messages.map((msg, i) => (
                <View
                  key={i}
                  style={{ alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}
                >
                  <View
                    style={{
                      maxWidth: '80%',
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 16,
                      borderBottomRightRadius: msg.role === 'user' ? 4 : 16,
                      borderBottomLeftRadius: msg.role === 'assistant' ? 4 : 16,
                      backgroundColor: msg.role === 'user' ? '#1A3A5C' : '#F3F4F6',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        lineHeight: 19,
                        color: msg.role === 'user' ? '#FFFFFF' : '#1F2937',
                      }}
                    >
                      {msg.content}
                    </Text>
                  </View>
                </View>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <View style={{ alignItems: 'flex-start' }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 4,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      borderRadius: 16,
                      borderBottomLeftRadius: 4,
                      backgroundColor: '#F3F4F6',
                    }}
                  >
                    <ActivityIndicator size="small" color="#6B7280" />
                  </View>
                </View>
              )}

              {/* Error */}
              {error && (
                <View style={{ alignItems: 'flex-start' }}>
                  <View
                    style={{
                      maxWidth: '80%',
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 16,
                      borderBottomLeftRadius: 4,
                      backgroundColor: '#FEF2F2',
                    }}
                  >
                    <Text style={{ fontSize: 13, color: '#DC2626' }}>{error}</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Input bar */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderTopWidth: 1,
                borderTopColor: '#F3F4F6',
              }}
            >
              <TextInput
                value={input}
                onChangeText={setInput}
                onSubmitEditing={handleSend}
                placeholder="Ask a question…"
                placeholderTextColor="#9CA3AF"
                returnKeyType="send"
                multiline
                editable={!isLoading}
                style={{
                  flex: 1,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#E5E7EB',
                  fontSize: 14,
                  color: '#1F2937',
                  maxHeight: 96,
                  opacity: isLoading ? 0.6 : 1,
                }}
              />
              <TouchableOpacity
                onPress={handleSend}
                disabled={isLoading || !input.trim()}
                activeOpacity={0.8}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: '#1A3A5C',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: isLoading || !input.trim() ? 0.4 : 1,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 16 }}>↑</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
