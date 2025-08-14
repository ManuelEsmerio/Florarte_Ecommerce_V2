
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "./button"

interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  initialStep?: number
  steps: {
    label: string
    description?: string
    icon?: React.ReactNode
  }[]
}

type StepperContextValue = {
  activeStep: number
  isLastStep: boolean
  isFirstStep: boolean
  nextStep: () => void
  prevStep: () => void
  resetSteps: () => void
  setStep: (step: number) => void
}

const StepperContext = React.createContext<StepperContextValue>(
  {} as StepperContextValue
)

function useStepper() {
  const context = React.useContext(StepperContext)
  if (!context) {
    throw new Error("useStepper must be used within a StepperProvider")
  }
  return context
}

const stepperVariants = cva(
  "flex w-full items-center justify-between gap-4",
  {}
)

const Stepper = React.forwardRef<
  HTMLDivElement,
  StepperProps & VariantProps<typeof stepperVariants>
>(
  (
    {
      className,
      children,
      initialStep = 0,
      steps = [],
      ...props
    },
    ref
  ) => {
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

    return (
      <StepperContext.Provider
        value={{
          activeStep,
          isLastStep: activeStep === steps.length - 1,
          isFirstStep: activeStep === 0,
          nextStep,
          prevStep,
          resetSteps,
          setStep,
        }}
      >
        <div
          ref={ref}
          className={cn("flex w-full flex-col gap-8", className)}
          {...props}
        >
          <div className={cn(stepperVariants({}))}>
            {steps.map((step, index) => {
              return (
                <React.Fragment key={step.label}>
                  <Step
                    index={index}
                    isCompleted={index < activeStep}
                    isCurrent={index === activeStep}
                    label={step.label}
                  />
                  {index < steps.length - 1 && <div className="h-px w-full flex-1 bg-border" />}
                </React.Fragment>
              )
            })}
          </div>
            {React.Children.map(children, (child, index) => {
                if (!React.isValidElement(child)) return null;
                const isCurrentStep = index === activeStep
                return isCurrentStep ? child : null
            })}
        </div>
      </StepperContext.Provider>
    )
  }
)

Stepper.displayName = "Stepper"

const StepperFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isLastStep, prevStep, nextStep } = useStepper()
  return (
    <div ref={ref} className={cn("flex justify-end gap-2", className)} {...props}>
      <Button variant="ghost" onClick={prevStep}>
        Atrás
      </Button>
      {!isLastStep && <Button onClick={nextStep}>Siguiente</Button>}
    </div>
  )
})

StepperFooter.displayName = "StepperFooter"

interface StepProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number
  isCompleted: boolean
  isCurrent: boolean
  label: string
}
const Step = React.forwardRef<HTMLDivElement, StepProps>(
  ({ index, isCompleted, isCurrent, label, className, ...props }, ref) => {
    const { activeStep, setStep } = useStepper()
    return (
      <div
        ref={ref}
        className={cn("flex flex-col items-center justify-center gap-2", className)}
        {...props}
      >
        <Button
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors",
            isCompleted
              ? "border-2 border-primary bg-primary text-primary-foreground"
              : isCurrent
              ? "border-2 border-primary bg-transparent text-primary"
              : "border-2 bg-transparent"
          )}
          variant="ghost"
          size="icon"
          onClick={() => setStep(index)}
          disabled={index > activeStep}
        >
          {isCompleted ? <Check /> : index + 1}
        </Button>
        <p
          className={cn(
            "text-center text-sm transition-colors",
            isCompleted || isCurrent ? "text-primary" : ""
          )}
        >
          {label}
        </p>
      </div>
    )
  }
)

Step.displayName = "Step"

export { Stepper, Step, StepperFooter, useStepper }
