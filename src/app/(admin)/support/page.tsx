"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function SupportRedirect() { const r = useRouter(); useEffect(() => { r.replace("/support/tickets"); }, [r]); return <p className="text-gray-500">Redirecting...</p>; }
