"use client"
      
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

// --- Contexto y Hooks (sin cambios) ---
interface StepperContextProps { activeStep: number; steps: { label: string }[]; }
const StepperContext = React.createContext<StepperContextProps>({ activeStep: 0, steps: [] });
const useStepperContext = () => { /* ...sin cambios... */ };

// --- Props (sin cambios) ---
interface StepperProps {
  initialStep?: number;
  steps: { label: string }[];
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
    <nav className="flex items-center justify-center space-x-4">
      {steps.map((step, index) => (
        <div key={index} className="flex items-center space-x-2">
          <div className={cn("flex items-center justify-center w-8 h-8 rounded-full font-bold",
            index === activeStep ? "bg-primary text-primary-foreground" : index < activeStep ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
          )}>
            {index < activeStep ? <Check /> : index + 1}
          </div>
          <p className={cn("font-medium", index === activeStep ? "text-primary" : "text-muted-foreground")}>
            {step.label}
          </p>
        </div>
      ))}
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

// --- CORRECCIÓN CLAVE: Adjuntamos los sub-componentes al componente principal ---
Stepper.Navigation = Navigation;
Stepper.Step = Step;

export { Stepper }; // Exportamos el componente compuesto
