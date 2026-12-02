import { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  BookOpen,
  CircleHelp,
  ScrollText,
  CalendarRange,
  Upload,
  Mic,
  Camera,
  ScanLine,
  Send,
  Sparkles,
  FileText,
  FileSpreadsheet,
  CheckCircle2,
  Plus,
  ChevronRight,
  ChartLine,
  AudioLines,
} from 'lucide-react-native';
import {
  GlassSurface,
  GlassButton,
  Toast,
  useTheme,
} from '@studentos/ui-components';
import type { Tokens } from '@studentos/design-tokens';
import { useAi, SUGGESTIONS } from '../../lib/aiStore';
import { useProfile } from '../../lib/profileStore';
import { AiOrb } from '../../components/AiOrb';
import { FileProcessingCard } from '../../components/FileProcessingCard';

const QUICK_ACTIONS = [
  { key: 'explain', label: 'Explain', icon: BookOpen },
  { key: 'quiz', label: 'Quiz me', icon: CircleHelp },
  { key: 'summarise', label: 'Summarise', icon: ScrollText },
  { key: 'plan', label: 'Plan my study', icon: CalendarRange },
] as const;

const TOOL_ROW = [
  { key: 'upload', label: 'Upload File', icon: Upload },
  { key: 'voice', label: 'Voice Note', icon: Mic },
  { key: 'dictate', label: 'Voice Note', icon: AudioLines },
  { key: 'camera', label: 'Camera', icon: Camera },
  { key: 'scan', label: 'Scan', icon: ScanLine },
] as const;

const FILE_KIND_ICON = {
  pdf: FileText,
  notes: FileText,
  sheet: FileSpreadsheet,
} as const;

export default function AiHubScreen() {
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const styles = makeStyles(tokens);
  const { messages, send, thinking, recentFiles, processing, startFileProcessing, resetProcessing, suggestionUsed, usedSuggestions } = useAi();
  const { profile } = useProfile();

  const [input, setInput] = useState('');
  const [toast, setToast] = useState<{ visible: boolean; message: string }>({ visible: false, message: '' });
  const scrollRef = useRef<ScrollView>(null);

  // Auto-scroll to the newest message.
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
    }
  }, [messages.length, thinking]);

  const submit = (text?: string) => {
    const value = (text ?? input).trim();
    if (!value) return;
    send(value);
    setInput('');
  };

  const quickAction = (label: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (label === 'Explain') submit('Explain a concept I struggled with');
    else if (label === 'Quiz me') submit('Make a quiz on my weakest topic');
    else if (label === 'Summarise') submit('Summarise my recent notes');
    else submit('Help me plan for my exams');
  };

  const name = profile.name || 'there';

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      {/* Header: AI orb + greeting */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.hiAi}>Hi {name} 👋</Text>
          <Text style={styles.hiSub}>How can I help you today?</Text>
        </View>
        <AiOrb size={56} />
      </View>

      {messages.length === 0 && !processing ? (
        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Ask anything input */}
          <GlassSurface tier="primary" style={styles.askBar} borderRadius={tokens.radius.lg}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask anything..."
              placeholderTextColor={tokens.text.tertiary}
              style={styles.askInput}
              accessibilityLabel="Ask StudentOS AI"
              onSubmitEditing={() => submit()}
              returnKeyType="send"
            />
            <Pressable
              onPress={() => submit()}
              accessibilityRole="button"
              accessibilityLabel="Send"
              hitSlop={8}
              style={styles.sendBtn}
            >
              <Mic size={17} color={tokens.text.secondary} strokeWidth={2} />
            </Pressable>
          </GlassSurface>

          {/* Quick actions: 4 glass tiles */}
          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((a) => (
              <GlassSurface
                key={a.key}
                tier="interactive"
                borderRadius={tokens.radius.md}
                onPress={() => quickAction(a.label)}
                accessibilityRole="button"
                accessibilityLabel={a.label}
                style={styles.quickTile}
              >
                <a.icon size={20} color={tokens.text.primary} strokeWidth={1.75} />
                <Text style={styles.quickLabel}>{a.label}</Text>
              </GlassSurface>
            ))}
          </View>

          {/* Suggested for you */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>SUGGESTED FOR YOU</Text>
              <Text style={styles.viewAll}>View all ›</Text>
            </View>
            <View style={styles.suggestionList}>
              {SUGGESTIONS.map((s) => (
                <GlassSurface
                  key={s.id}
                  tier="primary"
                  borderRadius={tokens.radius.md}
                  onPress={() => {
                    suggestionUsed(s.label);
                    submit(s.label);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={s.label}
                  style={styles.suggestionRow}
                >
                  <View style={styles.suggestionIconBox}>
                    <Sparkles size={14} color={tokens.accent.primaryStart} strokeWidth={2} />
                  </View>
                  <View style={styles.suggestionTextCol}>
                    <Text style={styles.suggestionLabel} numberOfLines={1}>
                      {s.label}
                      {usedSuggestions.includes(s.label) ? ' ✓' : ''}
                    </Text>
                    <Text style={styles.suggestionMeta}>{s.meta}</Text>
                  </View>
                  <ChevronRight size={16} color={tokens.text.tertiary} strokeWidth={2} />
                </GlassSurface>
              ))}
            </View>
          </View>

          {/* Recent files */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>RECENT FILES</Text>
              <Text style={styles.viewAll}>View all ›</Text>
            </View>
            <View style={styles.fileRow}>
              {recentFiles.map((f) => {
                const Icon = FILE_KIND_ICON[f.kind];
                return (
                  <GlassSurface
                    key={f.id}
                    tier="primary"
                    borderRadius={tokens.radius.md}
                    onPress={() => {
                      setToast({ visible: true, message: `Opening ${f.name}` });
                      startFileProcessing(f.name);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${f.name}, ${f.size}`}
                    style={styles.fileTile}
                  >
                    <Icon size={18} color={tokens.text.secondary} strokeWidth={1.75} />
                    <Text style={styles.fileName} numberOfLines={2}>
                      {f.name}
                    </Text>
                    <Text style={styles.fileSize}>{f.size}</Text>
                  </GlassSurface>
                );
              })}
            </View>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatBody}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((m) =>
            m.role === 'user' ? (
              <View key={m.id} style={styles.userBubbleWrap}>
                <View style={styles.userBubble}>
                  <Text style={styles.userBubbleText}>{m.text}</Text>
                </View>
              </View>
            ) : (
              <GlassSurface key={m.id} tier="primary" style={styles.aiCard} borderRadius={tokens.radius.lg}>
                <View style={styles.aiCardHead}>
                  <AiOrb size={22} />
                  <Text style={styles.aiCardTitle}>StudentOS AI</Text>
                </View>
                <Text style={styles.aiCardText}>{m.text}</Text>
                {m.card && (
                  <View style={styles.aiCardInner}>
                    {m.card.bullets.map((b) => (
                      <View key={b} style={styles.bulletRow}>
                        <View style={styles.bulletDot} />
                        <Text style={styles.bulletText}>{b}</Text>
                      </View>
                    ))}
                    {m.card.visualization === 'graph' && (
                      <View style={styles.vizRow}>
                        <ChartLine size={14} color={tokens.accent.success} strokeWidth={2} />
                        <Text style={styles.vizText}>Photosynthetic efficiency over time</Text>
                      </View>
                    )}
                    {m.card.convertToNotes && (
                      <GlassButton
                        title="Convert to Notes"
                        icon={FileText}
                        size="sm"
                        variant="primary"
                        onPress={() =>
                          setToast({ visible: true, message: 'Saved to your Biology notes' })
                        }
                        style={styles.convertBtn}
                      />
                    )}
                  </View>
                )}
              </GlassSurface>
            ),
          )}
          {thinking && (
            <GlassSurface tier="primary" style={styles.thinkingCard} borderRadius={tokens.radius.lg}>
              <Text style={styles.thinkingText}>StudentOS AI is thinking…</Text>
            </GlassSurface>
          )}
          {processing && processing.stage !== 'done' && (
            <FileProcessingCard
              name={processing.name}
              size={processing.size}
              pages={processing.pages}
              progress={processing.progress}
              stage={processing.stage}
            />
          )}
          {processing && processing.stage === 'done' && (
            <GlassSurface tier="primary" style={styles.aiCard} borderRadius={tokens.radius.lg}>
              <View style={styles.doneRow}>
                <CheckCircle2 size={18} color={tokens.accent.success} strokeWidth={2} />
                <Text style={styles.doneText}>
                  {processing.name} processed — notes, flashcards and quiz are ready.
                </Text>
              </View>
              <GlassButton title="Done" size="sm" variant="primary" onPress={resetProcessing} style={styles.convertBtn} />
            </GlassSurface>
          )}
        </ScrollView>
      )}

      {/* Bottom composer: message + attachments row */}
      <View style={[styles.composerWrap, { paddingBottom: insets.bottom + tokens.space[2] }]}>
        {messages.length > 0 && (
          <GlassSurface tier="primary" style={styles.askBar} borderRadius={tokens.radius.lg}>
            <Pressable onPress={() => startFileProcessing('Uploaded File.pdf')} accessibilityLabel="Attach file" style={styles.plusBtn}>
              <Plus size={18} color={tokens.text.secondary} strokeWidth={2} />
            </Pressable>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Message StudentOS AI..."
              placeholderTextColor={tokens.text.tertiary}
              style={styles.askInput}
              accessibilityLabel="Message StudentOS AI"
              onSubmitEditing={() => submit()}
              returnKeyType="send"
            />
            <Pressable
              onPress={() => submit()}
              accessibilityRole="button"
              accessibilityLabel="Send"
              hitSlop={8}
              style={styles.sendBtn}
            >
              <Send size={16} color={tokens.accent.primaryStart} strokeWidth={2} />
            </Pressable>
          </GlassSurface>
        )}

        {/* Tool row: upload / voice / camera / scan — the reference's 5-button strip */}
        <View style={styles.toolRow}>
          {TOOL_ROW.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => {
                if (t.key === 'upload' || t.key === 'scan') {
                  startFileProcessing(t.key === 'scan' ? 'Scanned Page.pdf' : 'Class 11 Physics.pdf');
                } else {
                  setToast({ visible: true, message: `${t.label} is coming soon` });
                }
              }}
              accessibilityRole="button"
              accessibilityLabel={t.label}
              style={styles.toolBtn}
            >
              <GlassSurface tier="interactive" borderRadius={tokens.radius.md} style={styles.toolIconBox}>
                <t.icon size={17} color={tokens.text.primary} strokeWidth={1.75} />
              </GlassSurface>
              <Text style={styles.toolLabel}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant="info"
        onDismiss={() => setToast({ visible: false, message: '' })}
        duration={2200}
      />
    </KeyboardAvoidingView>
  );
}

const makeStyles = (t: Tokens) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      paddingHorizontal: t.space[4],
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: t.space[3],
    },
    headerText: { flex: 1 },
    hiAi: {
      fontSize: 17,
      fontWeight: '700',
      color: t.text.primary,
    },
    hiSub: {
      fontSize: t.font.body.size,
      color: t.text.secondary,
      marginTop: 1,
    },
    body: {
      paddingBottom: t.space[8],
      gap: t.space[4],
    },
    chatBody: {
      paddingBottom: t.space[6],
      gap: t.space[3],
    },
    askBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[2],
    },
    askInput: {
      flex: 1,
      fontSize: t.font.body.size,
      color: t.text.primary,
      paddingVertical: t.space[1],
    },
    sendBtn: { padding: t.space[1] },
    plusBtn: { padding: t.space[1] },
    quickGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: t.space[2],
    },
    quickTile: {
      width: '47.5%',
      alignItems: 'center',
      gap: t.space[2],
      paddingVertical: t.space[4],
    },
    quickLabel: {
      fontSize: t.font.label.size,
      fontWeight: '500',
      color: t.text.primary,
    },
    section: { gap: t.space[2] },
    sectionHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: t.text.secondary,
    },
    viewAll: {
      fontSize: t.font.label.size,
      color: t.text.tertiary,
    },
    suggestionList: { gap: t.space[2] },
    suggestionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[3],
      padding: t.space[3],
    },
    suggestionIconBox: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: t.accent.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    suggestionTextCol: {
      flex: 1,
      gap: 1,
    },
    suggestionLabel: {
      fontSize: 12.5,
      fontWeight: '500',
      color: t.text.primary,
    },
    suggestionMeta: {
      fontSize: 10.5,
      color: t.text.tertiary,
    },
    fileRow: {
      flexDirection: 'row',
      gap: t.space[2],
    },
    fileTile: {
      flex: 1,
      padding: t.space[3],
      gap: t.space[1],
    },
    fileName: {
      fontSize: 11,
      fontWeight: '500',
      color: t.text.primary,
      minHeight: 28,
    },
    fileSize: {
      fontSize: 10,
      color: t.text.tertiary,
    },
    userBubbleWrap: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    userBubble: {
      maxWidth: '82%',
      backgroundColor: t.accent.primaryStart,
      borderRadius: t.radius.lg,
      borderBottomRightRadius: 6,
      paddingHorizontal: t.space[3],
      paddingVertical: t.space[2] + 2,
    },
    userBubbleText: {
      fontSize: t.font.body.size,
      color: t.text.onAccent,
    },
    aiCard: {
      padding: t.space[4],
      gap: t.space[2],
      alignSelf: 'stretch',
    },
    aiCardHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    aiCardTitle: {
      fontSize: t.font.label.size,
      fontWeight: '600',
      color: t.text.tertiary,
    },
    aiCardText: {
      fontSize: t.font.body.size,
      lineHeight: t.font.body.size * 1.55,
      color: t.text.primary,
    },
    aiCardInner: {
      gap: t.space[2],
      backgroundColor: t.glass.fill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.glass.border,
      borderRadius: t.radius.md,
      padding: t.space[3],
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    bulletDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: t.accent.primaryStart,
    },
    bulletText: {
      flex: 1,
      fontSize: 12,
      color: t.text.secondary,
    },
    vizRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
      marginTop: t.space[1],
    },
    vizText: {
      fontSize: 10.5,
      color: t.text.tertiary,
      fontStyle: 'italic',
    },
    convertBtn: { alignSelf: 'flex-start' },
    thinkingCard: {
      padding: t.space[4],
      alignSelf: 'flex-start',
    },
    thinkingText: {
      fontSize: t.font.body.size,
      color: t.text.tertiary,
      fontStyle: 'italic',
    },
    doneRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.space[2],
    },
    doneText: {
      flex: 1,
      fontSize: 12.5,
      color: t.text.primary,
    },
    composerWrap: {
      gap: t.space[3],
      paddingTop: t.space[2],
    },
    toolRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    toolBtn: {
      alignItems: 'center',
      gap: t.space[1],
      flex: 1,
    },
    toolIconBox: {
      width: 42,
      height: 42,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toolLabel: {
      fontSize: 9.5,
      color: t.text.tertiary,
    },
  });
