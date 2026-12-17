import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useRouter } from "expo-router";
import { sharedStyles as S, spacing } from "@/constants/theme";
import { Button, SegmentedControl } from "./controls";
import { DropdownSelect, Field, Input, PasswordStrength, SignaturePad } from "./forms";
import { FormHeading, Screen, TopBar } from "./layout";
import { Text } from "./primitives";

export type FieldOption = { value: string; label: string };

export type FieldRule<T> = {
  required?: string;
  minLen?: [number, string];
  email?: string;
  isoDate?: [string, string];
  trim?: boolean;
  custom?: (value: string, values: T) => string | undefined;
};

const INPUT_PRESETS = {
  email: { keyboardType: "email-address", textContentType: "username", autoComplete: "email" },
  password: { secureTextEntry: true, textContentType: "newPassword", autoComplete: "new-password" },
  currentPassword: {
    secureTextEntry: true,
    textContentType: "password",
    autoComplete: "current-password",
  },
  phone: { keyboardType: "phone-pad", textContentType: "telephoneNumber", autoComplete: "tel" },
  numeric: { keyboardType: "numeric" },
  words: { autoCapitalize: "words" },
  sentences: { autoCapitalize: "sentences" },
  chars: { autoCapitalize: "characters" },
  date: { keyboardType: "numbers-and-punctuation" },
  multiline: { multiline: true, autoCapitalize: "sentences" },
} satisfies Record<string, Partial<TextInputProps>>;

export type FieldSpec<T extends object> = {
  key: Extract<keyof T, string>;
  kind?: keyof typeof INPUT_PRESETS | "text" | "select" | "segmented" | "signature" | "custom";
  label?: string;
  placeholder?: string;
  helper?: string;
  testID?: string;
  editable?: boolean;
  numberOfLines?: number;
  strength?: boolean;
  options?: FieldOption[];
  rules?: FieldRule<T>;
  onSelect?: (value: string) => void;
  render?: (ctx: {
    value: string;
    error?: string;
    onChange: (value: string) => void;
  }) => React.ReactNode;
};

export const field = <T extends object>(
  key: Extract<keyof T, string>,
  label: string,
  placeholder?: string,
  opts?: Omit<FieldSpec<T>, "key" | "label" | "placeholder">,
): FieldSpec<T> => ({ key, label, placeholder, ...opts });

export function validateFields<T extends object>(
  specs: readonly FieldSpec<T>[],
  values: T,
): Partial<Record<Extract<keyof T, string>, string>> {
  const errors: Partial<Record<Extract<keyof T, string>, string>> = {};
  const rec = values as Record<string, unknown>;
  for (const { key, rules: r } of specs) {
    if (!r) continue;
    const raw = typeof rec[key] === "string" ? (rec[key] as string) : "";
    const val = r.trim ? raw.trim() : raw;
    const err =
      (r.required && !val && r.required) ||
      (r.email && !val.includes("@") && r.email) ||
      (r.isoDate &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(val)
          ? r.isoDate[0]
          : Number.isNaN(Date.parse(val)) && r.isoDate[1])) ||
      (r.minLen && val.length < r.minLen[0] && r.minLen[1]) ||
      r.custom?.(raw, values);
    if (err) errors[key] = err;
  }
  return errors;
}

const ScrollLockContext = createContext<((locked: boolean) => void) | null>(null);

export function FormFields<T extends object>(p: {
  specs: readonly FieldSpec<T>[];
  values: T;
  errors?: Partial<Record<string, string>>;
  onChange: (key: Extract<keyof T, string>, value: string) => void;
}) {
  const setLocked = useContext(ScrollLockContext);
  const rec = p.values as Record<string, unknown>;
  return (
    <>
      {p.specs.map((s) => {
        const value = typeof rec[s.key] === "string" ? (rec[s.key] as string) : "";
        const error = p.errors?.[s.key];
        const update = (v: string) => p.onChange(s.key, v);
        const base = { label: s.label, error, helper: s.helper };

        if (s.kind === "custom")
          return (
            <React.Fragment key={s.key}>
              {s.render?.({ value, error, onChange: update })}
            </React.Fragment>
          );
        if (s.kind === "select")
          return (
            <DropdownSelect
              key={s.key}
              {...base}
              label={s.label ?? ""}
              value={value}
              options={s.options ?? []}
              placeholder={s.placeholder}
              onSelect={(v) => {
                update(v);
                s.onSelect?.(v);
              }}
            />
          );
        if (s.kind === "segmented")
          return (
            <Field key={s.key} {...base}>
              <SegmentedControl options={s.options ?? []} value={value} onChange={update} />
            </Field>
          );
        if (s.kind === "signature")
          return (
            <SignaturePad
              key={s.key}
              {...base}
              value={value || null}
              testID={s.testID}
              onChange={(sig) => update(sig ?? "")}
              onBegin={() => setLocked?.(true)}
              onEnd={() => setLocked?.(false)}
            />
          );

        const preset =
          s.kind && s.kind in INPUT_PRESETS
            ? INPUT_PRESETS[s.kind as keyof typeof INPUT_PRESETS]
            : undefined;
        const input = (
          <Input
            key={s.key}
            {...preset}
            {...base}
            placeholder={s.placeholder}
            value={value}
            onChangeText={update}
            numberOfLines={s.numberOfLines}
            testID={s.testID}
            editable={s.editable}
          />
        );
        return s.kind === "password" && s.strength ? (
          <View key={s.key} style={S.gap2}>
            {input}
            <PasswordStrength password={value} />
          </View>
        ) : (
          input
        );
      })}
    </>
  );
}

export function WizardScreen(p: {
  topTitle: string;
  topRight?: React.ReactNode;
  step: number;
  totalSteps: number;
  title: string;
  subtitle?: string;
  onBack: () => void;
  onNext: () => void;
  onSubmit?: () => void;
  submitTitle?: string;
  submitting?: boolean;
  finalFooter?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const [lockedStep, setLockedStep] = useState<number | null>(null);
  const setLocked = useCallback((v: boolean) => setLockedStep(v ? p.step : null), [p.step]);
  const scrollRef = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [p.step]);

  const isLast = p.step >= p.totalSteps;
  const useSubmit = isLast && p.onSubmit;
  return (
    <ScrollLockContext.Provider value={setLocked}>
      <Screen
        keyboard
        scrollRef={scrollRef}
        scrollEnabled={lockedStep !== p.step}
        header={<TopBar title={p.topTitle} onBack={p.onBack} right={p.topRight} />}
        contentStyle={p.contentStyle}
        footer={
          isLast && p.finalFooter ? (
            p.finalFooter
          ) : (
            <View style={[S.row, { gap: 10 }]}>
              {p.step > 1 && (
                <Button title="Back" onPress={p.onBack} variant="secondary" style={S.flex} />
              )}
              <Button
                title={useSubmit ? (p.submitTitle ?? "Submit") : "Continue"}
                onPress={useSubmit ? p.onSubmit! : p.onNext}
                loading={useSubmit ? p.submitting : false}
                style={{ flex: 2 }}
              />
            </View>
          )
        }
      >
        <FormHeading
          title={p.title}
          subtitle={p.subtitle}
          step={{ current: p.step, total: p.totalSteps }}
        />
        {p.children}
      </Screen>
    </ScrollLockContext.Provider>
  );
}

export function FormScreen(p: {
  title?: string;
  header?: React.ReactNode;
  onBack?: () => void;
  auth?: boolean;
  lead?: React.ReactNode;
  heading?: string;
  subtitle?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  submitTitle?: string;
  onSubmit?: () => Promise<void> | void;
  submitDisabled?: boolean;
  stickySubmit?: boolean;
  afterSubmit?: React.ReactNode;
  bottomLink?: { prompt: string; action: string; onPress: () => void };
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const handleSubmit = async () => {
    if (!p.onSubmit || busy) return;
    setBusy(true);
    try {
      await p.onSubmit();
    } finally {
      setBusy(false);
    }
  };
  const submitBtn = p.submitTitle ? (
    <Button
      title={p.submitTitle}
      onPress={handleSubmit}
      loading={busy}
      disabled={p.submitDisabled}
      fullWidth
    />
  ) : null;

  return (
    <Screen
      keyboard
      header={
        p.header ?? <TopBar title={p.title ?? ""} onBack={p.onBack ?? (() => router.back())} />
      }
      footer={p.stickySubmit ? submitBtn : undefined}
      contentStyle={[p.auth && styles.authContent, p.contentStyle]}
    >
      {p.lead}
      {p.heading && (
        <View style={S.gap2}>
          <Text variant="titleXl" accessibilityRole="header">
            {p.heading}
          </Text>
          {p.subtitle != null && (
            <Text variant="bodyLg" color="muted">
              {p.subtitle}
            </Text>
          )}
        </View>
      )}
      {p.children}
      {!p.stickySubmit && submitBtn}
      {p.afterSubmit}
      {p.bottomLink && (
        <>
          <View style={S.flex} />
          <Pressable accessibilityRole="button" onPress={p.bottomLink.onPress} style={styles.link}>
            <Text variant="body" color="muted" align="center">
              {p.bottomLink.prompt}{" "}
              <Text variant="body" weight="bold" color="primaryText">
                {p.bottomLink.action}
              </Text>
            </Text>
          </Pressable>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  authContent: { paddingHorizontal: spacing[6], paddingTop: spacing[4], gap: spacing[5] },
  link: { minHeight: 44, justifyContent: "center" },
});
