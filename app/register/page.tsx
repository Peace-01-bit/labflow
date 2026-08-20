import { redirect } from "next/navigation";

export const metadata = {
  title: "Create account | LabFlow",
};

export default function RegisterPage() {
  redirect("/login?message=Contact+your+administrator+for+an+account.");
}