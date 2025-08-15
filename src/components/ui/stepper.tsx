"use client"
      
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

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
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center">
        {steps.map((step, index) => (
          <li key={step.label} className={cn("relative", index !== steps.length - 1 ? "flex-1" : "")}>
            {index < activeStep ? (
              // Completed Step
              <div className="group flex w-full items-center">
                <span className="flex items-center px-6 py-2 text-sm font-medium">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary group-hover:bg-primary/80">
                    <Check className="h-6 w-6 text-white" aria-hidden="true" />
                  </span>
                  <span className="ml-4 hidden text-sm font-medium text-foreground md:inline-flex">{step.label}</span>
                </span>
              </div>
            ) : index === activeStep ? (
              // Current Step
              <div className="group flex w-full items-center" aria-current="step">
                <span className="flex items-center px-6 py-2 text-sm font-medium">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary">
                    <span className="text-primary">{step.icon || index + 1}</span>
                  </span>
                  <span className="ml-4 hidden text-sm font-medium text-primary md:inline-flex">{step.label}</span>
                </span>
              </div>
            ) : (
              // Upcoming Step
              <div className="group flex w-full items-center">
                <span className="flex items-center px-6 py-2 text-sm font-medium">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/30 group-hover:border-muted-foreground/80">
                    <span className="text-muted-foreground/80 group-hover:text-muted-foreground">{step.icon || index + 1}</span>
                  </span>
                  <span className="ml-4 hidden text-sm font-medium text-muted-foreground/80 group-hover:text-muted-foreground md:inline-flex">{step.label}</span>
                </span>
              </div>
            )}
             {/* Separator */}
            {index !== steps.length - 1 ? (
              <div
                className={cn("absolute right-0 top-0 hidden h-full w-5 md:block")}
                aria-hidden="true"
              >
                <svg
                  className={cn(
                    "h-full w-full",
                    index < activeStep ? "text-primary" : "text-muted-foreground/30"
                  )}
                  viewBox="0 0 22 80"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0.5 0V30L10.5 40L0.5 50V80"
                    stroke="currentcolor"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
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

// --- CORRECCIÓN CLAVE: Adjuntamos los sub-componentes al componente principal ---
Stepper.Navigation = Navigation;
Stepper.Step = Step;

export { Stepper }; // Exportamos el componente compuesto
