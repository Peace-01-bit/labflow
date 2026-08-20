import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in | LabFlow",
};

export default function LoginPage() {
  return (
    <AuthPage
      title="Welcome back"
      subtitle="Sign in to access your laboratory dashboard."
      footer={
        <>
          Demo account: <span className="font-medium">admin@labflow.local</span>{" "}
          / <span className="font-medium">admin123</span>
        </>
      }
    >
      <LoginForm />
    </AuthPage>
  );
}