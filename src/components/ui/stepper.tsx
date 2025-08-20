"use client"
      
import * as React from "react"
import { type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./button"

// --- Contexto y Hooks ---
interface StepperContextProps { activeStep: number; steps: { label: string, icon?: React.ReactNode }[]; }
const StepperContext = React.createContext<StepperContextProps>({ activeStep: 0, steps: [] });
const useStepperContext = () => React.useContext(StepperContext);

// --- Props ---
interface StepperProps {
  initialStep?: number;
  steps: { label: string, icon?: React.ReactNode }[];
  children: (props: {
    activeStep: number;
    isFirstStep: boolean;
    isLastStep: boolean;
    nextStep: () => void;
    prevStep: () => void;
  }) => React.ReactNode;
}

// --- Componente Principal Stepper ---
function Stepper({ initialStep = 0, steps, children }: StepperProps) {
  const [activeStep, setActiveStep] = React.useState(initialStep);
  const nextStep = () => setActiveStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
  const prevStep = () => setActiveStep(prev => (prev > 0 ? prev - 1 : prev));
  const isFirstStep = activeStep === 0;
  const isLastStep = activeStep === steps.length - 1;
  return (
    <StepperContext.Provider value={{ activeStep, steps }}>
      {children({ activeStep, isFirstStep, isLastStep, nextStep, prevStep })}
    </StepperContext.Provider>
  )
}

// --- Sub-componente Navigation ---
const Navigation = () => {
  const { activeStep, steps } = useStepperContext();
  return (
    <nav aria-label="Progress" className="w-full">
      <ol role="list" className="flex items-center">
        {steps.map((step, index) => (
          <li key={step.label} className={cn("relative flex-1", {'pr-8 sm:pr-20': index < steps.length - 1 })}>
            <div className="flex items-center text-sm font-medium">
              <span
                className={cn(
                  "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full",
                  index < activeStep
                    ? "bg-primary text-primary-foreground"
                    : index === activeStep
                    ? "border-2 border-primary bg-background text-primary"
                    : "border-2 border-border bg-background text-muted-foreground"
                )}
              >
                {index < activeStep ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M20 6 9 17l-5-5"/></svg>
                ) : (
                  step.icon || <span>{index + 1}</span>
                )}
              </span>
              <span className={cn(
                "ml-4 hidden font-medium md:inline-flex",
                index <= activeStep ? "text-primary" : "text-muted-foreground"
              )}>
                {step.label}
              </span>
            </div>
            {index !== steps.length - 1 ? (
              <div
                className={cn(
                  "absolute left-4 top-4 -ml-px mt-0.5 h-0.5 w-full",
                  index < activeStep ? "bg-primary" : "bg-border"
                )}
                aria-hidden="true"
              />
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  )
}
Navigation.displayName = "StepperNavigation"


// --- Sub-componente Step ---
interface StepProps {
  index: number;
  children: React.ReactNode;
}
const Step = ({ index, children }: StepProps) => {
  const { activeStep } = useStepperContext();
  return activeStep === index ? <>{children}</> : null;
}
Step.displayName = "StepperStep"

// --- Adjuntamos los sub-componentes al componente principal ---
Stepper.Navigation = Navigation;
Stepper.Step = Step;

export { Stepper }; // Exportamos el componente compuesto
