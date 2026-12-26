import type { Metadata } from "next";
import AuthShell from "@/components/auth-shell";
import SignupProfileSync from "@/components/signup-profile-sync";

export const metadata: Metadata = {
  title: "Setting up your account",
  description: "Preparing your Educator study space.",
};

export default function SignupCompletePage() {
  return (
    <AuthShell>
      <SignupProfileSync />
    </AuthShell>
  );
}
