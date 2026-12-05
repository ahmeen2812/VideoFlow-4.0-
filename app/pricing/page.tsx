"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { Check, HelpCircle, Zap, Shield, Sparkles, ArrowRight, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

interface Plan {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  dailyDownloadsLimit: number;
  batchUrlsLimit: number;
  maxConcurrentJobs: number;
  canUseChannelExplorer: boolean;
  canUsePlaylistExplorer: boolean;
  canSaveCollections: boolean;
  priorityQueue: boolean;
  adFree: boolean;
  historyRetentionDays: number;
}

export default function PricingPage() {
  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [userPlanSlug, setUserPlanSlug] = useState<string>("free");
  const [initiatingPlan, setInitiatingPlan] = useState<string | null>(null);
  const [paddleReady, setPaddleReady] = useState(false);
  const [setupModal, setSetupModal] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing/plans")
      .then((res) => res.json())
      .then((data) => {
        if (data.plans) setPlans(data.plans);
        if (data.currentPlanSlug) setUserPlanSlug(data.currentPlanSlug);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelectPlan = async (plan: Plan) => {
    if (plan.slug === "free") {
      window.location.href = "/register";
      return;
    }

    setInitiatingPlan(plan.slug);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: plan.slug,
          billingInterval,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.config) {
        if (res.status === 401) {
          window.location.href = `/login?redirect=/pricing`;
          return;
        }
        throw new Error(data.error || "Unable to initialize checkout.");
      }

      const { config } = data;

      // If client token or price ID is missing, show helpful Paddle setup guide modal
      if (!config.clientToken || !config.priceId) {
        setSetupModal(
          `Paddle Billing Credentials Required:
To activate the overlay checkout, please configure PADDLE_CLIENT_TOKEN and ${
            plan.slug === "studio" ? "PADDLE_STUDIO_PRICE_ID" : "PADDLE_PRO_PRICE_ID"
          } in .env.local.
Refer to docs/PADDLE_SETUP.md for the step-by-step registration guide.`
        );
        return;
      }

      // Open Paddle.js overlay checkout
      const win = window as any;
      if (win.Paddle) {
        win.Paddle.Environment.set(config.environment || "sandbox");
        win.Paddle.Initialize({
          token: config.clientToken,
          eventCallback: (eventData: any) => {
            if (eventData.name === "checkout.completed") {
              window.location.href = `/dashboard?subscribed=${plan.slug}`;
            }
          },
        });

        win.Paddle.Checkout.open({
          settings: {
            displayMode: "overlay",
            theme: "light",
            locale: "en",
          },
          items: [{ priceId: config.priceId, quantity: 1 }],
          customer: { email: config.customerEmail },
          customData: config.customData,
        });
      } else {
        alert("Paddle.js library is currently loading. Please click again in 2 seconds.");
      }
    } catch (err: any) {
      alert(err.message || "Unable to initiate checkout. Please check your network connection.");
    } finally {
      setInitiatingPlan(null);
    }
  };

  const fallbackPlans: Plan[] = [
    {
      id: "free",
      name: "Free",
      slug: "free",
      description: "Essential media downloading for casual viewers and single links.",
      priceMonthly: 0,
      priceYearly: 0,
      currency: "USD",
      dailyDownloadsLimit: 10,
      batchUrlsLimit: 1,
      maxConcurrentJobs: 1,
      canUseChannelExplorer: false,
      canUsePlaylistExplorer: false,
      canSaveCollections: false,
      priorityQueue: false,
      adFree: false,
      historyRetentionDays: 7,
    },
    {
      id: "pro",
      name: "Pro",
      slug: "pro",
      description: "Supercharged workflow for power users, creators, and media researchers.",
      priceMonthly: 999,
      priceYearly: 9900,
      currency: "USD",
      dailyDownloadsLimit: 100,
      batchUrlsLimit: 15,
      maxConcurrentJobs: 5,
      canUseChannelExplorer: true,
      canUsePlaylistExplorer: true,
      canSaveCollections: true,
      priorityQueue: true,
      adFree: true,
      historyRetentionDays: 30,
    },
    {
      id: "studio",
      name: "Studio",
      slug: "studio",
      description: "Uncapped performance, bulk channels, priority workers, and enterprise bandwidth.",
      priceMonthly: 2499,
      priceYearly: 24900,
      currency: "USD",
      dailyDownloadsLimit: 500,
      batchUrlsLimit: 50,
      maxConcurrentJobs: 10,
      canUseChannelExplorer: true,
      canUsePlaylistExplorer: true,
      canSaveCollections: true,
      priorityQueue: true,
      adFree: true,
      historyRetentionDays: 90,
    },
  ];

  const displayedPlans = plans.length > 0 ? plans : fallbackPlans;

  return (
    <div className="min-h-screen py-12 lg:py-20 bg-[#F7F7F5]">
      {/* Load Paddle.js CDN */}
      <Script
        src="https://cdn.paddle.com/paddle/v2/paddle.js"
        strategy="afterInteractive"
        onLoad={() => setPaddleReady(true)}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Paddle Billing — Merchant of Record</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717]">
            Simple, Predictable Pricing for Power Users
          </h1>
          <p className="text-base sm:text-lg text-[#737373]">
            Start free or upgrade to Pro or Studio for bulk channel downloads, multi-URL batch queues, and priority in-memory stream processing.
          </p>

          {/* Billing Interval Toggle */}
          <div className="pt-4 flex items-center justify-center gap-3">
            <span className={`text-xs font-medium ${billingInterval === "month" ? "text-[#171717]" : "text-[#737373]"}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingInterval(billingInterval === "month" ? "year" : "month")}
              className="relative w-12 h-6 bg-[#E5E5E5] rounded-full p-0.5 transition-colors focus:outline-none"
              aria-label="Toggle annual billing"
            >
              <motion.div
                animate={{ x: billingInterval === "year" ? 24 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="w-5 h-5 bg-[#171717] rounded-full"
              />
            </button>
            <span className={`text-xs font-medium flex items-center gap-1.5 ${billingInterval === "year" ? "text-[#171717]" : "text-[#737373]"}`}>
              Annual
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#171717] text-[#FFFFFF] rounded">
                2 MONTHS FREE
              </span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {displayedPlans.map((plan) => {
            const isCurrent = userPlanSlug === plan.slug;
            const isFeatured = plan.slug === "pro";
            const price = billingInterval === "year" ? plan.priceYearly / 100 : plan.priceMonthly / 100;
            const periodText = billingInterval === "year" ? "/year" : "/month";

            return (
              <motion.div
                key={plan.slug}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between border bg-[#FFFFFF] transition-shadow ${
                  isFeatured
                    ? "border-[#171717] ring-1 ring-[#171717] shadow-lg"
                    : "border-[#E5E5E5] hover:border-[#CCCCCC] shadow-sm"
                }`}
              >
                {isFeatured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#171717] text-[#FFFFFF] text-[11px] font-bold rounded-full tracking-wider uppercase">
                    Most Popular
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#171717]">{plan.name}</h3>
                    <p className="mt-1 text-xs text-[#737373] leading-relaxed min-h-[36px]">
                      {plan.description}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-[#171717]">
                      ${price.toFixed(price % 1 === 0 ? 0 : 2)}
                    </span>
                    <span className="text-xs text-[#737373] font-medium">{periodText}</span>
                  </div>

                  <div className="pt-4 border-t border-[#E5E5E5] space-y-3 text-xs text-[#171717]">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>{plan.dailyDownloadsLimit}</strong> daily download jobs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>{plan.batchUrlsLimit}</strong> URLs in batch queue</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>{plan.maxConcurrentJobs}</strong> concurrent workers</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className={`w-4 h-4 shrink-0 ${plan.canUseChannelExplorer ? "text-emerald-600" : "text-[#CCCCCC]"}`} />
                      <span className={plan.canUseChannelExplorer ? "text-[#171717]" : "text-[#A3A3A3] line-through"}>
                        Channel Video Explorer
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className={`w-4 h-4 shrink-0 ${plan.canUsePlaylistExplorer ? "text-emerald-600" : "text-[#CCCCCC]"}`} />
                      <span className={plan.canUsePlaylistExplorer ? "text-[#171717]" : "text-[#A3A3A3] line-through"}>
                        Playlist Explorer & Selection
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className={`w-4 h-4 shrink-0 ${plan.priorityQueue ? "text-emerald-600" : "text-[#CCCCCC]"}`} />
                      <span className={plan.priorityQueue ? "text-[#171717]" : "text-[#A3A3A3] line-through"}>
                        Priority In-Memory Processing
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>{plan.historyRetentionDays} days</strong> download history</span>
                    </div>
                  </div>
                </div>

                <div className="pt-8">
                  {isCurrent ? (
                    <Button variant="outline" size="md" className="w-full cursor-default border-[#E5E5E5] text-[#737373]">
                      Current Plan
                    </Button>
                  ) : (
                    <Button
                      variant={isFeatured ? "primary" : "secondary"}
                      size="md"
                      className="w-full gap-2"
                      onClick={() => handleSelectPlan(plan)}
                      disabled={initiatingPlan === plan.slug}
                    >
                      {initiatingPlan === plan.slug ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Preparing Paddle Checkout...</span>
                        </>
                      ) : (
                        <>
                          <span>{plan.slug === "free" ? "Get Started Free" : `Upgrade to ${plan.name}`}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-bold text-[#171717]">Feature Comparison Matrix</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[#737373]">
                  <th className="py-3 px-4 font-semibold">Features & Entitlements</th>
                  <th className="py-3 px-4 font-semibold">Free</th>
                  <th className="py-3 px-4 font-semibold">Pro</th>
                  <th className="py-3 px-4 font-semibold">Studio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[#171717]">
                <tr>
                  <td className="py-3 px-4 font-medium">Daily Download Limit</td>
                  <td className="py-3 px-4">10 / day</td>
                  <td className="py-3 px-4 font-semibold">100 / day</td>
                  <td className="py-3 px-4 font-semibold">500 / day</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Multi-URL Batch Queue Limit</td>
                  <td className="py-3 px-4">1 link</td>
                  <td className="py-3 px-4 font-semibold">15 links</td>
                  <td className="py-3 px-4 font-semibold">50 links</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Channel Explorer & Pagination</td>
                  <td className="py-3 px-4 text-[#A3A3A3]">Preview only</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">Full Video List</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">Full Video List</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Playlist Explorer & Multi-Select</td>
                  <td className="py-3 px-4 text-[#A3A3A3]">Preview only</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">Batch Selection</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">Batch Selection</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">One-Click ZIP Archive Packaging</td>
                  <td className="py-3 px-4 text-[#A3A3A3]">No</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">Yes</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">Yes</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Concurrent Download Workers</td>
                  <td className="py-3 px-4">1 worker</td>
                  <td className="py-3 px-4">5 workers</td>
                  <td className="py-3 px-4">10 workers</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Stream Delivery (Zero Server Storage)</td>
                  <td className="py-3 px-4">Yes</td>
                  <td className="py-3 px-4">Yes</td>
                  <td className="py-3 px-4">Yes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Pricing FAQs */}
        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#171717]" />
            <h2 className="text-xl font-bold text-[#171717]">Frequently Asked Billing Questions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#737373]">
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-[#171717]">Can I cancel anytime?</h4>
              <p>Yes. You can cancel your subscription from your dashboard at any time. Your benefits will continue until the end of your billing cycle.</p>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-[#171717]">Does a subscription bypass platform restrictions?</h4>
              <p>No. Subscriptions provide enhanced infrastructure throughput and batch tools on VideoFlow. They never bypass copyright permissions, passwords, or DRM on third-party platforms.</p>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-[#171717]">What payment methods are supported?</h4>
              <p>We process secure payments exclusively via Paddle Billing (Merchant of Record), supporting Visa, Mastercard, American Express, PayPal, and Apple Pay.</p>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-[#171717]">Is my payment information safe?</h4>
              <p>Completely. Card details are never stored on VideoFlow servers. All transactions are securely handled by Paddle's PCI-DSS Level 1 certified infrastructure.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Paddle Setup Helper Modal */}
      {setupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#FFFFFF] rounded-2xl border border-[#E5E5E5] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#171717]">
              <AlertCircle className="w-5 h-5 text-[#B45309]" />
              <h3 className="font-bold text-sm">Paddle Billing Configuration Needed</h3>
            </div>
            <p className="text-xs text-[#737373] whitespace-pre-line leading-relaxed">
              {setupModal}
            </p>
            <div className="pt-2 flex justify-end gap-2">
              <Link href="/docs/USER_SETUP_GUIDE.md" target="_blank">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <span>View Setup Guide</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </Link>
              <Button variant="primary" size="sm" onClick={() => setSetupModal(null)}>
                Got It
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
