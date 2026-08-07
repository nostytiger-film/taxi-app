import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { CLIENT_TEMPLATES, DRIVER_TEMPLATES } from '../../../../shared/constants/chatTemplates';

interface Props {
  role: 'client' | 'driver';
  onSelect: (text: string, status?: string | null, shareLocation?: boolean) => void;
}

export function ChatQuickReplies({ role, onSelect }: Props) {
  if (role === 'client') {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {CLIENT_TEMPLATES.map((text) => (
          <TouchableOpacity
            key={text}
            style={styles.chip}
            onPress={() => onSelect(text)}
            activeOpacity={0.7}
          >
            <Text style={styles.chipText}>{text}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {DRIVER_TEMPLATES.map((item) => (
        <TouchableOpacity
          key={item.text}
          style={[styles.chip, item.status && styles.chipImportant]}
          onPress={() => onSelect(item.text, item.status, item.shareLocation)}
          activeOpacity={0.7}
        >
          <Text style={styles.chipText}>{item.text}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: 56,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  content: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  chipImportant: {
    backgroundColor: '#e3f2fd',
  },
  chipText: {
    fontSize: 14,
    color: '#333',
  },
});
