import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  StyleSheet,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { sharedStyles as S } from "@/constants/theme";
import { Button, SegmentedControl } from "./controls";
import { DropdownSelect, Field, Input, PasswordStrength, SignaturePad } from "./forms";
import { FormHeading, Screen, TopBar } from "./layout";

export type FieldOption = { value: string; label: string };

export type FieldRule<T> = {
  required?: string;
  minLen?: [number, string];
  email?: string;
  isoDate?: [string, string];
  trim?: boolean;
  custom?: (value: string, values: T) => string | undefined;
};

type InputKind =
  | "text"
  | "email"
  | "password"
  | "phone"
  | "numeric"
  | "words"
  | "sentences"
  | "chars"
  | "date"
  | "multiline";

export type FieldSpec<T extends object> = {
  key: Extract<keyof T, string>;
  kind?: InputKind | "select" | "segmented" | "signature" | "custom";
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

const INPUT_PRESETS: Partial<Record<InputKind, Partial<TextInputProps>>> = {
  email: { keyboardType: "email-address", textContentType: "username", autoComplete: "email" },
  password: { textContentType: "newPassword", autoComplete: "new-password" },
  phone: { keyboardType: "phone-pad", textContentType: "telephoneNumber", autoComplete: "tel" },
  numeric: { keyboardType: "numeric" },
  words: { autoCapitalize: "words" },
  sentences: { autoCapitalize: "sentences" },
  chars: { autoCapitalize: "characters" },
  date: { keyboardType: "numbers-and-punctuation" },
  multiline: { multiline: true, autoCapitalize: "sentences" },
};

export function validateFields<T extends object>(
  specs: readonly FieldSpec<T>[],
  values: T,
): Partial<Record<Extract<keyof T, string>, string>> {
  const errors: Partial<Record<Extract<keyof T, string>, string>> = {};
  const record = values as Record<string, unknown>;
  for (const spec of specs) {
    const r = spec.rules;
    if (!r) continue;
    const raw = typeof record[spec.key] === "string" ? (record[spec.key] as string) : "";
    const val = r.trim ? raw.trim() : raw;
    let err: string | undefined;
    if (r.required && !val) err = r.required;
    else if (r.email && !val.includes("@")) err = r.email;
    else if (r.isoDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) err = r.isoDate[0];
      else if (Number.isNaN(Date.parse(val))) err = r.isoDate[1];
    } else if (r.minLen && val.length < r.minLen[0]) err = r.minLen[1];
    if (!err && r.custom) err = r.custom(raw, values);
    if (err) errors[spec.key] = err;
  }
  return errors;
}

type WizardScroll = { onBeginSigning: () => void; onEndSigning: () => void };
const WizardScrollContext = createContext<WizardScroll | null>(null);
export const useWizardScroll = () => useContext(WizardScrollContext);

export function FormFields<T extends object>({
  specs,
  values,
  errors,
  onChange,
  onBeginSigning,
  onEndSigning,
}: {
  specs: readonly FieldSpec<T>[];
  values: T;
  errors?: Partial<Record<string, string>>;
  onChange: (key: Extract<keyof T, string>, value: string) => void;
  onBeginSigning?: () => void;
  onEndSigning?: () => void;
}) {
  const scroll = useWizardScroll();
  const record = values as Record<string, unknown>;
  const begin = onBeginSigning ?? scroll?.onBeginSigning;
  const end = onEndSigning ?? scroll?.onEndSigning;

  return (
    <>
      {specs.map((s) => {
        const value = typeof record[s.key] === "string" ? (record[s.key] as string) : "";
        const error = errors?.[s.key];
        const update = (v: string) => onChange(s.key, v);

        if (s.kind === "custom") {
          return (
            <React.Fragment key={s.key}>
              {s.render?.({ value, error, onChange: update })}
            </React.Fragment>
          );
        }
        if (s.kind === "select") {
          return (
            <DropdownSelect
              key={s.key}
              label={s.label ?? ""}
              value={value}
              options={s.options ?? []}
              placeholder={s.placeholder}
              error={error}
              helper={s.helper}
              onSelect={(v) => {
                update(v);
                s.onSelect?.(v);
              }}
            />
          );
        }
        if (s.kind === "segmented") {
          return (
            <Field key={s.key} label={s.label} error={error} helper={s.helper}>
              <SegmentedControl options={s.options ?? []} value={value} onChange={update} />
            </Field>
          );
        }
        if (s.kind === "signature") {
          return (
            <SignaturePad
              key={s.key}
              label={s.label}
              value={value || null}
              testID={s.testID}
              helper={s.helper}
              error={error}
              onChange={(sig) => update(sig ?? "")}
              onBegin={begin}
              onEnd={end}
            />
          );
        }
        const input = (
          <Input
            key={s.key}
            {...INPUT_PRESETS[(s.kind ?? "text") as InputKind]}
            label={s.label}
            placeholder={s.placeholder}
            value={value}
            onChangeText={update}
            secureTextEntry={s.kind === "password"}
            numberOfLines={s.numberOfLines}
            testID={s.testID}
            editable={s.editable}
            helper={s.helper}
            error={error}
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

export function WizardScreen({
  topTitle,
  topRight,
  step,
  totalSteps,
  title,
  subtitle,
  onBack,
  onNext,
  onSubmit,
  submitTitle = "Submit",
  submitting = false,
  finalFooter,
  contentStyle,
  children,
}: {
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
  const [signingStep, setSigningStep] = useState<number | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const onBeginSigning = useCallback(() => setSigningStep(step), [step]);
  const onEndSigning = useCallback(() => setSigningStep(null), []);
  const scrollCtx = useMemo(
    () => ({ onBeginSigning, onEndSigning }),
    [onBeginSigning, onEndSigning],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const isLast = step >= totalSteps;
  const footer =
    isLast && finalFooter ? (
      finalFooter
    ) : (
      <View style={styles.footer}>
        {step > 1 && (
          <Button title="Back" onPress={onBack} variant="secondary" style={styles.back} />
        )}
        {isLast && onSubmit ? (
          <Button title={submitTitle} onPress={onSubmit} loading={submitting} style={styles.next} />
        ) : (
          <Button title="Continue" onPress={onNext} style={styles.next} />
        )}
      </View>
    );

  return (
    <WizardScrollContext.Provider value={scrollCtx}>
      <Screen
        keyboard
        scrollRef={scrollRef}
        scrollEnabled={signingStep !== step}
        header={<TopBar title={topTitle} onBack={onBack} right={topRight} />}
        contentStyle={contentStyle}
        footer={footer}
      >
        <FormHeading
          title={title}
          subtitle={subtitle}
          step={{ current: step, total: totalSteps }}
        />
        {children}
      </Screen>
    </WizardScrollContext.Provider>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: "row", gap: 10 },
  back: { flex: 1 },
  next: { flex: 2 },
});
