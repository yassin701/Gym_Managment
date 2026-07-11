"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dumbbell, Lock, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  // Redirect to dashboard if session exists
  React.useEffect(() => {
    const session = sessionStorage.getItem("admin_session");
    if (session) {
      router.push("/");
    }
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      // 1. Try Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (!error && data?.session) {
        sessionStorage.setItem("admin_session", "true");
        router.push("/");
        return;
      }

      // 2. Fallback to hardcoded admin login
      if (email === "admin@gym.com" && password === "admin123") {
        sessionStorage.setItem("admin_session", "true");
        router.push("/");
        return;
      }

      setErrorMsg("Invalid credentials. Please verify your email and password.");
    } catch (err) {
      // 3. Fallback on network/setup error
      if (email === "admin@gym.com" && password === "admin123") {
        sessionStorage.setItem("admin_session", "true");
        router.push("/");
      } else {
        setErrorMsg("Invalid credentials. Please verify your email and password.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      {/* Decorative Blur Backdrops */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-2xl p-8 space-y-8 relative z-10 animate-in fade-in zoom-in-95 duration-300">
        {/* Branding header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30 shrink-0">
            <Dumbbell className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Atlas<span className="text-primary">Gym</span> Terminal
            </h2>
            <p className="text-xs text-muted-foreground">
              Authenticate to access the operational controls.
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg text-xs font-semibold text-center leading-relaxed">
              {errorMsg}
            </div>
          )}

          {/* Email field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gym.com"
                required
                className="pl-9 h-10 bg-background border-border"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground">Credentials Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="pl-9 h-10 bg-background border-border"
              />
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg mt-2 relative overflow-hidden transition-all duration-200 active:scale-98 shadow-md shadow-primary/20"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" />
                Connecting...
              </span>
            ) : (
              "Sign In to Console"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
