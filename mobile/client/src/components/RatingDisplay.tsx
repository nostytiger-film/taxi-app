import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Props {
  rating: number;
  count: number;
  size?: 'small' | 'large';
  showProgress?: boolean;
}

export function RatingDisplay({
  rating,
  count,
  size = 'large',
  showProgress = true,
}: Props) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: rating / 5,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [rating]);

  const isLarge = size === 'large';

  return (
    <View style={styles.container}>
      <View style={styles.scoreRow}>
        <Text style={[styles.score, isLarge && styles.scoreLarge]}>
          {rating.toFixed(2)}
        </Text>
        <Text style={styles.starIcon}>★</Text>
      </View>

      <Text style={styles.count}>{count} оценок</Text>

      {showProgress && (
        <View style={styles.progressBackground}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      )}

      <View style={styles.miniStars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text
            key={star}
            style={[
              styles.miniStar,
              rating >= star && styles.miniStarActive,
              rating >= star - 0.5 && rating < star && styles.miniStarHalf,
            ]}
          >
            ★
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  score: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
  },
  scoreLarge: {
    fontSize: 42,
  },
  starIcon: {
    fontSize: 28,
    color: '#FFB800',
  },
  count: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
    marginBottom: 12,
  },
  progressBackground: {
    width: '80%',
    height: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFB800',
    borderRadius: 10,
  },
  miniStars: {
    flexDirection: 'row',
    gap: 4,
  },
  miniStar: {
    fontSize: 18,
    color: '#e0e0e0',
  },
  miniStarActive: {
    color: '#FFB800',
  },
  miniStarHalf: {
    color: '#FFD54F',
  },
});
