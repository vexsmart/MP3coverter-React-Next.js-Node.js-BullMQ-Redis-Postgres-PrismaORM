import { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";
import Link from "next/link";
import AppLayout from "@/app/(dashboard)/layout";

export const metadata: Metadata = {
  title: "Login | YTConvert",
  description: "Log in to your account",
};

export default function LoginPage() {
  return (
    <AppLayout>
      <div className="flex min-h-[calc(100vh-14rem)] flex-col items-center justify-center">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-text-muted">
              Enter your email and password to sign in
            </p>
          </div>
          <LoginForm />
          <div className="text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-accent hover:underline">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
