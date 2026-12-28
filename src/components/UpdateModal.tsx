import React, { useEffect, useRef, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const RELEASE_API_URL = 'https://api.github.com/repos/ayankhatri655-wq/Bulky/releases/latest';

interface ReleaseData {
  version: string;
  tagName: string;
  notes: string;
  publishedAt: string;
  apkName: string;
  apkUrl: string;
  apkSize: number;
}

function parseSemver(raw: string): number[] {
  return raw
    .trim()
    .replace(/^v/i, '')
    .split(/[^0-9]+/)
    .filter(Boolean)
    .map((n) => parseInt(n, 10))
    .filter((n) => !Number.isNaN(n));
}

function isRemoteNewer(installed: string, remote: string): boolean {
  const a = parseSemver(installed);
  const b = parseSemver(remote);
  if (a.length === 0 || b.length === 0) return false;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (bv > av) return true;
    if (bv < av) return false;
  }
  return false;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Unknown size';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function UpdateModal({ ready }: { ready: boolean }) {
  const checkedRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [release, setRelease] = useState<ReleaseData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const installedVersion = '1.2.0';

  useEffect(() => {
    if (!ready || checkedRef.current) return;
    checkedRef.current = true;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(RELEASE_API_URL, {
          headers: { Accept: 'application/vnd.github+json', 'Cache-Control': 'no-cache' },
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json.draft || json.prerelease) return;

        const assets: Array<{ name?: string; browser_download_url?: string; size?: number }> =
          Array.isArray(json.assets) ? json.assets : [];
        const apk = assets.find(
          (a) =>
            typeof a.name === 'string' &&
            a.name.toLowerCase().endsWith('.apk') &&
            typeof a.browser_download_url === 'string' &&
            a.browser_download_url.startsWith('https://')
        );
        if (!apk || !apk.browser_download_url) return;

        const tagMatch = String(json.tag_name || '').match(/\d+(\.\d+)+/);
        const nameMatch = String(json.name || '').match(/\d+(\.\d+)+/);
        const remoteVer = tagMatch
          ? tagMatch[0]
          : nameMatch
            ? nameMatch[0]
            : String(json.tag_name || json.name || '').replace(/^v/i, '');

        if (!cancelled && isRemoteNewer(installedVersion, remoteVer)) {
          setRelease({
            version: remoteVer,
            tagName: String(json.tag_name || remoteVer),
            notes: String(json.body || '').trim() || 'Bug fixes and performance improvements.',
            publishedAt: String(json.published_at || '').slice(0, 10),
            apkName: apk.name || 'Bulky.apk',
            apkUrl: apk.browser_download_url,
            apkSize: apk.size ?? 0,
          });
          setVisible(true);
        }
      } catch {
        // Offline or rate-limited: continue app startup normally
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, installedVersion]);

  if (!release) return null;

  const handleUpdateNow = async () => {
    setErrorMsg(null);
    try {
      await Linking.openURL(release.apkUrl);
      setVisible(false);
    } catch {
      setErrorMsg('Could not open download link. Please try again.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.badge}>UPDATE AVAILABLE!</Text>
          <Text style={styles.title}>Bulky v{release.version}</Text>
          <Text style={styles.meta}>
            Current: v{installedVersion} • Size: {formatBytes(release.apkSize)}
            {release.publishedAt ? `\nReleased: ${release.publishedAt}` : ''}
          </Text>

          <Text style={styles.notesLabel}>What's New</Text>
          <ScrollView style={styles.notesBox}>
            <Text style={styles.notesText}>{release.notes}</Text>
          </ScrollView>

          {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.laterBtn]} onPress={() => setVisible(false)}>
              <Text style={styles.laterText}>Later</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.updateBtn]} onPress={handleUpdateNow}>
              <Text style={styles.updateText}>Update Now</Text>
            </Pressable>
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
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#14161D',
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: '#262A36',
  },
  badge: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
  },
  meta: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 6,
    marginBottom: 14,
    lineHeight: 18,
  },
  notesLabel: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  notesBox: {
    maxHeight: 120,
    backgroundColor: '#0A0A0C',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  notesText: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 19,
  },
  error: {
    color: '#FCA5A5',
    fontSize: 12,
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  laterBtn: {
    backgroundColor: '#1E293B',
  },
  updateBtn: {
    backgroundColor: '#0284C7',
  },
  laterText: {
    color: '#94A3B8',
    fontWeight: '700',
    fontSize: 14,
  },
  updateText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
