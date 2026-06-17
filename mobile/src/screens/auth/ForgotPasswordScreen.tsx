import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { authApi } from '../../services/api/auth.api';
import { colors, spacing, fontSizes } from '../../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email) return;
    setIsLoading(true);
    try {
      await authApi.forgotPassword(email);
      setStep('otp');
    } catch {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!otp || !newPassword) return;
    setIsLoading(true);
    try {
      await authApi.resetPassword({ email, otp, new_password: newPassword });
      Alert.alert('Success', 'Password reset successfully.', [
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error?.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reset Password</Text>
      <Text style={styles.subtitle}>
        {step === 'email'
          ? "Enter your email and we'll send a 6-digit OTP"
          : `Enter the OTP sent to ${email}`}
      </Text>

      {step === 'email' ? (
        <>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            mode="outlined"
            style={styles.input}
            accessibilityLabel="Email input for password reset"
          />
          <Button
            mode="contained"
            onPress={handleSendOTP}
            loading={isLoading}
            disabled={isLoading || !email}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Send OTP
          </Button>
        </>
      ) : (
        <>
          <TextInput
            label="6-digit OTP"
            value={otp}
            onChangeText={setOtp}
            keyboardType="numeric"
            maxLength={6}
            mode="outlined"
            style={styles.input}
            accessibilityLabel="OTP input"
          />
          <TextInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            mode="outlined"
            style={styles.input}
            accessibilityLabel="New password input"
          />
          <Button
            mode="contained"
            onPress={handleResetPassword}
            loading={isLoading}
            disabled={isLoading || !otp || !newPassword}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Reset Password
          </Button>
        </>
      )}

      <Button onPress={() => navigation.goBack()} style={styles.backBtn}>Back to Login</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: colors.neutralLight, padding: spacing.xxxl, justifyContent: 'center' },
  title:        { fontSize: fontSizes.h1, fontWeight: '700', color: colors.neutralDark, marginBottom: spacing.sm },
  subtitle:     { fontSize: fontSizes.body, color: colors.neutralMed, marginBottom: spacing.xxxl },
  input:        { backgroundColor: colors.white, marginBottom: spacing.sm },
  button:       { borderRadius: 12, marginTop: spacing.lg },
  buttonContent:{ height: 48 },
  backBtn:      { marginTop: spacing.md },
});
