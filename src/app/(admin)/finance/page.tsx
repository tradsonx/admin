"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function P() { const r = useRouter(); useEffect(() => { r.replace("/finance/transactions"); }, [r]); return null; }
