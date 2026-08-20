import { AuthPage } from "@/components/auth/auth-page";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Create account | LabFlow",
};

export default function RegisterPage() {
  return (
    <AuthPage
      title="Create account"
      subtitle="Set up your LabFlow account."
    >
      <RegisterForm />
    </AuthPage>
  );
}