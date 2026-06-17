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
import { registerThunk, clearError } from '../../store/slices/authSlice';
import { colors, spacing, fontSizes } from '../../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must include an uppercase letter')
    .regex(/[a-z]/, 'Must include a lowercase letter')
    .regex(/[0-9]/, 'Must include a number'),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});
type FormData = z.infer<typeof schema>;

export function RegisterScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const [showPwd, setShowPwd] = useState(false);

  const { control, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const password = watch('password', '');
  const strength = !password ? 0 : password.length >= 12 && /[!@#$%]/.test(password) ? 3 : password.length >= 8 ? 2 : 1;
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];
  const strengthColors = ['', colors.danger, colors.warning, colors.success];

  const onSubmit = async (data: FormData) => {
    dispatch(clearError());
    const result = await dispatch(registerThunk({
      full_name: data.full_name,
      email: data.email,
      password: data.password,
    }));
    if (registerThunk.fulfilled.match(result)) {
      Alert.alert('Account Created', 'Please check your email to verify your account.', [
        { text: 'Go to Login', onPress: () => navigation.navigate('Login') },
      ]);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Start managing your finances</Text>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.form}>
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Full Name"
                value={value}
                onChangeText={onChange}
                mode="outlined"
                error={!!errors.full_name}
                style={styles.input}
                accessibilityLabel="Full name input"
              />
            )}
          />
          {errors.full_name && <Text style={styles.fieldError}>{errors.full_name.message}</Text>}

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
                secureTextEntry={!showPwd}
                mode="outlined"
                error={!!errors.password}
                style={styles.input}
                right={<TextInput.Icon icon={showPwd ? 'eye-off' : 'eye'} onPress={() => setShowPwd(!showPwd)} />}
                accessibilityLabel="Password input"
              />
            )}
          />
          {password.length > 0 && (
            <View style={styles.strengthRow}>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[styles.strengthBar, { backgroundColor: i <= strength ? strengthColors[strength] : '#E5E7EB' }]}
                />
              ))}
              <Text style={[styles.strengthLabel, { color: strengthColors[strength] }]}>
                {strengthLabels[strength]}
              </Text>
            </View>
          )}
          {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}

          <Controller
            control={control}
            name="confirm_password"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Confirm Password"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                mode="outlined"
                error={!!errors.confirm_password}
                style={styles.input}
                accessibilityLabel="Confirm password input"
              />
            )}
          />
          {errors.confirm_password && <Text style={styles.fieldError}>{errors.confirm_password.message}</Text>}

          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            disabled={isLoading}
            style={styles.button}
            contentStyle={styles.buttonContent}
            accessibilityLabel="Create account button"
          >
            Create Account
          </Button>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: colors.neutralLight },
  scroll:       { flexGrow: 1, justifyContent: 'center', padding: spacing.xxxl },
  header:       { marginBottom: spacing.xxxl },
  title:        { fontSize: fontSizes.h1, fontWeight: '700', color: colors.neutralDark },
  subtitle:     { fontSize: fontSizes.body, color: colors.neutralMed, marginTop: spacing.xs },
  errorBox:     { backgroundColor: '#FEE2E2', borderRadius: 8, padding: spacing.md, marginBottom: spacing.lg },
  errorText:    { color: colors.danger },
  form:         { gap: spacing.sm },
  input:        { backgroundColor: colors.white },
  fieldError:   { color: colors.danger, fontSize: fontSizes.label },
  strengthRow:  { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  strengthBar:  { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel:{ fontSize: fontSizes.label, fontWeight: '600' },
  button:       { marginTop: spacing.lg, borderRadius: 12 },
  buttonContent:{ height: 48 },
  footer:       { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xxxl },
  footerText:   { color: colors.neutralMed },
  linkText:     { color: colors.primary, fontWeight: '600' },
});
