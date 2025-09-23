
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
    setStep: (step: number) => void;
  }) => React.ReactNode;
}

// --- Componente Principal Stepper ---
function Stepper({ initialStep = 0, steps, children }: StepperProps) {
  const [activeStep, setActiveStep] = React.useState(initialStep);
  
  const nextStep = () => setActiveStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
  const prevStep = () => setActiveStep(prev => (prev > 0 ? prev - 1 : prev));
  const setStep = (step: number) => {
    if (step >= 0 && step < steps.length) {
      setActiveStep(step);
    }
  };

  const isFirstStep = activeStep === 0;
  const isLastStep = activeStep === steps.length - 1;
  return (
    <StepperContext.Provider value={{ activeStep, steps }}>
      {children({ activeStep, isFirstStep, isLastStep, nextStep, prevStep, setStep })}
    </StepperContext.Provider>
  )
}

// --- Sub-componente Navigation ---
const Navigation = () => {
  const { activeStep, steps } = useStepperContext();
  return (
    <nav aria-label="Progress" className="w-full">
      <ol role="list" className="flex justify-between items-center relative">
        {/* The connecting line */}
        <div className="absolute left-5 right-5 top-5 -ml-px mt-0.5 h-0.5 bg-border z-0" aria-hidden="true" />
        <div 
          className="absolute left-5 top-5 -ml-px mt-0.5 h-0.5 bg-primary z-0 transition-all duration-300" 
          style={{ width: `calc(${activeStep * 100/(steps.length - 1)}% - 2.5rem)` }}
          aria-hidden="true" 
        />
        
        {steps.map((step, index) => (
          <li key={step.label} className="relative z-10">
            <div className="flex items-center text-sm font-medium">
              <span
                className={cn(
                  "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full transition-colors duration-300",
                  index < activeStep
                    ? "bg-primary text-primary-foreground"
                    : index === activeStep
                    ? "border-2 border-primary bg-background text-primary"
                    : "border-2 border-border bg-background text-muted-foreground"
                )}
              >
                {index < activeStep ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M20 6 9 17l-5-5"/></svg>
                ) : (
                  step.icon || <span>{index + 1}</span>
                )}
              </span>
              <span className={cn(
                "ml-4 mb-4 hidden font-medium md:inline-flex transition-colors duration-300",
                index <= activeStep ? "text-primary" : "text-muted-foreground"
              )}>
                {step.label}
              </span>
            </div>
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
