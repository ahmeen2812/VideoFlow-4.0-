import React from "react";
import { IntegrationStatus } from "@/lib/platforms/platform-types";

interface BadgeProps {
  status?: IntegrationStatus;
  children?: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "neutral";
  className?: string;
}

export function Badge({ status, children, variant, className = "" }: BadgeProps) {
  let text = children;
  let styles = "bg-[#F2F2F0] text-[#171717] border-[#E5E5E5]";

  if (status) {
    switch (status) {
      case "FULLY_SUPPORTED":
        text = text || "Authorised Download";
        styles = "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]";
        break;
      case "METADATA_AND_PREVIEW":
        text = text || "Metadata & Preview";
        styles = "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]";
        break;
      case "ACCOUNT_AUTHORISED":
        text = text || "Account-Authorised";
        styles = "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]";
        break;
      case "NOT_CURRENTLY_SUPPORTED":
        text = text || "Not Supported";
        styles = "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
        break;
    }
  } else if (variant) {
    switch (variant) {
      case "success":
        styles = "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]";
        break;
      case "warning":
        styles = "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
        break;
      case "error":
        styles = "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
        break;
      case "neutral":
      default:
        styles = "bg-[#F2F2F0] text-[#171717] border-[#E5E5E5]";
        break;
    }
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${styles} ${className}`}
    >
      {text}
    </span>
  );
}
