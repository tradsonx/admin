"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function LiveOrdersRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/orders"); }, [router]);
  return <p className="text-gray-500">Redirecting...</p>;
}
