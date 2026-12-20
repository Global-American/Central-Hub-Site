"use client";

import { useEffect, useRef, useState } from "react";
import type { FormView, StepState } from "@/components/form-fields";

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** First field in a step that fails its own constraints (required, min…) */
const firstInvalidField = (panel: HTMLElement | null | undefined) =>
  Array.from(
    panel?.querySelectorAll<FormControl>("input, select, textarea") ?? [],
  ).find((field) => field.willValidate && !field.validity.valid);

/** Turns a form of numbered FormSections into a wizard: one step on screen
    at a time, with a StepTrail above it and StepActions below. The trail
    also lets the visitor switch to seeing every step on one page instead,
    and back, at any point.

    Every step stays mounted (the others are only hidden) so each one's
    fields keep their values and can be validated at any point. Validation
    is the fields' own HTML constraints, so the <form> needs `noValidate`:
    the browser can't point at a field inside a hidden step, the hook opens
    the step first.

    `labels` are the short names shown in the trail, one per step. */
export function useFormSteps(labels: string[]) {
  const stepCount = labels.length;
  const lastStep = stepCount - 1;

  const [view, setView] = useState<FormView>("steps");
  const isStepped = view === "steps";
  const [currentStep, setCurrentStep] = useState(0);
  // The furthest step opened so far: the trail can reopen anything up to it
  const [furthestStep, setFurthestStep] = useState(0);
  const [stepValid, setStepValid] = useState<boolean[]>([]);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trailRef = useRef<HTMLDivElement>(null);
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

    showFromTop(panel);
  }, [currentStep]);

  /** Scrolls back up to the top of the form and moves focus to `panel` */
  const showFromTop = (panel: HTMLElement | null | undefined) => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    trailRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    panel?.querySelector("h2")?.focus({ preventScroll: true });
  };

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

  /** Switches between one step at a time and every step on one page.
      Nothing is lost either way: the fields are mounted in both. */
  const changeView = (next: FormView) => {
    if (next === view) return;
    if (next === "steps") {
      // Steps filled in on the full page count as reached, so the trail
      // can open anything up to the first one still unfinished
      const firstUnfinished = stepRefs.current.findIndex((panel) =>
        firstInvalidField(panel),
      );
      const reached = firstUnfinished === -1 ? lastStep : firstUnfinished;
      setFurthestStep((prev) => Math.max(prev, reached));
    }
    setView(next);
  };

  /** Call from the form's onSubmit (Continue and Enter in a field both
      submit). Before the last step it moves on and returns false. On the
      last step, or with every step on one page, it checks every step and
      returns true once the form is ready to send. */
  const advance = () => {
    if (!isStepped) {
      // Every step is on screen, so the browser can point at the field
      for (let step = 0; step <= lastStep; step++) {
        const invalid = firstInvalidField(stepRefs.current[step]);
        if (invalid) {
          invalid.reportValidity();
          return false;
        }
      }
      return true;
    }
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
    // On the full page the step doesn't change, so go back up by hand
    else if (!isStepped) showFromTop(stepRefs.current[0]);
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
    trailProps: {
      steps: trailSteps,
      onSelect: goToStep,
      view,
      onViewChange: changeView,
      navRef: trailRef,
    },
    /** Spread onto the FormSection for the step at `index` (0-based) */
    stepProps: (index: number) => ({
      step: index + 1,
      totalSteps: stepCount,
      hidden: isStepped && currentStep !== index,
      sectionRef: (el: HTMLDivElement | null) => {
        stepRefs.current[index] = el;
      },
    }),
    /** Spread onto <StepActions> */
    actionProps: {
      // With every step on one page there is only the submit button
      isLastStep: !isStepped || currentStep === lastStep,
      onBack:
        isStepped && currentStep > 0
          ? () => goToStep(currentStep - 1)
          : undefined,
    },
  };
}
