"use client";

import { useEffect, useRef, useState } from "react";
import type { StepState } from "@/components/form-fields";

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** First field in a step that fails its own constraints (required, min…) */
const firstInvalidField = (panel: HTMLElement | null | undefined) =>
  Array.from(
    panel?.querySelectorAll<FormControl>("input, select, textarea") ?? [],
  ).find((field) => field.willValidate && !field.validity.valid);

/** Turns a form of numbered FormSections into a wizard: one step on screen
    at a time, with a StepTrail above it and StepActions below.

    Every step stays mounted (the others are only hidden) so each one's
    fields keep their values and can be validated at any point. Validation
    is the fields' own HTML constraints, so the <form> needs `noValidate`:
    the browser can't point at a field inside a hidden step, the hook opens
    the step first.

    `labels` are the short names shown in the trail, one per step. */
export function useFormSteps(labels: string[]) {
  const stepCount = labels.length;
  const lastStep = stepCount - 1;

  const [currentStep, setCurrentStep] = useState(0);
  // The furthest step opened so far: the trail can reopen anything up to it
  const [furthestStep, setFurthestStep] = useState(0);
  const [stepValid, setStepValid] = useState<boolean[]>([]);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trailRef = useRef<HTMLElement>(null);
  // What to do once a newly opened step is on screen
  const afterStepChange = useRef<"focus" | "report" | null>(null);

  // Keeps the trail's ticks honest: a step only shows as complete while its
  // fields are valid, so it loses its tick if a later change adds a required
  // field to it. Runs after every render because any field or option can
  // change what a step requires.
  useEffect(() => {
    const next = Array.from(
      { length: stepCount },
      (_, step) => !firstInvalidField(stepRefs.current[step]),
    );
    setStepValid((prev) =>
      prev.length === next.length &&
      prev.every((valid, step) => valid === next[step])
        ? prev
        : next,
    );
  });

  useEffect(() => {
    const action = afterStepChange.current;
    afterStepChange.current = null;
    if (!action) return;

    const panel = stepRefs.current[currentStep];
    if (action === "report") {
      // Scrolls to the field, focuses it and shows the browser's message
      firstInvalidField(panel)?.reportValidity();
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    trailRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    panel?.querySelector("h2")?.focus({ preventScroll: true });
  }, [currentStep]);

  const openStep = (step: number, action: "focus" | "report") => {
    if (step === currentStep) {
      if (action === "report") {
        firstInvalidField(stepRefs.current[step])?.reportValidity();
      }
      return;
    }
    afterStepChange.current = action;
    setCurrentStep(step);
    setFurthestStep((prev) => Math.max(prev, step));
  };

  /** Moves to `target`. Going forward, every step on the way has to be
      valid: the first one that isn't is opened instead, on its problem
      field. */
  const goToStep = (target: number) => {
    for (let step = currentStep; step < target; step++) {
      if (firstInvalidField(stepRefs.current[step])) {
        openStep(step, "report");
        return;
      }
    }
    openStep(target, "focus");
  };

  /** Call from the form's onSubmit (Continue and Enter in a field both
      submit). Before the last step it moves on and returns false. On the
      last step it checks every step and returns true once the form is
      ready to send. */
  const advance = () => {
    if (currentStep < lastStep) {
      goToStep(currentStep + 1);
      return false;
    }
    for (let step = 0; step <= lastStep; step++) {
      if (firstInvalidField(stepRefs.current[step])) {
        openStep(step, "report");
        return false;
      }
    }
    return true;
  };

  /** Call once the form has been sent and its fields cleared: goes back to
      the first step and locks the rest of the trail again. */
  const reset = () => {
    if (currentStep !== 0) afterStepChange.current = "focus";
    setCurrentStep(0);
    setFurthestStep(0);
  };

  const trailSteps = labels.map((label, step) => {
    let state: StepState = "available";
    if (step === currentStep) state = "current";
    else if (step > furthestStep) state = "upcoming";
    else if (step < furthestStep && stepValid[step]) state = "complete";
    return { label, state };
  });

  return {
    advance,
    reset,
    /** Spread onto <StepTrail> */
    trailProps: { steps: trailSteps, onSelect: goToStep, navRef: trailRef },
    /** Spread onto the FormSection for the step at `index` (0-based) */
    stepProps: (index: number) => ({
      step: index + 1,
      totalSteps: stepCount,
      hidden: currentStep !== index,
      sectionRef: (el: HTMLDivElement | null) => {
        stepRefs.current[index] = el;
      },
    }),
    /** Spread onto <StepActions> */
    actionProps: {
      isLastStep: currentStep === lastStep,
      onBack: currentStep > 0 ? () => goToStep(currentStep - 1) : undefined,
    },
  };
}
