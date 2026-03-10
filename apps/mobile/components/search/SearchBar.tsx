import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator } from 'react-native';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = () => {
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSubmit}
        placeholder="Search any topic, event, or person…"
        placeholderTextColor="#9CA3AF"
        returnKeyType="search"
        editable={!isLoading}
        style={{
          flex: 1,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#E5E7EB',
          backgroundColor: '#FFFFFF',
          fontSize: 14,
          color: '#1F2937',
          opacity: isLoading ? 0.6 : 1,
        }}
      />
      <TouchableOpacity
        onPress={handleSubmit}
        disabled={isLoading || !query.trim()}
        activeOpacity={0.8}
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 12,
          backgroundColor: '#1A3A5C',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isLoading || !query.trim() ? 0.5 : 1,
          minWidth: 70,
        }}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>Search</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
