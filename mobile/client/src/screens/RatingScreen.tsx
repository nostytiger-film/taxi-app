import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Animated,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { RatingDisplay } from '../components/RatingDisplay';

// В реальном проекте раскомментируйте и настройте:
// import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
// import { doc, addDoc, collection, updateDoc, increment, getDoc } from 'firebase/firestore';
// import { db, storage } from '../firebase';

interface Props {
  orderId: string;
  toUserId: string;
  toUserName: string;
  role: 'client_to_driver' | 'driver_to_client';
  currentUserId: string;
  onFinish: () => void;
}

const TAGS_CLIENT_TO_DRIVER = [
  'Вежливый',
  'Чистая машина',
  'Безопасное вождение',
  'Знает город',
  'Помог с багажом',
  'Тихая поездка',
];

const TAGS_DRIVER_TO_CLIENT = [
  'Вежливый',
  'Вовремя',
  'Приятный пассажир',
  'Точный адрес',
];

export default function RatingScreen({
  orderId,
  toUserId,
  toUserName,
  role,
  currentUserId,
  onFinish,
}: Props) {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [photos, setPhotos] = useState<{ uri: string; progress: number; url?: string }[]>([]);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [ratingCount, setRatingCount] = useState(0);

  const starAnims = useRef([1, 2, 3, 4, 5].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Загрузка текущего рейтинга (заглушка — замените на реальный getDoc)
    // const load = async () => { ... }
    setUserRating(4.87);
    setRatingCount(142);

    const animations = starAnims.map((anim, index) =>
      Animated.spring(anim, {
        toValue: 1,
        friction: 5,
        tension: 60,
        delay: index * 80,
        useNativeDriver: true,
      })
    );
    Animated.stagger(80, animations).start();
  }, []);

  const tags = role === 'client_to_driver' ? TAGS_CLIENT_TO_DRIVER : TAGS_DRIVER_TO_CLIENT;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const animateStarPress = (star: number) => {
    setScore(star);
    starAnims.forEach((anim, index) => {
      if (index < star) {
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1.3,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.spring(anim, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });
  };

  const pickImages = async () => {
    if (photos.length >= 3) {
      Alert.alert('Лимит', 'Можно добавить максимум 3 фото');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
      selectionLimit: 3 - photos.length,
    });

    if (!result.canceled) {
      const newPhotos = result.assets.map((asset) => ({
        uri: asset.uri,
        progress: 0,
      }));
      setPhotos((prev) => [...prev, ...newPhotos].slice(0, 3));
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  // Заглушка загрузки — в реальном проекте используйте uploadBytesResumable
  const uploadPhoto = async (uri: string, index: number): Promise<string> => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 20;
        setPhotos((prev) => {
          const copy = [...prev];
          if (copy[index]) copy[index] = { ...copy[index], progress };
          return copy;
        });
        if (progress >= 100) {
          clearInterval(interval);
          const fakeUrl = `https://example.com/ratings/${orderId}_${index}.jpg`;
          setPhotos((prev) => {
            const copy = [...prev];
            if (copy[index]) copy[index] = { ...copy[index], url: fakeUrl, progress: 100 };
            return copy;
          });
          resolve(fakeUrl);
        }
      }, 200);
    });
  };

  const submitRating = async () => {
    if (score === 0) {
      Alert.alert('Ошибка', 'Поставьте оценку от 1 до 5');
      return;
    }

    setLoading(true);
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        if (!photos[i].url) {
          const url = await uploadPhoto(photos[i].uri, i);
          uploadedUrls.push(url);
        } else {
          uploadedUrls.push(photos[i].url!);
        }
      }

      // Здесь реальный addDoc в Firestore:
      // await addDoc(collection(db, 'ratings'), {
      //   orderId,
      //   fromUserId: currentUserId,
      //   toUserId,
      //   role,
      //   score,
      //   comment: comment.trim() || null,
      //   tags: selectedTags,
      //   images: uploadedUrls,
      //   createdAt: Date.now(),
      // });

      console.log('Rating submitted', {
        orderId,
        toUserId,
        score,
        comment,
        tags: selectedTags,
        images: uploadedUrls,
      });

      Alert.alert('Спасибо!', 'Ваша оценка и фото сохранены');
      onFinish();
    } catch (e) {
      console.error(e);
      Alert.alert('Ошибка', 'Не удалось сохранить отзыв');
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {role === 'client_to_driver' ? 'Оцените водителя' : 'Оцените пассажира'}
      </Text>
      <Text style={styles.subtitle}>{toUserName}</Text>

      {userRating !== null && (
        <RatingDisplay rating={userRating} count={ratingCount} size="large" />
      )}

      {/* Анимированные звёзды */}
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star, index) => (
          <Animated.View
            key={star}
            style={{
              transform: [
                { scale: starAnims[index] },
                {
                  translateY: starAnims[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
              opacity: starAnims[index],
            }}
          >
            <TouchableOpacity onPress={() => animateStarPress(star)} activeOpacity={0.7}>
              <Text style={[styles.star, score >= star && styles.starActive]}>★</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      {/* Фото */}
      <Text style={styles.sectionTitle}>Фото (до 3 шт.)</Text>
      <View style={styles.photosRow}>
        {photos.map((photo, index) => (
          <View key={index} style={styles.photoWrapper}>
            <Image source={{ uri: photo.uri }} style={styles.photo} />
            {photo.progress > 0 && photo.progress < 100 && (
              <View style={styles.progressOverlay}>
                <Text style={styles.progressText}>{Math.round(photo.progress)}%</Text>
              </View>
            )}
            <TouchableOpacity style={styles.removeBtn} onPress={() => removePhoto(index)}>
              <Text style={styles.removeText}>×</Text>
            </TouchableOpacity>
          </View>
        ))}

        {photos.length < 3 && (
          <TouchableOpacity style={styles.addPhotoBtn} onPress={pickImages}>
            <Text style={styles.addPhotoText}>+</Text>
            <Text style={styles.addPhotoLabel}>Фото</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Теги */}
      <Text style={styles.sectionTitle}>Что понравилось?</Text>
      <View style={styles.tags}>
        {tags.map((tag) => (
          <TouchableOpacity
            key={tag}
            style={[styles.tag, selectedTags.includes(tag) && styles.tagActive]}
            onPress={() => toggleTag(tag)}
          >
            <Text
              style={[
                styles.tagText,
                selectedTags.includes(tag) && styles.tagTextActive,
              ]}
            >
              {tag}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Комментарий */}
      <Text style={styles.sectionTitle}>Комментарий (необязательно)</Text>
      <TextInput
        style={styles.input}
        placeholder="Напишите отзыв..."
        value={comment}
        onChangeText={setComment}
        multiline
        maxLength={300}
      />

      <TouchableOpacity
        style={[styles.button, (loading || uploading) && styles.buttonDisabled]}
        onPress={submitRating}
        disabled={loading || uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {loading ? 'Сохраняем...' : 'Отправить оценку'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.skip} onPress={onFinish}>
        <Text style={styles.skipText}>Пропустить</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 8,
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
    gap: 10,
  },
  star: {
    fontSize: 46,
    color: '#e0e0e0',
  },
  starActive: {
    color: '#FFB800',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  photosRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  photoWrapper: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  progressOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    color: '#fff',
    fontWeight: '700',
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  addPhotoBtn: {
    width: 90,
    height: 90,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 28,
    color: '#999',
  },
  addPhotoLabel: {
    fontSize: 12,
    color: '#999',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  tagActive: {
    backgroundColor: '#e3f2fd',
  },
  tagText: {
    fontSize: 14,
    color: '#333',
  },
  tagTextActive: {
    color: '#1565c0',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 14,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  skip: {
    marginTop: 16,
    alignItems: 'center',
  },
  skipText: {
    color: '#999',
    fontSize: 15,
  },
});
