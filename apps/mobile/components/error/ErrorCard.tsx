import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorCardProps {
  message?: string;
  onRetry?: () => void;
  pillar?: string;
}

export function ErrorCard({
  message = 'This story could not be loaded.',
  onRetry,
  pillar,
}: ErrorCardProps) {
  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 24,
        paddingVertical: 32,
        alignItems: 'center',
        marginBottom: 16,
      }}
    >
      {/* Icon circle */}
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: '#FEF2F2',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 22, color: '#F87171' }}>!</Text>
      </View>

      {pillar && (
        <Text
          style={{
            fontSize: 11,
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: 1,
            color: '#9CA3AF',
            marginBottom: 4,
          }}
        >
          {pillar}
        </Text>
      )}

      <Text style={{ fontSize: 14, color: '#4B5563', textAlign: 'center', lineHeight: 20 }}>
        {message}
      </Text>

      {onRetry && (
        <TouchableOpacity
          onPress={onRetry}
          style={{
            marginTop: 16,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8,
            backgroundColor: '#1A3A5C',
          }}
          activeOpacity={0.8}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
