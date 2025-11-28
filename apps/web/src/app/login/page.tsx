"use client";

import { SignInPage } from "@/components/ui/sign-in";
import type { Testimonial } from "@/components/ui/sign-in";
import { SignUpPage } from "@/components/ui/sign-up";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";

const sampleTestimonials: Testimonial[] = [
  {
    avatarSrc: "https://randomuser.me/api/portraits/women/57.jpg",
    name: "Sarah Chen",
    handle: "@sarahdigital",
    text: "Amazing platform! The user experience is seamless and the features are exactly what I needed."
  },
  {
    avatarSrc: "https://randomuser.me/api/portraits/men/64.jpg",
    name: "Marcus Johnson",
    handle: "@marcustech",
    text: "This service has transformed how I work. Clean design, powerful features, and excellent support."
  },
  {
    avatarSrc: "https://randomuser.me/api/portraits/men/32.jpg",
    name: "David Martinez",
    handle: "@davidcreates",
    text: "I've tried many platforms, but this one stands out. Intuitive, reliable, and genuinely helpful for productivity."
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const rememberMe = formData.get("rememberMe") === "on";

    if (!email || !password) {
        toast.error("Please fill in all fields");
        return;
    }

    await authClient.signIn.email(
        {
            email,
            password,
            rememberMe
        },
        {
            onSuccess: () => {
                router.push("/dashboard");
                toast.success("Sign in successful");
            },
            onError: (error) => {
                toast.error(error.error.message || error.error.statusText);
            },
        },
    );
  };

  const handleGoogleSignIn = async () => {
    await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
    });
  };
  
  const handleResetPassword = () => {
    toast.info("Reset password functionality not implemented yet");
  }

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (!email || !password || !name || !confirmPassword) {
        toast.error("Please fill in all fields");
        return;
    }

    if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
    }

    if (password.length < 8) {
        toast.error("Password must be at least 8 characters");
        return;
    }

    await authClient.signUp.email(
        {
            email,
            password,
            name,
        },
        {
            onSuccess: () => {
                router.push("/dashboard");
                toast.success("Sign up successful");
            },
            onError: (error) => {
                toast.error(error.error.message || error.error.statusText);
            },
        },
    );
  };

  const handleGoogleSignUp = async () => {
    await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
    });
  };

  if (isSignUp) {
      return (
        <div className="bg-background text-foreground">
          <SignUpPage
            heroImageSrc="https://images.unsplash.com/photo-1642615835477-d303d7dc9ee9?w=2160&q=80"
            testimonials={sampleTestimonials}
            onSignUp={handleSignUp}
            onGoogleSignUp={handleGoogleSignUp}
            onSignIn={() => setIsSignUp(false)}
          />
        </div>
      );
  }

  return (
    <div className="bg-background text-foreground">
      <SignInPage
        heroImageSrc="https://images.unsplash.com/photo-1642615835477-d303d7dc9ee9?w=2160&q=80"
        testimonials={sampleTestimonials}
        onSignIn={handleSignIn}
        onGoogleSignIn={handleGoogleSignIn}
        onResetPassword={handleResetPassword}
        onCreateAccount={() => setIsSignUp(true)}
      />
    </div>
  );
}
