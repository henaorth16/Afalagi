"use client";

import Link from "next/link";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginFormSchema } from "@/lib/validation-schemas";
import { signIn } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import SocialSignin from "./SocialSignin";

const formSchema = loginFormSchema;

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  account_not_linked:
    "An account with this email already exists and could not be linked automatically.",
  unable_to_link_account: "Unable to link your Google account. Please try again.",
  email_not_found: "Google did not provide an email address for this account.",
  unable_to_create_user: "Unable to create your account. Please try again.",
  state_mismatch: "Your sign-in session expired. Please try again.",
};

function getOAuthErrorMessage(code?: string): string | null {
  if (!code) return null;
  return (
    OAUTH_ERROR_MESSAGES[code] ??
    "Google sign-in could not be completed. Please try again."
  );
}

export default function LoginPage({ oauthError }: { oauthError?: string }) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const router = useRouter();
  const oauthErrorMessage = getOAuthErrorMessage(oauthError);
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // Assuming an async registration function
      await signIn.email(
        {
          email: values.email,
          password: values.password,
        },
        {
          onRequest: () => {
            toast.loading("Signing in");
          },
          onSuccess: () => {
            toast.success("Signed in");
            router.push("/dashboard");
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || "Unable to sign in");
          },
        }
      );
    } catch (error) {
      console.error("Form submission error", error);
      toast.error("Failed to sign in. Please try again.");
    } finally {
      toast.dismiss();
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-medium tracking-[-0.01em]">
          Log in to Afalagi
        </CardTitle>
        <CardDescription>
          Enter your email and password to manage your reports and family groups
        </CardDescription>
      </CardHeader>
      <CardContent>
        {oauthErrorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {oauthErrorMessage}
          </div>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="email">Email</FormLabel>
                  <FormControl>
                    <Input
                      id="email"
                      placeholder="name@example.com"
                      type="email"
                      autoComplete="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="password">Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      id="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full">
              Log in
            </Button>

            <div className="flex items-center gap-3 py-1">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <SocialSignin />
          </form>
        </Form>
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-foreground font-medium hover:text-primary transition-colors duration-150"
          >
            Create one
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
