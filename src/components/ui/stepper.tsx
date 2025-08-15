
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface StepperContextProps {
  activeStep: number;
  steps: { label: string }[];
}

const StepperContext = React.createContext<StepperContextProps>({
  activeStep: 0,
  steps: [],
});

const useStepperContext = () => {
    const context = React.useContext(StepperContext);
    if (!context) {
        throw new Error("useStepperContext must be used within a StepperProvider");
    }
    return context;
}

interface StepperMainProps extends React.HTMLAttributes<HTMLDivElement> {
  initialStep?: number;
  steps: { label: string }[];
  children: (props: {
      activeStep: number,
      steps: { label: string }[],
      isLastStep: boolean,
      isFirstStep: boolean,
      nextStep: () => void,
      prevStep: () => void,
      resetSteps: () => void,
      setStep: (step: number) => void
  }) => React.ReactNode;
}

const Stepper = React.forwardRef<HTMLDivElement, StepperMainProps>(({
  initialStep = 0,
  steps = [],
  children,
  ...props
}, ref) => {
  
  const [activeStep, setActiveStep] = React.useState(initialStep)

  const nextStep = React.useCallback(() => {
    setActiveStep((prev) => Math.min(prev + 1, steps.length - 1))
  }, [steps.length]);

  const prevStep = React.useCallback(() => {
    setActiveStep((prev) => Math.max(prev - 1, 0))
  }, []);

  const resetSteps = React.useCallback(() => {
    setActiveStep(initialStep)
  }, [initialStep]);

  const setStep = React.useCallback((step: number) => {
    setActiveStep(Math.max(0, Math.min(step, steps.length - 1)))
  }, [steps.length]);
  
  React.useEffect(() => {
    setActiveStep((prev) => Math.min(prev, steps.length - 1));
  }, [steps.length]);
  
  const contextValue = React.useMemo(() => ({ activeStep, steps }), [activeStep, steps]);

  return (
    <StepperContext.Provider value={contextValue}>
      <div ref={ref} {...props}>
        {children({
          activeStep,
          steps,
          isLastStep: activeStep === steps.length - 1,
          isFirstStep: activeStep === 0,
          nextStep,
          prevStep,
          resetSteps,
          setStep,
        })}
      </div>
    </StepperContext.Provider>
  );
});
Stepper.displayName = "StepperMain";


const stepperVariants = cva(
  "flex w-full items-center justify-between gap-4",
  {}
);

const StepperNavigation = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof stepperVariants>
>(({ className, ...props }, ref) => {
  const { activeStep, steps } = useStepperContext();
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
StepperNavigation.displayName = "Stepper";

interface StepProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number
  isCompleted: boolean
  isCurrent: boolean
  label: string
}

const Step = React.forwardRef<HTMLDivElement, StepProps>(
  ({ index, isCompleted, isCurrent, label, className }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center gap-2",
          className
        )}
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

const StepContent = React.forwardRef<
  HTMLDivElement,
  { index: number } & React.HTMLAttributes<HTMLDivElement>
>(({ index, children, className, ...props }, ref) => {
  const { activeStep } = useStepperContext();
  return activeStep === index ? (
    <div ref={ref} className={cn('w-full', className)} {...props}>
      {children}
    </div>
  ) : null;
});
StepContent.displayName = "StepperContent";

Stepper.Step = StepContent;
Stepper.Navigation = StepperNavigation;

export { Stepper };
