import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../context/HevyContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BulkyDialogModal, DialogState } from './BulkyDialogModal';

interface Props {
  visible: boolean;
  onClose: () => void;
}

type AuthMode = 'login' | 'signup' | 'forgot';

export function AuthModal({ visible, onClose }: Props) {
  const { theme, syncNow } = useHevy();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const handleSubmit = async () => {
    if (!supabase || !isSupabaseConfigured) {
      setDialog({
        title: 'Supabase Not Configured',
        message:
          'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in your environment to enable Cloud Sync.',
      });
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setDialog({ title: 'Missing Email', message: 'Please enter your email address.' });
      return;
    }

    setLoading(true);
    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
        if (error) throw error;
        setDialog({
          title: 'Check Your Email',
          message: 'Password reset instructions have been sent.',
        });
        setMode('login');
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setDialog({
            title: 'Weak Password',
            message: 'Password must be at least 6 characters.',
          });
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signUp({ email: cleanEmail, password });
        if (error) throw error;
        setDialog({
          title: 'Account Created',
          message: 'You are signed in! Syncing your local data to the cloud.',
          buttons: [{ text: 'OK', onPress: () => onClose() }],
        });
        await syncNow();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        await syncNow();
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setDialog({ title: 'Auth Error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView
          style={[styles.container, { backgroundColor: theme.background }]}
          edges={['top', 'bottom']}
        >
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={theme.text} />
            </Pressable>
            <Text style={[styles.title, { color: theme.text }]}>
              {mode === 'login' ? 'Sign In to Bulky' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {!isSupabaseConfigured && (
              <View style={[styles.noticeCard, { backgroundColor: theme.warningSoft, borderColor: theme.warning }]}>
                <Ionicons name="cloud-offline-outline" size={20} color={theme.warning} />
                <Text style={[styles.noticeText, { color: theme.text }]}>
                  Cloud sync keys are not configured in this build. Bulky works 100% offline; add{' '}
                  <Text style={{ fontWeight: '700' }}>EXPO_PUBLIC_SUPABASE_URL</Text> &{' '}
                  <Text style={{ fontWeight: '700' }}>EXPO_PUBLIC_SUPABASE_ANON_KEY</Text> to enable sync.
                </Text>
              </View>
            )}

            <Text style={[styles.label, { color: theme.textMuted }]}>EMAIL</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
            />

            {mode !== 'forgot' && (
              <>
                <Text style={[styles.label, { color: theme.textMuted }]}>PASSWORD</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={theme.textMuted}
                  secureTextEntry
                  style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
                />
              </>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              style={[styles.submitBtn, { backgroundColor: theme.primary }]}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitText}>
                  {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Email'}
                </Text>
              )}
            </Pressable>

            <View style={styles.linksRow}>
              {mode !== 'login' && (
                <Pressable onPress={() => setMode('login')}>
                  <Text style={[styles.linkText, { color: theme.primary }]}>Back to Sign In</Text>
                </Pressable>
              )}
              {mode === 'login' && (
                <>
                  <Pressable onPress={() => setMode('signup')}>
                    <Text style={[styles.linkText, { color: theme.primary }]}>Create Account</Text>
                  </Pressable>
                  <Pressable onPress={() => setMode('forgot')}>
                    <Text style={[styles.linkText, { color: theme.textSecondary }]}>Forgot Password?</Text>
                  </Pressable>
                </>
              )}
            </View>
          </ScrollView>
          <BulkyDialogModal dialog={dialog} onDismiss={() => setDialog(null)} />
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 17, fontWeight: '800' },
  content: { padding: 18, gap: 12 },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 19 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 4 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  submitBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 4,
  },
  linkText: { fontSize: 14, fontWeight: '700' },
});
