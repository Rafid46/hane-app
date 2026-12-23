import { Image } from 'expo-image';
import { Archive, ArrowLeft, Lightbulb, Tag, Trash2 } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Keyboard,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Label } from '@/types/note.types';

const DRAWER_WIDTH = 280;

interface LabelsSidebarDrawerProps {
  visible: boolean;
  labels: Label[];
  isLoading: boolean;
  selectedLabel: Label | null;
  archivedCount: number;
  binCount: number;
  onClose: () => void;
  onSelectLabel: (label: Label | null) => void;
}

export function LabelsSidebarDrawer({
  visible,
  labels,
  isLoading,
  selectedLabel,
  archivedCount,
  binCount,
  onClose,
  onSelectLabel,
}: LabelsSidebarDrawerProps) {
  const theme = useTheme();
  const [mounted, setMounted] = useState(visible);
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const isClosingRef = useRef(false);
  const wasVisibleRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const backdropOpacity = useMemo(
    () =>
      translateX.interpolate({
        inputRange: [-DRAWER_WIDTH, 0],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    [translateX]
  );

  const animateClose = useCallback(
    (notifyParent = true) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      translateX.stopAnimation();
      Animated.timing(translateX, {
        toValue: -DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        isClosingRef.current = false;
        wasVisibleRef.current = false;
        setMounted(false);
        if (notifyParent) {
          onCloseRef.current();
        }
      });
    },
    [translateX]
  );

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      Keyboard.dismiss();
      wasVisibleRef.current = true;
      isClosingRef.current = false;
      setMounted(true);
      translateX.stopAnimation();
      translateX.setValue(-DRAWER_WIDTH);
      Animated.timing(translateX, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start();
    } else if (!visible && wasVisibleRef.current) {
      animateClose(false);
    }
  }, [visible, translateX, animateClose]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_evt, gesture) =>
          gesture.dx < -16 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dx < -16 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderGrant: () => {
          translateX.stopAnimation();
        },
        onPanResponderMove: (_evt, gesture) => {
          const nextX = Math.max(-DRAWER_WIDTH, Math.min(0, gesture.dx));
          translateX.setValue(nextX);
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx < -DRAWER_WIDTH * 0.3 || gesture.vx < -0.5) {
            animateClose(true);
          } else {
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
              damping: 26,
              stiffness: 260,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            damping: 26,
            stiffness: 260,
          }).start();
        },
      }),
    [animateClose, translateX]
  );

  const handleSelect = (label: Label | null) => {
    onSelectLabel(label);
    animateClose(true);
  };

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={() => animateClose(true)}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={styles.backdropPress} onPress={() => animateClose(true)} />
        </Animated.View>

        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.drawer,
            {
              backgroundColor: theme.card,
              borderRightColor: theme.border,
              transform: [{ translateX }],
            },
          ]}>
          <SafeAreaView style={styles.safeArea}>
            <View style={[styles.topRow, { borderBottomColor: theme.border }]}>
              <Image
                source={require('@/assets/images/hane.png')}
                contentFit="contain"
                contentPosition="left"
                style={styles.logo}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close labels sidebar"
                onPress={() => animateClose(true)}
                style={[styles.closeButton, { backgroundColor: theme.backgroundElement }]}>
                <ArrowLeft size={16} color={theme.text} />
              </Pressable>
            </View>

            <View style={styles.allNotesSection}>
              <Pressable
                onPress={() => handleSelect(null)}
                style={[
                  styles.navItem,
                  !selectedLabel && { backgroundColor: theme.backgroundElement },
                ]}>
                <Lightbulb
                  size={17}
                  color={!selectedLabel ? theme.text : theme.textSecondary}
                />
                <Text
                  style={[
                    styles.navLabel,
                    { color: !selectedLabel ? theme.text : theme.textSecondary },
                    !selectedLabel && styles.navLabelActive,
                  ]}>
                  All Notes
                </Text>
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                LABELS
              </Text>
            </View>

            <ScrollView
              style={styles.labelsList}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              {isLoading ? (
                <View style={styles.loaderBox}>
                  <ActivityIndicator size="small" color={theme.textSecondary} />
                </View>
              ) : labels.length === 0 ? (
                <View
                  style={[
                    styles.emptyBox,
                    {
                      borderColor: theme.border,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}>
                  <View
                    style={[
                      styles.emptyIconBadge,
                      { backgroundColor: 'rgba(187, 220, 18, 0.2)' },
                    ]}>
                    <Tag size={15} color={theme.brandAccent} />
                  </View>
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No labels yet
                  </Text>
                  <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                    Organize your notes with labels from your workspace.
                  </Text>
                </View>
              ) : (
                labels.map((label) => {
                  const isSelected = selectedLabel?.id === label.id;
                  return (
                    <Pressable
                      key={label.id}
                      onPress={() => handleSelect(isSelected ? null : label)}
                      style={[
                        styles.navItem,
                        isSelected && { backgroundColor: theme.backgroundElement },
                      ]}>
                      <View
                        style={[
                          styles.colorDot,
                          { backgroundColor: label.color || theme.brandAccent },
                        ]}
                      />
                      <Text
                        style={[
                          styles.navLabel,
                          { color: isSelected ? theme.text : theme.textSecondary },
                          isSelected && styles.navLabelActive,
                        ]}
                        numberOfLines={1}>
                        {label.name}
                      </Text>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: theme.border }]}>
              <View style={styles.footerRow}>
                <View style={styles.footerLeft}>
                  <Archive size={16} color={theme.textSecondary} />
                  <Text style={[styles.footerLabel, { color: theme.textSecondary }]}>
                    Archive
                  </Text>
                </View>
                <View style={[styles.countPill, { backgroundColor: theme.backgroundElement }]}>
                  <Text style={[styles.countText, { color: theme.textSecondary }]}>
                    {archivedCount}
                  </Text>
                </View>
              </View>

              <View style={styles.footerRow}>
                <View style={styles.footerLeft}>
                  <Trash2 size={16} color={theme.textSecondary} />
                  <Text style={[styles.footerLabel, { color: theme.textSecondary }]}>
                    Bin
                  </Text>
                </View>
                <View style={[styles.countPill, { backgroundColor: theme.backgroundElement }]}>
                  <Text style={[styles.countText, { color: theme.textSecondary }]}>
                    {binCount}
                  </Text>
                </View>
              </View>
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  backdropPress: {
    flex: 1,
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    borderRightWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 8, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  logo: {
    width: 84,
    height: 26,
    borderRadius: 6,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allNotesSection: {
    marginTop: 14,
  },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  labelsList: {
    flex: 1,
  },
  loaderBox: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  navItem: {
    height: 42,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 2,
  },
  navLabel: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  navLabelActive: {
    fontWeight: '700',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  emptyBox: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: Spacing.three,
    alignItems: 'center',
    gap: 6,
  },
  emptyIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 4,
  },
  footerRow: {
    height: 38,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  countPill: {
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
