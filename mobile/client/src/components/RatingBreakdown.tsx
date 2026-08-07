import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  breakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  total: number;
}

export function RatingBreakdown({ breakdown, total }: Props) {
  const getWidth = (count: number) => {
    if (total === 0) return '0%';
    return `${(count / total) * 100}%`;
  };

  return (
    <View style={styles.container}>
      {[5, 4, 3, 2, 1].map((star) => (
        <View key={star} style={styles.row}>
          <Text style={styles.label}>{star}★</Text>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                {
                  width: getWidth(breakdown[star as 1 | 2 | 3 | 4 | 5]),
                  backgroundColor:
                    star >= 4 ? '#4CAF50' : star === 3 ? '#FFB800' : '#F44336',
                },
              ]}
            />
          </View>
          <Text style={styles.count}>{breakdown[star as 1 | 2 | 3 | 4 | 5]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 8,
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  label: {
    width: 28,
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  barBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 8,
  },
  count: {
    width: 30,
    fontSize: 13,
    color: '#888',
    textAlign: 'right',
  },
});
