import React, { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size } from "@/constants/theme";
import { Avatar } from "@/components/common/Avatar";
import { Icon } from "@/components/common/Icon";

interface ProfileImagePickerProps {
  image: string | null;
  name: string;
  onImageSelect: (imageUri: string) => void;
}

/** The member's photo with a button to change it. */
export const ProfileImagePicker: React.FC<ProfileImagePickerProps> = ({
  image,
  name,
  onImageSelect,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const { colors } = useTheme();

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please grant permission to access your photos to change your profile picture.",
        [{ text: "OK" }],
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    try {
      setIsLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onImageSelect(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", "Failed to pick image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Avatar name={name} image={image} size={96} ring />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={image ? "Change photo" : "Add a photo"}
        onPress={pickImage}
        disabled={isLoading}
        hitSlop={8}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.primary, borderColor: colors.surface },
          pressed && styles.pressed,
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <Icon name="camera" size={18} color="onPrimary" />
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignSelf: "center" },
  button: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.pill,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.85 },
});
