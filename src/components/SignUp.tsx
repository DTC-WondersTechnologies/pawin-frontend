import React from "react";
import { AuthUI } from "./ui/auth-fuse";

interface SignUpProps {
  setCurrentPage: (page: string) => void;
}

const SignUp: React.FC<SignUpProps> = ({ setCurrentPage }) => {
  return (
    <AuthUI 
      isSignInInitial={false} 
      setCurrentPage={setCurrentPage}
      signUpContent={{
        quote: { text: "The first step to success is to innovate.", author: "PAWIN RECRUITER" },
        image: { src: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop", alt: "Esports Arena" }
      }}
    />
  );
};

export default SignUp;
