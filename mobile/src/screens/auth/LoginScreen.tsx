import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { loginThunk, clearError } from '../../store/slices/authSlice';
import { colors, spacing, fontSizes } from '../../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import * as LocalAuthentication from 'expo-local-authentication';
import { tokenStorage } from '../../services/tokenStorage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export function LoginScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    dispatch(clearError());
    dispatch(loginThunk(data));
  };

  const handleBiometric = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) {
      Alert.alert('Biometric login is not available on this device.');
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to sign in',
      fallbackLabel: 'Use password',
    });
    if (result.success) {
      // Token already stored — dispatch loadUser
      Alert.alert('Biometric login successful');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>💰</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        {/* Error */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Form */}
        <View style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Email"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
                mode="outlined"
                error={!!errors.email}
                style={styles.input}
                accessibilityLabel="Email input"
              />
            )}
          />
          {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Password"
                value={value}
                onChangeText={onChange}
                secureTextEntry={!showPassword}
                mode="outlined"
                error={!!errors.password}
                style={styles.input}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
                accessibilityLabel="Password input"
              />
            )}
          />
          {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}

          <TouchableOpacity
            onPress={() => navigation.navigate('ForgotPassword')}
            accessibilityRole="button"
            accessibilityLabel="Forgot password"
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            disabled={isLoading}
            style={styles.button}
            contentStyle={styles.buttonContent}
            accessibilityLabel="Sign in button"
          >
            Sign In
          </Button>

          <Button
            mode="outlined"
            onPress={handleBiometric}
            style={styles.biometricBtn}
            icon="fingerprint"
            accessibilityLabel="Biometric login button"
          >
            Sign in with Biometrics
          </Button>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.linkText}>Register</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.neutralLight },
  scroll:     { flexGrow: 1, justifyContent: 'center', padding: spacing.xxxl },
  header:     { alignItems: 'center', marginBottom: spacing.xxxl },
  logo:       { fontSize: 56, marginBottom: spacing.md },
  title:      { fontSize: fontSizes.h1, fontWeight: '700', color: colors.neutralDark },
  subtitle:   { fontSize: fontSizes.body, color: colors.neutralMed, marginTop: spacing.xs },
  errorBox:   { backgroundColor: '#FEE2E2', borderRadius: 8, padding: spacing.md, marginBottom: spacing.lg },
  errorText:  { color: colors.danger, fontSize: fontSizes.body },
  form:       { gap: spacing.sm },
  input:      { backgroundColor: colors.white },
  fieldError: { color: colors.danger, fontSize: fontSizes.label, marginTop: -spacing.xs },
  forgotText: { color: colors.primary, textAlign: 'right', fontSize: fontSizes.label, marginTop: spacing.xs },
  button:     { marginTop: spacing.lg, borderRadius: 12 },
  buttonContent: { height: 48 },
  biometricBtn:  { marginTop: spacing.sm, borderRadius: 12 },
  footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xxxl },
  footerText: { color: colors.neutralMed },
  linkText:   { color: colors.primary, fontWeight: '600' },
});
