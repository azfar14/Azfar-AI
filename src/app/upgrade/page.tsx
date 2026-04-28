"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function UpgradePage() {
  const router = useRouter();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <Card className="w-full max-w-xl border-amber-500/30 bg-amber-500/10 text-white">
        <CardContent className="space-y-6 p-8 text-center">
          <h1 className="text-4xl font-bold">Upgrade Required</h1>

          <p className="text-slate-300">
            You have used your 5 free website generations. Upgrade for $5/month
            to continue generating, saving, and downloading websites.
          </p>

          <div className="rounded-xl bg-white p-6 text-slate-950">
            <p className="text-sm font-semibold text-slate-500">Starter Plan</p>
            <p className="mt-2 text-5xl font-black">
              $5<span className="text-base font-semibold">/month</span>
            </p>
            <p className="mt-3 text-sm text-slate-600">
              PayPal payment will be connected next.
            </p>
          </div>

          <Button className="w-full bg-amber-400 text-slate-950 hover:bg-amber-300">
            PayPal Coming Next
          </Button>

          <Button
            onClick={() => router.push("/dashboard")}
            variant="outline"
            className="w-full border-white/20 bg-white/5 text-white hover:bg-white/10"
          >
            Back to Dashboard
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}