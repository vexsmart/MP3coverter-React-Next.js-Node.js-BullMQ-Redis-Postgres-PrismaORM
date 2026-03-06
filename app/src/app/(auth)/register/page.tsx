import { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import Link from "next/link";
import AppLayout from "@/app/(dashboard)/layout";

export const metadata: Metadata = {
  title: "Create an Account | YTConvert",
  description: "Sign up to track your YouTube conversion history",
};

export default function RegisterPage() {
  return (
    <AppLayout>
      <div className="flex min-h-[calc(100vh-14rem)] flex-col items-center justify-center">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Create an account
            </h1>
            <p className="text-sm text-text-muted">
              Enter your details below to create your account
            </p>
          </div>
          <RegisterForm />
          <p className="px-8 text-center text-sm text-text-muted">
            By clicking continue, you agree to our Terms of Service and Privacy Policy.
          </p>
          <div className="text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-accent hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
