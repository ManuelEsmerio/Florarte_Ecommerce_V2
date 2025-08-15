"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface UseStepperProps {
  initialStep?: number
  steps: {
    label: string
  }[]
}

function useStepper({ initialStep = 0, steps = [] }: UseStepperProps) {
  const [activeStep, setActiveStep] = React.useState(initialStep)

  const nextStep = () => {
    setActiveStep((prev) => Math.min(prev + 1, steps.length - 1))
  }

  const prevStep = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0))
  }

  const resetSteps = () => {
    setActiveStep(initialStep)
  }

  const setStep = (step: number) => {
    setActiveStep(Math.max(0, Math.min(step, steps.length - 1)))
  }
  
  React.useEffect(() => {
    setActiveStep((prev) => Math.min(prev, steps.length - 1));
  }, [steps.length]);

  return {
    activeStep,
    steps,
    isLastStep: activeStep === steps.length - 1,
    isFirstStep: activeStep === 0,
    nextStep,
    prevStep,
    resetSteps,
    setStep,
  }
}

interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  activeStep: number
  steps: {
    label: string
    description?: string
    icon?: React.ReactNode
  }[]
  setStep: (step: number) => void
}

const stepperVariants = cva(
  "flex w-full items-center justify-between gap-4",
  {}
)

const Stepper = React.forwardRef<
  HTMLDivElement,
  StepperProps & VariantProps<typeof stepperVariants>
>(({ className, activeStep, setStep, steps = [], ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(stepperVariants({}), className)}
      {...props}
    >
      {steps.map((step, index) => {
        return (
          <React.Fragment key={step.label}>
            <Step
              index={index}
              isCompleted={index < activeStep}
              isCurrent={index === activeStep}
              label={step.label}
              isClickable={index < activeStep}
              setStep={setStep}
            />
            {index < steps.length - 1 && (
              <div className="h-px w-full flex-1 bg-border" />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
})
Stepper.displayName = "Stepper"

const Step = React.forwardRef<HTMLDivElement, StepProps>(
  ({ index, isCompleted, isCurrent, label, className, isClickable, setStep }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center gap-2",
          isClickable && "cursor-pointer",
          className
        )}
        onClick={isClickable ? () => setStep(index) : undefined}
      >
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors border-2",
            isCompleted
              ? "bg-primary text-primary-foreground border-primary"
              : isCurrent
              ? "border-primary text-primary"
              : "border-border text-muted-foreground"
          )}
        >
          {isCompleted ? <Check /> : index + 1}
        </div>
        <p
          className={cn(
            "text-center text-sm transition-colors",
            isCompleted || isCurrent ? "text-primary font-medium" : "text-muted-foreground"
          )}
        >
          {label}
        </p>
      </div>
    )
  }
)
Step.displayName = "Step"

const StepperContent = React.forwardRef<
  HTMLDivElement,
  { children: React.ReactNode; isCurrent: boolean } & React.HTMLAttributes<HTMLDivElement>
>(({ children, isCurrent, className, ...props }, ref) => {
  return isCurrent ? (
    <div ref={ref} className={cn('w-full', className)} {...props}>
      {children}
    </div>
  ) : null;
});
StepperContent.displayName = "StepperContent";

export {
  Stepper,
  Step,
  useStepper,
  StepperContent,
}

interface StepProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number
  isCompleted: boolean
  isCurrent: boolean
  label: string
  isClickable?: boolean
  setStep: (step: number) => void
}
