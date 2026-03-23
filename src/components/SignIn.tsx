import React from "react";
import { AuthUI } from "./ui/auth-fuse";

interface SignInProps {
  setCurrentPage: (page: string) => void;
}

const SignIn: React.FC<SignInProps> = ({ setCurrentPage }) => {
  return (
    <AuthUI 
      isSignInInitial={true} 
      setCurrentPage={setCurrentPage}
      signInContent={{
        quote: { text: "Focus On Your Ambition. We Handle The rest.", author: "PAWIN CORE" },
        image: { src: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070&auto=format&fit=crop", alt: "Tech terminal" }
      }}
    />
  );
};

export default SignIn;
