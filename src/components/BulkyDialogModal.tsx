import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useHevy } from '../context/HevyContext';

export interface DialogButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface DialogState {
  title: string;
  message: string;
  buttons?: DialogButton[];
}

interface Props {
  dialog: DialogState | null;
  onDismiss: () => void;
}

export function BulkyDialogModal({ dialog, onDismiss }: Props) {
  const { theme } = useHevy();
  if (!dialog) return null;

  const buttons: DialogButton[] =
    dialog.buttons && dialog.buttons.length > 0
      ? dialog.buttons
      : [{ text: 'OK', style: 'default' }];

  return (
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.title, { color: theme.text }]}>{dialog.title}</Text>
          <Text style={[styles.message, { color: theme.textSecondary }]}>{dialog.message}</Text>

          <View style={styles.actions}>
            {buttons.map((btn, idx) => {
              const isDestructive = btn.style === 'destructive';
              const isCancel = btn.style === 'cancel';
              return (
                <Pressable
                  key={`${btn.text}-${idx}`}
                  onPress={() => {
                    onDismiss();
                    btn.onPress?.();
                  }}
                  style={[
                    styles.btn,
                    isDestructive
                      ? {
                          backgroundColor: theme.dangerSoft,
                          borderColor: 'rgba(239, 68, 68, 0.35)',
                          borderWidth: 1,
                        }
                      : isCancel
                      ? {
                          backgroundColor: theme.surfaceElevated,
                          borderColor: theme.border,
                          borderWidth: 1,
                        }
                      : {
                          backgroundColor: theme.primary,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.btnText,
                      {
                        color: isDestructive
                          ? theme.danger
                          : isCancel
                          ? theme.text
                          : '#FFFFFF',
                      },
                    ]}
                  >
                    {btn.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    gap: 10,
  },
  title: { fontSize: 18, fontWeight: '800' },
  message: { fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontSize: 14, fontWeight: '700' },
});
