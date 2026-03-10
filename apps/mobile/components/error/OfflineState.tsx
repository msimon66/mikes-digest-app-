import React from 'react';
import { View, Text } from 'react-native';

export function OfflineState() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#FAFAF7',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
      }}
    >
      {/* Offline icon */}
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: '#F3F4F6',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
        }}
      >
        <Text style={{ fontSize: 36 }}>⚡</Text>
      </View>

      <Text
        style={{
          fontSize: 20,
          fontWeight: '700',
          color: '#1A3A5C',
          marginBottom: 8,
          textAlign: 'center',
        }}
      >
        You appear to be offline
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: '#6B7280',
          textAlign: 'center',
          lineHeight: 22,
          maxWidth: 280,
          marginBottom: 24,
        }}
      >
        Mike's Daily Digest requires an internet connection to fetch the latest news and generate your briefing.
        Reconnect to continue.
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: '#9CA3AF',
          }}
        />
        <Text style={{ fontSize: 12, color: '#9CA3AF' }}>Waiting for connection…</Text>
      </View>
    </View>
  );
}
