import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { FileUploadRow } from "@/components/ui/FileUploadRow";
import {
  UploadSourceModal,
  type UploadSourceOption,
} from "@/components/ui/UploadSourceModal";
import { useShopPhotoCapture } from "@/hooks/useShopPhotoCapture";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import {
  formatFileLabel,
  pickIdDocument,
  requestAndOpenCamera,
  requestAndOpenPhotoLibrary,
  type PickedMediaFile,
} from "@/utils/mediaPicker";

interface BusinessErrors {
  businessName?: string;
  marketArea?: string;
  shopAddress?: string;
}

/**
 * Wholesaler registration Step 3 screen for business details and KYC uploads.
 */
export default function WholesalerBusinessScreen() {
  const [businessName, setBusinessName] = useState("");
  const [marketArea, setMarketArea] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [cacNumber, setCacNumber] = useState("");
  const [validIdFile, setValidIdFile] = useState<PickedMediaFile | null>(null);
  const [errors, setErrors] = useState<BusinessErrors>({});
  const [idError, setIdError] = useState<string | null>(null);
  const [isPickingId, setIsPickingId] = useState(false);
  const [showIdSourceModal, setShowIdSourceModal] = useState(false);

  const shopPhoto = useShopPhotoCapture("shop-exterior.jpg");

  const clearFieldError = (field: keyof BusinessErrors) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleSelectIdSource = async (source: UploadSourceOption) => {
    setIdError(null);
    setIsPickingId(true);
    try {
      const outcome =
        source === "files"
          ? await pickIdDocument()
          : source === "library"
            ? await requestAndOpenPhotoLibrary("valid-id.jpg")
            : await requestAndOpenCamera("valid-id.jpg");

      if (outcome.status === "success") {
        setValidIdFile(outcome.file);
        setIdError(null);
      } else if (outcome.status !== "canceled") {
        setIdError(outcome.message);
      }
    } finally {
      setIsPickingId(false);
    }
  };

  const handleContinue = () => {
    const nextErrors: BusinessErrors = {};

    if (!businessName.trim()) {
      nextErrors.businessName = "Please enter your business name.";
    }
    if (!marketArea.trim()) {
      nextErrors.marketArea = "Please enter your market or area.";
    }
    if (!shopAddress.trim()) {
      nextErrors.shopAddress = "Please enter your shop address.";
    }

    let hasUploadError = false;
    if (!validIdFile) {
      setIdError("Please upload a clear valid ID document.");
      hasUploadError = true;
    }
    if (!shopPhoto.photoFile) {
      shopPhoto.setPhotoError("Please snap a photo of your shop.");
      hasUploadError = true;
    }

    if (Object.keys(nextErrors).length > 0 || hasUploadError) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    router.push({
      pathname: "/(auth)/wholesaler-delivery",
      params: {
        businessName: businessName.trim(),
        marketArea: marketArea.trim(),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <OnboardingHeader
            showBack={false}
            step={3}
            totalSteps={4}
            logoHeight={100}
          />

          <Text style={styles.heading}>Tell us about your business</Text>

          <Text style={styles.subtitle}>
            We verify this before your store goes live.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Business Name</Text>
            <TextInput
              style={[
                styles.input,
                Boolean(errors.businessName) && styles.inputError,
              ]}
              placeholder="Enter Your Business Name"
              placeholderTextColor={colors.textSecondary}
              value={businessName}
              onChangeText={(value) => {
                setBusinessName(value);
                clearFieldError("businessName");
              }}
            />
            <FieldError message={errors.businessName} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Market or Area</Text>
            <TextInput
              style={[
                styles.input,
                Boolean(errors.marketArea) && styles.inputError,
              ]}
              placeholder="Idumota"
              placeholderTextColor={colors.textLight}
              value={marketArea}
              onChangeText={(value) => {
                setMarketArea(value);
                clearFieldError("marketArea");
              }}
            />
            <FieldError message={errors.marketArea} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Shop Address</Text>
            <TextInput
              style={[
                styles.input,
                Boolean(errors.shopAddress) && styles.inputError,
              ]}
              placeholder="Enter Your Shop Address"
              placeholderTextColor={colors.textLight}
              value={shopAddress}
              onChangeText={(value) => {
                setShopAddress(value);
                clearFieldError("shopAddress");
              }}
            />
            <FieldError message={errors.shopAddress} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>CAC Number(optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="For Example RC 1234567"
              placeholderTextColor={colors.textLight}
              value={cacNumber}
              onChangeText={setCacNumber}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Upload a Valid ID</Text>
            <Text style={styles.helperText}>
              Upload a clear photo or PDF of your government-issued ID (e.g.
              National ID, Voter&apos;s card, driver&apos;s licence or
              international passport)
            </Text>
            <FileUploadRow
              fileLabel={formatFileLabel(validIdFile)}
              previewUri={validIdFile?.isImage ? validIdFile.uri : undefined}
              isDocument={Boolean(validIdFile && !validIdFile.isImage)}
              emptyIcon="cloud-upload-outline"
              placeholder="No document selected"
              actionLabel={validIdFile ? "Replace" : "Upload"}
              loading={isPickingId}
              error={idError}
              onPress={() => {
                setIdError(null);
                setShowIdSourceModal(true);
              }}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Photo of Your Shop</Text>
            <FileUploadRow
              fileLabel={formatFileLabel(shopPhoto.photoFile)}
              previewUri={shopPhoto.photoFile?.uri}
              emptyIcon="camera-outline"
              placeholder="No photo yet"
              actionLabel={shopPhoto.photoFile ? "Replace" : "Take Photo"}
              loading={shopPhoto.isCapturing}
              error={shopPhoto.photoError}
              onPress={() => void shopPhoto.captureFromCamera()}
            />
            {shopPhoto.cameraUnavailable ? (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => void shopPhoto.chooseFromLibrary()}
              >
                <Text style={styles.fallbackLink}>
                  Choose shop photo from library instead
                </Text>
              </TouchableOpacity>
            ) : null}
            <Text style={styles.photoHint}>
              JPG or PNG (PDF allowed for ID), maximum 5MB.
            </Text>
          </View>

          <AppButton
            title="Continue"
            style={styles.continueSpacing}
            onPress={handleContinue}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <UploadSourceModal
        visible={showIdSourceModal}
        title="Upload Valid ID"
        subtitle="Select a file or photo of your valid ID. Your phone will ask permission before accessing your photos or camera."
        onSelect={(source) => void handleSelectIdSource(source)}
        onClose={() => setShowIdSourceModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primaryLight,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.primaryLight,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.xl,
    gap: spacing.lg,
    alignItems: "flex-start",
  },
  heading: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
  },
  field: {
    width: "100%",
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  helperText: {
    fontSize: typography.fontSize.caption,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  input: {
    width: "100%",
    height: 52,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.error,
  },
  fallbackLink: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  photoHint: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  continueSpacing: {
    marginTop: spacing.xs,
  },
});
