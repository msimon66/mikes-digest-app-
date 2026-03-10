import React from 'react';
import { View, Text } from 'react-native';
import type { PhilosophicalQuote } from '../../types/digest';

interface PhilosophicalCloserProps {
  quote: PhilosophicalQuote;
}

export function PhilosophicalCloser({ quote }: PhilosophicalCloserProps) {
  return (
    <View
      style={{
        borderRadius: 16,
        padding: 28,
        backgroundColor: '#1A3A5C',
        marginBottom: 32,
      }}
    >
      {/* Opening quote mark */}
      <Text
        style={{
          fontSize: 56,
          lineHeight: 56,
          color: 'rgba(255,255,255,0.25)',
          fontWeight: '700',
          marginBottom: 8,
        }}
      >
        "
      </Text>

      {/* Quote text */}
      <Text
        style={{
          fontSize: 20,
          fontStyle: 'italic',
          fontWeight: '500',
          lineHeight: 30,
          color: 'rgba(255,255,255,0.9)',
          marginBottom: 16,
        }}
      >
        {quote.quote}
      </Text>

      {/* Closing quote mark */}
      <Text
        style={{
          fontSize: 56,
          lineHeight: 40,
          color: 'rgba(255,255,255,0.25)',
          fontWeight: '700',
          textAlign: 'right',
          marginBottom: 20,
        }}
      >
        "
      </Text>

      {/* Divider */}
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.2)',
          paddingTop: 16,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginBottom: 4 }}>
          — {quote.philosopher}
        </Text>
        <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>
          {quote.era} · {quote.school}
        </Text>
      </View>

      {/* Context note */}
      <Text style={{ fontSize: 13, lineHeight: 19, color: 'rgba(255,255,255,0.6)' }}>
        {quote.contextNote}
      </Text>
    </View>
  );
}
