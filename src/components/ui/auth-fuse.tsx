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

import { DottedSurface } from "./dotted-surface";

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
    textArray.length,
    textArrayIndex,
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

import { Button } from "./button";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-3 text-sm text-foreground shadow-sm transition-shadow placeholder:text-muted-foreground/70 focus-visible:bg-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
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
      <div className="grid w-full items-center gap-2">
        {label && <Label htmlFor={id}>{label}</Label>}
        <div className="relative">
          <Input id={id} type={showPassword ? "text" : "password"} className={cn("pe-10", className)} ref={ref} {...props} />
          <button type="button" onClick={togglePasswordVisibility} className="absolute inset-y-0 end-0 flex h-full w-10 items-center justify-center text-muted-foreground/80 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? (<EyeOff className="size-4" aria-hidden="true" />) : (<Eye className="size-4" aria-hidden="true" />)}
          </button>
        </div>
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";

function SignInForm({ onSubmit }: { onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <form onSubmit={onSubmit} autoComplete="on" className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Sign In</h1>
        <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-2">
            <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground pl-1">Email</Label>
            <Input id="email" name="email" type="email" placeholder="m@example.com" required autoComplete="email" />
        </div>
        <PasswordInput name="password" label="Password" required autoComplete="current-password" placeholder="••••••••" />
        <Button type="submit" variant="brand" size="xl" className="mt-2 h-12">
            Sign In
        </Button>
      </div>
    </form>
  );
}

function SignUpForm({ onSubmit }: { onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <form onSubmit={onSubmit} autoComplete="on" className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Create Account</h1>
        <p className="text-sm text-muted-foreground">Enter your details below to join the community</p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-1"><Label htmlFor="name" className="text-xs font-semibold text-muted-foreground pl-1">Full Name</Label><Input id="name" name="name" type="text" placeholder="John Doe" required autoComplete="name" /></div>
        <div className="grid gap-2"><Label htmlFor="email" className="text-xs font-semibold text-muted-foreground pl-1">Email</Label><Input id="email" name="email" type="email" placeholder="m@example.com" required autoComplete="email" /></div>
        <PasswordInput name="password" label="Password" required autoComplete="new-password" placeholder="••••••••"/>
        <Button type="submit" variant="brand" size="xl" className="mt-2 h-12">
            Create Account
        </Button>
      </div>
    </form>
  );
}

function AuthFormContainer({ isSignIn, onToggle, onSubmit, setCurrentPage }: { isSignIn: boolean; onToggle: () => void; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void; setCurrentPage: (page: string) => void }) {
    return (
        <div className="mx-auto grid w-full max-w-[360px] gap-4">
            {/* PAWIN Logo Top */}
            <div className="flex justify-center mb-6">
                <button onClick={() => setCurrentPage('home')} className="hover:scale-105 transition-transform duration-500">
                    <img src="/img/pawin_logo.png" className="h-20 w-auto" alt="PAWIN Logo" />
                </button>
            </div>

            {isSignIn ? <SignInForm onSubmit={onSubmit} /> : <SignUpForm onSubmit={onSubmit} />}
            
            <div className="text-center text-sm text-muted-foreground mt-4">
                {isSignIn ? "Don't have an account?" : "Already have an account?"}{" "}
                <Button variant="link" className="pl-1 h-auto py-0 font-bold" onClick={onToggle}>
                    {isSignIn ? "Sign Up" : "Sign In"}
                </Button>
            </div>
            
            <div className="relative text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-4">
                <div className="absolute inset-0 top-1/2 -z-0 border-t border-border" />
                <span className="relative z-10 bg-background px-4">OR CONTINUE WITH</span>
            </div>

            <Button variant="outline" type="button" className="h-11 font-bold uppercase text-[10px] tracking-widest mt-2" onClick={() => console.log("Google Login")}>
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google icon" className="mr-3 h-4 w-4" />
                Continue with Google
            </Button>

            {/* Links at bottom center */}
            <div className="flex justify-center gap-8 mt-16 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
                <button onClick={() => setCurrentPage('home')} className="hover:text-foreground hover:underline underline-offset-4 transition-all duration-300">Home</button>
                <button className="hover:text-foreground hover:underline underline-offset-4 transition-all duration-300">Privacy</button>
                <button className="hover:text-foreground hover:underline underline-offset-4 transition-all duration-300">Terms</button>
            </div>
        </div>
    )
}

interface AuthUIProps {
    isSignInInitial?: boolean;
    setCurrentPage: (page: string) => void;
}

export function AuthUI({ isSignInInitial = true, setCurrentPage }: AuthUIProps) {
  const [isSignIn, setIsSignIn] = useState(isSignInInitial);
  
  useEffect(() => {
    setIsSignIn(isSignInInitial);
  }, [isSignInInitial]);

  const toggleForm = () => {
    const nextState = !isSignIn;
    setIsSignIn(nextState);
    setCurrentPage(nextState ? 'signin' : 'signup');
  };

  const handleAuthSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCurrentPage('home');
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-background text-foreground animate-in fade-in duration-1000">
      <DottedSurface />
      <style>{`
        input[type="password"]::-ms-reveal,
        input[type="password"]::-ms-clear {
          display: none;
        }
      `}</style>
      
      {/* Centered Form Container */}
      <div className="w-full max-w-lg p-8 md:p-12 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#ffae1f]/5 blur-[120px] -z-10 rounded-full" />
        
        <AuthFormContainer isSignIn={isSignIn} onToggle={toggleForm} onSubmit={handleAuthSubmit} setCurrentPage={setCurrentPage} />
      </div>

    </div>
  );
}
