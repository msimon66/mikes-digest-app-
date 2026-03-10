import React from 'react';
import { View, Text } from 'react-native';

interface PerspectiveCardsProps {
  leftPerspective: string;
  rightPerspective: string;
}

export function PerspectiveCards({ leftPerspective, rightPerspective }: PerspectiveCardsProps) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {/* Left / Progressive */}
      <View
        style={{
          flex: 1,
          borderRadius: 12,
          padding: 12,
          backgroundColor: '#EEF3FB',
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            color: '#1A3A5C',
            marginBottom: 6,
          }}
        >
          Progressive View
        </Text>
        <Text style={{ fontSize: 13, lineHeight: 19, color: '#374151' }}>{leftPerspective}</Text>
      </View>

      {/* Right / Conservative */}
      <View
        style={{
          flex: 1,
          borderRadius: 12,
          padding: 12,
          backgroundColor: '#FBF1EE',
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            color: '#1A3A5C',
            marginBottom: 6,
            textAlign: 'right',
          }}
        >
          Conservative View
        </Text>
        <Text style={{ fontSize: 13, lineHeight: 19, color: '#374151' }}>{rightPerspective}</Text>
      </View>
    </View>
  );
}
