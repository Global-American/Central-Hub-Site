import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Loader2,
  X,
  type LucideIcon,
} from "lucide-react";

// Shared building blocks for the long forms (quote, account setup). Styling
// matches the contact form: white fields with navy borders that turn orange
// on focus, sitting straight on the page background with no panel behind.

export const fieldClass =
  "h-12 w-full rounded-md border-2 border-[#1F447B] bg-white px-4 text-base text-[#324A6D] placeholder:text-[#324A6D]/40 transition-colors focus:border-[#EB993C] focus:outline-none";
export const labelClass = "mb-1 block text-sm font-semibold text-[#1F447B]";
export const questionClass = "mb-3 text-base font-semibold text-[#1F447B]";
export const hintClass = "mt-2 text-xs leading-snug text-[#324A6D]/70";
export const selectedTileClass = "border-[#EB993C] bg-[#FDF5EC]";
export const idleTileClass = "border-[#1F447B] bg-white hover:border-[#EB993C]/60";
// Repeated items (packages, containers, contacts) are grouped by a faint outline, not a fill
export const unitCardClass = "rounded-xl border-2 border-[#1F447B]/15 p-4 sm:p-5";
export const removeButtonClass =
  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-[#324A6D]/70 transition-colors hover:bg-[#EB993C]/10 hover:text-[#EB993C]";
export const addButtonClass =
  "flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#1F447B]/30 px-4 py-3 text-sm font-semibold text-[#1F447B] transition-colors hover:border-[#EB993C] hover:text-[#EB993C]";
export const submitButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-md border-2 border-[#1F447B] bg-[#EB993C] px-10 py-3 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:bg-[#d4822a] hover:shadow-xl sm:w-auto";
const backButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-md border-2 border-[#1F447B] bg-white px-8 py-3 text-lg font-semibold text-[#1F447B] transition-colors hover:border-[#EB993C] hover:text-[#EB993C] sm:w-auto";
export const checkboxClass = "h-5 w-5 shrink-0 accent-[#EB993C]";

// A select and an input sharing one bordered box (phone prefix + number, etc.)
export const joinedFieldClass =
  "flex h-12 overflow-hidden rounded-md border-2 border-[#1F447B] bg-white transition-colors focus-within:border-[#EB993C]";
export const joinedInputClass =
  "min-w-0 flex-1 bg-white px-4 text-base text-[#324A6D] placeholder:text-[#324A6D]/40 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f3f4f6] disabled:text-[#9aa5b1]";

// Track and knob of an on/off switch; follows a `peer sr-only` checkbox
export const switchTrackClass =
  "relative h-6 w-11 shrink-0 rounded-full bg-[#1F447B]/25 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:bg-[#EB993C] peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-[#EB993C] peer-focus-visible:ring-offset-2";

/** Red asterisk for required fields, as on the contact form */
export function Required() {
  return <span className="text-[#E53935]">*</span>;
}

/** One numbered step of a form. From lg up its title sits in a sticky
    column on the left so it stays in view through the longer steps.
    In a stepped form (see useFormSteps) pass `totalSteps`, `hidden` for
    the steps not on screen, and `sectionRef` to reach the step's fields;
    hidden steps stay mounted so their fields keep their values and can
    still be validated. */
export function FormSection({
  step,
  totalSteps,
  title,
  description,
  hidden,
  sectionRef,
  children,
}: {
  step: number;
  totalSteps?: number;
  title: string;
  description: string;
  hidden?: boolean;
  sectionRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
}) {
  return (
    <div
      ref={sectionRef}
      hidden={hidden}
      className="grid gap-6 border-t border-[#1F447B] pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-12"
    >
      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EB993C]">
          Step {step}
          {totalSteps ? ` of ${totalSteps}` : ""}
        </p>
        {/* Focusable so a stepped form can move focus here on a step change */}
        <h2
          tabIndex={-1}
          className="mt-2 text-xl font-semibold text-[#1F447B] focus:outline-none"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#324A6D]/70">
          {description}
        </p>
      </div>
      <div className="min-w-0 space-y-8">{children}</div>
    </div>
  );
}

/** Where a step stands in a stepped form:
    `complete`  passed and still valid, can be reopened
    `current`   the step on screen
    `available` reached before but not (or no longer) complete, can be reopened
    `upcoming`  not reached yet, locked */
export type StepState = "complete" | "current" | "available" | "upcoming";

const STEP_STATE_LABEL: Record<StepState, string> = {
  complete: "completed",
  current: "current step",
  available: "not finished",
  upcoming: "not started",
};

const stepMarkerClass: Record<StepState, string> = {
  complete: "border-[#1F447B] bg-[#1F447B] text-white",
  current: "border-[#EB993C] bg-[#EB993C] text-white",
  available: "border-[#1F447B] bg-white text-[#1F447B]",
  upcoming: "border-[#1F447B]/25 bg-white text-[#324A6D]/50",
};

const stepLabelClass: Record<StepState, string> = {
  complete: "text-[#1F447B]",
  current: "text-[#1F447B]",
  available: "text-[#1F447B]",
  upcoming: "text-[#324A6D]/50",
};

/** How a stepped form is laid out:
    `steps` one step on screen at a time, with the breadcrumb trail
    `all`   every step on one page, no trail */
export type FormView = "steps" | "all";

const FORM_VIEW_OPTIONS: { value: FormView; label: string }[] = [
  { value: "steps", label: "Step by step" },
  { value: "all", label: "All on one page" },
];

/** Top of a stepped form (see useFormSteps): the choice between filling it
    in step by step or all on one page, then the breadcrumb trail when it is
    step by step. In the trail, steps already reached are buttons that
    reopen them; steps still ahead are locked. On narrow screens only the
    current step shows its label so all the markers fit on one line; a trail
    of more than 5 steps also drops its chevrons on phones and waits until
    lg to show every label. */
export function StepTrail({
  label,
  steps,
  onSelect,
  view,
  onViewChange,
  navRef,
}: {
  label: string;
  steps: { label: string; state: StepState }[];
  onSelect: (index: number) => void;
  view: FormView;
  onViewChange: (view: FormView) => void;
  navRef?: React.Ref<HTMLDivElement>;
}) {
  const isLong = steps.length > 5;

  return (
    // A step change scrolls back up to here; the site's scroll-padding
    // already clears the fixed header, scroll-mt adds a little air below it
    <div ref={navRef} className="scroll-mt-4 space-y-6">
      <SegmentedControl
        label="How would you like to fill in this form?"
        name="formView"
        value={view}
        options={FORM_VIEW_OPTIONS}
        onChange={(next) => onViewChange(next as FormView)}
      />
      {view === "steps" && (
        <nav aria-label={label}>
          <ol
            className={`flex items-center sm:gap-2 ${isLong ? "gap-1.5" : "gap-1"}`}
          >
            {steps.map((step, index) => {
              const isCurrent = step.state === "current";
              return (
                <li key={index} className="flex min-w-0 items-center gap-1 sm:gap-2">
                  {index > 0 && (
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 text-[#1F447B]/40 ${
                        isLong ? "hidden sm:block" : ""
                      }`}
                      aria-hidden
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onSelect(index)}
                    disabled={step.state === "upcoming"}
                    aria-current={isCurrent ? "step" : undefined}
                    aria-label={`Step ${index + 1}: ${step.label}, ${STEP_STATE_LABEL[step.state]}`}
                    className={`group flex min-w-0 items-center gap-2 rounded-full py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EB993C] focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
                      isLong ? "lg:pr-2" : "md:pr-2"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm transition-colors sm:h-8 sm:w-8 ${stepMarkerClass[step.state]} ${
                        step.state === "complete" || step.state === "available"
                          ? "group-hover:border-[#EB993C]"
                          : ""
                      }`}
                    >
                      {step.state === "complete" ? (
                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                      ) : (
                        <span aria-hidden>{index + 1}</span>
                      )}
                    </span>
                    <span
                      className={`truncate ${
                        isCurrent ? "" : isLong ? "hidden lg:inline" : "hidden md:inline"
                      } ${stepLabelClass[step.state]} ${
                        step.state === "complete" || step.state === "available"
                          ? "group-hover:text-[#EB993C]"
                          : ""
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </div>
  );
}

/** Back / Continue under a stepped form. Continue is a submit button, so
    the form's onSubmit decides whether to move on or send; on the last step
    it carries `submitLabel` instead. Pass `busyLabel` while the form is
    being sent: both buttons lock and the submit button shows it with a
    spinner. */
export function StepActions({
  onBack,
  isLastStep,
  submitLabel,
  busyLabel,
}: {
  /** Omit on the first step */
  onBack?: () => void;
  isLastStep: boolean;
  submitLabel: string;
  busyLabel?: string;
}) {
  const isBusy = Boolean(busyLabel);

  return (
    <div className="flex flex-col-reverse gap-3 border-t border-[#1F447B] pt-8 sm:flex-row sm:items-center sm:justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          disabled={isBusy}
          className={`${backButtonClass} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
          Back
        </button>
      ) : (
        <span aria-hidden className="hidden sm:block" />
      )}
      <button
        type="submit"
        disabled={isBusy}
        className={`${submitButtonClass} disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#EB993C]`}
      >
        {isBusy ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            {busyLabel}
          </>
        ) : (
          <>
            {isLastStep ? submitLabel : "Continue"}
            <ArrowRight className="h-5 w-5" aria-hidden />
          </>
        )}
      </button>
    </div>
  );
}

/** What a form reports back after it is sent (or fails to send) */
export type FormNoticeContent = {
  tone: "success" | "error";
  title: string;
  message?: React.ReactNode;
};

const noticeToneClass: Record<FormNoticeContent["tone"], string> = {
  success: "border-[#1F447B]",
  error: "border-[#E53935]",
};

const noticeIconClass: Record<FormNoticeContent["tone"], string> = {
  success: "bg-[#1F447B]",
  error: "bg-[#E53935]",
};

/** In-page confirmation or error for a form, in place of a browser alert.
    Stays on screen until dismissed. Errors are announced straight away
    (role="alert"); confirmations wait their turn (role="status"). */
export function FormNotice({
  notice,
  onDismiss,
  className = "",
}: {
  notice: FormNoticeContent;
  onDismiss: () => void;
  className?: string;
}) {
  const isError = notice.tone === "error";
  const Icon = isError ? CircleAlert : Check;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-4 rounded-xl border-2 bg-white p-4 shadow-lg duration-300 animate-in fade-in slide-in-from-top-2 motion-reduce:animate-none sm:p-5 ${noticeToneClass[notice.tone]} ${className}`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${noticeIconClass[notice.tone]}`}
      >
        <Icon className="h-5 w-5" strokeWidth={isError ? 2 : 3} aria-hidden />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <p className="text-base font-semibold leading-snug text-[#1F447B]">
          {notice.title}
        </p>
        {notice.message && (
          <div className="mt-1 space-y-2 text-sm leading-relaxed text-[#324A6D]">
            {notice.message}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="-mr-1 -mt-1 shrink-0 rounded-md p-1.5 text-[#324A6D]/70 transition-colors hover:bg-[#EB993C]/10 hover:text-[#EB993C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EB993C]"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}

export function SelectField({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${fieldClass} appearance-none pr-10 ${className ?? ""}`}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F447B]"
        aria-hidden
      />
    </div>
  );
}

/** The select half of a joined field; goes inside a `joinedFieldClass` box */
export function JoinedSelect({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative shrink-0 border-r-2 border-[#1F447B]">
      <select
        {...props}
        className={`h-full appearance-none bg-transparent pl-4 pr-9 text-base text-[#324A6D] focus:outline-none ${className ?? ""}`}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F447B]"
        aria-hidden
      />
    </div>
  );
}

export function ChoiceCard({
  icon: Icon,
  title,
  description,
  selected,
  onSelect,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-full w-full items-start gap-4 rounded-xl border-2 p-5 text-left transition-colors ${
        selected ? selectedTileClass : idleTileClass
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
          selected ? "bg-[#EB993C] text-white" : "bg-[#1F447B]/5 text-[#1F447B]"
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span>
        <span className="block text-base font-semibold text-[#1F447B]">
          {title}
        </span>
        <span className="mt-1 block text-sm leading-snug text-[#324A6D]/80">
          {description}
        </span>
      </span>
    </button>
  );
}

/** A whole-tile switch: clicking anywhere on the tile toggles it. */
export function OptionToggle({
  name,
  checked,
  onChange,
  title,
  description,
  note,
}: {
  name: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  title: string;
  description: string;
  note?: string;
}) {
  return (
    <label
      className={`relative flex cursor-pointer items-start justify-between gap-4 rounded-xl border-2 p-4 transition-colors ${
        checked ? selectedTileClass : idleTileClass
      }`}
    >
      <span>
        <span className="block text-sm font-semibold text-[#1F447B]">
          {title}
        </span>
        <span className="mt-1 block text-xs leading-snug text-[#324A6D]/70">
          {description}
        </span>
        {note && (
          <span className="mt-2 block text-xs leading-snug text-[#324A6D]/70">
            {note}
          </span>
        )}
      </span>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span aria-hidden className={`mt-0.5 ${switchTrackClass}`} />
    </label>
  );
}

const tileColumnsClass = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
};

/** A question answered by ticking tiles. With `type="checkbox"` any number
    can be ticked; with `type="radio"` only one. `selected` holds the ticked
    options either way. Anything passed as children (a "please specify"
    field for an Other option, say) sits under the tiles. */
export function ChoiceTiles({
  label,
  name,
  type = "checkbox",
  options,
  selected,
  onToggle,
  columns = 2,
  children,
}: {
  label: string;
  name: string;
  type?: "checkbox" | "radio";
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
  columns?: 2 | 3;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p
        id={`${name}-label`}
        className="mb-2 text-sm font-semibold text-[#1F447B]"
      >
        {label}
        {type === "checkbox" && (
          <span className="font-normal text-[#324A6D]/70">
            {" "}
            (select all that apply)
          </span>
        )}
      </p>
      <div
        role={type === "radio" ? "radiogroup" : "group"}
        aria-labelledby={`${name}-label`}
        className={`grid gap-3 ${tileColumnsClass[columns]}`}
      >
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <label
              key={option}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#EB993C] has-[:focus-visible]:ring-offset-2 ${
                checked ? selectedTileClass : idleTileClass
              }`}
            >
              <input
                type={type}
                name={name}
                value={option}
                checked={checked}
                onChange={() => onToggle(option)}
                className={checkboxClass}
              />
              <span className="min-w-0 text-sm font-medium text-[#324A6D]">
                {option}
              </span>
            </label>
          );
        })}
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function SegmentedControl({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <p id={`${name}-label`} className={labelClass}>
        {label}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`${name}-label`}
        className="inline-flex rounded-lg border-2 border-[#1F447B] bg-white p-1"
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#EB993C] ${
              value === option.value
                ? "bg-[#1F447B] text-white"
                : "text-[#324A6D] hover:text-[#1F447B]"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}
