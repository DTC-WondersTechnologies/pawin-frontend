"use client";

import * as React from "react";
import { useState, useId, useEffect } from "react";
import { Slot } from "@radix-ui/react-slot";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import { Eye, EyeOff } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface TypewriterProps {
  text: string | string[];
  speed?: number;
  cursor?: string;
  loop?: boolean;
  deleteSpeed?: number;
  delay?: number;
  className?: string;
}

export function Typewriter({
  text,
  speed = 100,
  cursor = "|",
  loop = false,
  deleteSpeed = 50,
  delay = 1500,
  className,
}: TypewriterProps) {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [textArrayIndex, setTextArrayIndex] = useState(0);

  const textArray = Array.isArray(text) ? text : [text];
  const currentText = textArray[textArrayIndex] || "";

  useEffect(() => {
    if (!currentText) return;

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (currentIndex < currentText.length) {
            setDisplayText((prev) => prev + currentText[currentIndex]);
            setCurrentIndex((prev) => prev + 1);
          } else if (loop) {
            setTimeout(() => setIsDeleting(true), delay);
          }
        } else {
          if (displayText.length > 0) {
            setDisplayText((prev) => prev.slice(0, -1));
          } else {
            setIsDeleting(false);
            setCurrentIndex(0);
            setTextArrayIndex((prev) => (prev + 1) % textArray.length);
          }
        }
      },
      isDeleting ? deleteSpeed : speed,
    );

    return () => clearTimeout(timeout);
  }, [
    currentIndex,
    isDeleting,
    currentText,
    loop,
    speed,
    deleteSpeed,
    delay,
    displayText,
    text,
  ]);

  return (
    <span className={className}>
      {displayText}
      <span className="animate-pulse">{cursor}</span>
    </span>
  );
}

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[#ffae1f] text-white hover:opacity-90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-slate-700 bg-slate-900/50 hover:bg-slate-800 text-white",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-slate-800 hover:text-white",
        link: "text-[#ffae1f] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-md px-6",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-lg border border-slate-700 bg-slate-900/50 px-3 py-3 text-sm text-white shadow-sm transition-shadow placeholder:text-slate-500 focus-visible:border-[#ffae1f]/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}
const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, ...props }, ref) => {
    const id = useId();
    const [showPassword, setShowPassword] = useState(false);
    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);
    return (
      <div className="grid w-full items-center gap-2 text-slate-300">
        {label && <Label htmlFor={id}>{label}</Label>}
        <div className="relative">
          <Input id={id} type={showPassword ? "text" : "password"} className={cn("pe-10", className)} ref={ref} {...props} />
          <button type="button" onClick={togglePasswordVisibility} className="absolute inset-y-0 end-0 flex h-full w-10 items-center justify-center text-slate-500 transition-colors hover:text-[#ffae1f] focus-visible:text-[#ffae1f] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? (<EyeOff className="size-4" aria-hidden="true" />) : (<Eye className="size-4" aria-hidden="true" />)}
          </button>
        </div>
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";

function SignInForm({ onSubmit }: { onSubmit: (e: React.FormEvent) => void }) {
  return (
    <form onSubmit={onSubmit} autoComplete="on" className="flex flex-col gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight italic text-white underline decoration-[#ffae1f] underline-offset-8">Access Terminal</h1>
        <p className="text-balance text-sm text-slate-400 font-medium">Please verify your operative credentials</p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-2">
            <Label htmlFor="email" className="text-slate-400 uppercase text-[10px] font-black tracking-widest pl-1">Communication Channel</Label>
            <Input id="email" name="email" type="email" placeholder="id@network.net" required autoComplete="email" />
        </div>
        <PasswordInput name="password" label="Security Key" required autoComplete="current-password" placeholder="••••••••" />
        <Button type="submit" className="mt-2 bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] hover:scale-[1.02] active:scale-95 transition-all text-white font-black uppercase tracking-widest h-12">
            Initiate Access
        </Button>
      </div>
    </form>
  );
}

function SignUpForm({ onSubmit }: { onSubmit: (e: React.FormEvent) => void }) {
  return (
    <form onSubmit={onSubmit} autoComplete="on" className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight italic text-white underline decoration-[#fe4f51] underline-offset-8">Recruitment Center</h1>
        <p className="text-balance text-sm text-slate-400 font-medium tracking-wide">Initialize your profile in the PAWIN universe</p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-1">
            <Label htmlFor="name" className="text-slate-400 uppercase text-[10px] font-black tracking-widest pl-1">Alias/Full Name</Label>
            <Input id="name" name="name" type="text" placeholder="Operative Name" required autoComplete="name" />
        </div>
        <div className="grid gap-2">
            <Label htmlFor="email" className="text-slate-400 uppercase text-[10px] font-black tracking-widest pl-1">Communication Channel</Label>
            <Input id="email" name="email" type="email" placeholder="id@network.net" required autoComplete="email" />
        </div>
        <PasswordInput name="password" label="Secure Access Key" required autoComplete="new-password" placeholder="••••••••"/>
        <Button type="submit" className="mt-2 bg-gradient-to-r from-[#fe4f51] to-[#ffae1f] hover:scale-[1.02] active:scale-95 transition-all text-white font-black uppercase tracking-widest h-12">
            Initialize Recuit
        </Button>
      </div>
    </form>
  );
}

function AuthFormContainer({ isSignIn, onToggle, onSubmit, setCurrentPage }: { isSignIn: boolean; onToggle: () => void; onSubmit: (e: React.FormEvent) => void; setCurrentPage: (page: string) => void }) {
    return (
        <div className="mx-auto grid w-full max-w-[380px] gap-6 relative z-20">
            {/* PAWIN Logo Top */}
            <div className="flex justify-center mb-4">
                <button onClick={() => setCurrentPage('home')} className="hover:scale-105 transition-transform duration-500">
                    <img src="/img/pawin_logo.png" className="h-16 w-auto" alt="PAWIN Logo" />
                </button>
            </div>

            {isSignIn ? <SignInForm onSubmit={onSubmit} /> : <SignUpForm onSubmit={onSubmit} />}
            
            <div className="text-center text-xs font-black uppercase tracking-widest text-slate-500">
                {isSignIn ? "New operative?" : "Existing recruit?"}{" "}
                <button onClick={onToggle} className="text-[#ffae1f] hover:underline decoration-2 underline-offset-4 pl-1">
                    {isSignIn ? "Initialise Account" : "Access Terminal"}
                </button>
            </div>

            <div className="relative text-center text-[10px] font-bold uppercase tracking-[0.3em] text-slate-600">
                <div className="absolute inset-0 top-1/2 -z-10 border-t border-slate-800" />
                <span className="bg-slate-950 px-4">External Protocol</span>
            </div>

            <Button variant="outline" type="button" className="h-11 border-slate-800 hover:bg-slate-800 transition-all font-bold uppercase text-[10px] tracking-widest">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google icon" className="mr-3 h-4 w-4" />
                Google Network Access
            </Button>

            {/* Minimal Links Bottom */}
            <div className="flex justify-center gap-6 mt-8 text-[8px] font-black uppercase tracking-[0.3em] text-slate-700">
                <button onClick={() => setCurrentPage('home')} className="hover:text-slate-400">Home</button>
                <button className="hover:text-slate-400">Privacy</button>
                <button className="hover:text-slate-400">Terms</button>
            </div>
        </div>
    )
}

interface AuthContentProps {
    image?: {
        src: string;
        alt: string;
    };
    quote?: {
        text: string;
        author: string;
    }
}

interface AuthUIProps {
    signInContent?: AuthContentProps;
    signUpContent?: AuthContentProps;
    isSignInInitial?: boolean;
    setCurrentPage: (page: string) => void;
}

const defaultSignInContent = {
    image: {
        src: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070&auto=format&fit=crop",
        alt: "Retro gaming setup"
    },
    quote: {
        text: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt"
    }
};

const defaultSignUpContent = {
    image: {
        src: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop",
        alt: "Esports arena"
    },
    quote: {
        text: "A journey of a thousand miles begins with a single step.",
        author: "Lao Tzu"
    }
};

export function AuthUI({ signInContent = {}, signUpContent = {}, isSignInInitial = true, setCurrentPage }: AuthUIProps) {
  const [isSignIn, setIsSignIn] = useState(isSignInInitial);
  
  useEffect(() => {
    setIsSignIn(isSignInInitial);
  }, [isSignInInitial]);

  const toggleForm = () => {
      const newState = !isSignIn;
      setIsSignIn(newState);
      setCurrentPage(newState ? 'signin' : 'signup');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      console.log("Authentication initiated...");
      setCurrentPage('home');
  };

  const finalSignInContent = {
      image: { ...defaultSignInContent.image, ...signInContent.image },
      quote: { ...defaultSignInContent.quote, ...signInContent.quote },
  };
  const finalSignUpContent = {
      image: { ...defaultSignUpContent.image, ...signUpContent.image },
      quote: { ...defaultSignUpContent.quote, ...signUpContent.quote },
  };

  const currentContent = isSignIn ? finalSignInContent : finalSignUpContent;

  return (
    <div className="w-full min-h-screen md:grid md:grid-cols-2 bg-slate-900 font-sans antialiased">
      <div className="flex min-h-screen items-center justify-center p-6 md:p-12 relative overflow-hidden bg-slate-900 text-slate-300">
        {/* Background glow for the form side */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#ffae1f]/10 blur-[100px] -z-10 rounded-full" />
        
        <AuthFormContainer isSignIn={isSignIn} onToggle={toggleForm} onSubmit={handleAuthSubmit} setCurrentPage={setCurrentPage} />
      </div>

      <div
        className="hidden md:flex relative flex-col items-center justify-center overflow-hidden transition-all duration-700 ease-in-out"
        key={currentContent.image.src}
      >
        <div className="absolute inset-0 z-0">
            <img src={currentContent.image.src} alt={currentContent.image.alt} className="w-full h-full object-cover opacity-60 scale-110 blur-[1px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 to-transparent z-10" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10 opacity-70" />
        </div>

        <div className="relative z-20 flex h-full flex-col items-center justify-end p-12 pb-24 text-center max-w-[80%]">
            <blockquote className="space-y-4">
              <p className="text-2xl font-black uppercase italic tracking-wider text-white">
                “<Typewriter
                    key={currentContent.quote.text}
                    text={currentContent.quote.text}
                    speed={50}
                    className="bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70"
                  />”
              </p>
              <footer className="text-sm font-black uppercase tracking-[0.4em] text-[#ffae1f]/80 italic">
                  — OPERATIVE {currentContent.quote.author}
              </footer>
            </blockquote>
        </div>
      </div>
    </div>
  );
}
