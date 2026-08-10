import React, { useState } from 'react';
import { View, Image, ScrollView, Text, TouchableOpacity, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface Props {
  onImagesSelected: (images: ImagePicker.ImagePickerAsset[]) => void;
  maxImages?: number;
}

export default function CameraCapture({ onImagesSelected, maxImages = 5 }: Props) {
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Se necesita permiso para acceder a la galería');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
      selectionLimit: maxImages - images.length,
    });

    if (!result.canceled) {
      const newImages = [...images, ...result.assets];
      setImages(newImages);
      onImagesSelected(newImages);
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    onImagesSelected(newImages);
  };

  return (
    <View className="my-2">
      <TouchableOpacity
        className="bg-[#27E6CE] py-3 rounded-xl flex-row items-center justify-center"
        onPress={pickImages}
        activeOpacity={0.7}
      >
        <Icon name="photo-camera" size={24} color="white" />
        <Text className="text-white font-semibold ml-2">Seleccionar imágenes</Text>
      </TouchableOpacity>
      
      {images.length > 0 && (
        <ScrollView horizontal className="mt-3" showsHorizontalScrollIndicator={false}>
          {images.map((img, idx) => (
            <View key={idx} className="relative mr-3">
              <Image source={{ uri: img.uri }} className="w-24 h-24 rounded-xl" />
              <TouchableOpacity
                className="absolute -top-2 -right-2 bg-red-500 rounded-full w-7 h-7 items-center justify-center shadow"
                onPress={() => removeImage(idx)}
              >
                <Icon name="close" size={16} color="white" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
      
      <Text className="text-xs text-gray-500 mt-2">
        {images.length} de {maxImages} imágenes seleccionadas
      </Text>
    </View>
  );
}