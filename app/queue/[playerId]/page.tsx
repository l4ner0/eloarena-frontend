"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { api } from "@/lib/api";

function searchRange(seconds: number): number {
  if (seconds < 10) return 100;
  if (seconds < 20) return 200;
  return 400;
}

export default function QueuePage() {
  const router = useRouter();
  const playerId = Number(useParams().playerId);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const poll = setInterval(async () => {
      const status = await api.queueStatus(playerId);
      if (status.status === "MATCHED" && status.battleId) {
        clearInterval(poll);
        router.push(`/battle/${status.battleId}`);
      }
    }, 2000);
    return () => clearInterval(poll);
  }, [playerId, router]);

  async function handleCancel() {
    await api.dequeue(playerId);
    router.push("/");
  }

  return (
    <main className="max-w-md mx-auto p-8 text-center">
      <h1 className="text-xl font-bold mb-8">Buscando oponente…</h1>

      <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-8" />

      <p className="text-3xl font-mono mb-2">{seconds}s</p>
      <p className="text-gray-600 mb-8">
        Rango de búsqueda: ±{searchRange(seconds)} Elo
      </p>

      <button onClick={handleCancel} className="text-red-600 hover:underline">
        Cancelar búsqueda
      </button>
    </main>
  );
}
