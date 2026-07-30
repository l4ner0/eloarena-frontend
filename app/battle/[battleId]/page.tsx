"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { api, Battle, Player } from "../../../lib/api";
import { expectedScore } from "../../../lib/elo";

export default function BattlePage() {
  const router = useRouter();
  const battleId = Number(useParams().battleId);

  const [battle, setBattle] = useState<Battle | null>(null);
  const [playerA, setPlayerA] = useState<Player | null>(null);
  const [playerB, setPlayerB] = useState<Player | null>(null);
  const [result, setResult] = useState<{
    deltaElo: number;
    winnerId: number;
  } | null>(null);

  useEffect(() => {
    (async () => {
      const b = await api.getBattle(battleId);
      const players = await api.listPlayers();
      setBattle(b);
      setPlayerA(players.find((p) => p.id === b.playerAId) ?? null);
      setPlayerB(players.find((p) => p.id === b.playerBId) ?? null);
    })();
  }, [battleId]);

  async function handleReport(winnerId: number) {
    const updated = await api.reportResult(battleId, winnerId);
    setResult({ deltaElo: updated.deltaElo, winnerId });
  }

  if (!battle || !playerA || !playerB) {
    return <main className="p-8 text-center">Cargando…</main>;
  }

  const expectedA = expectedScore(playerA.rating, playerB.rating);

  return (
    <main className="max-w-lg mx-auto p-8">
      <h1 className="text-xl font-bold mb-8 text-center">
        Batalla #{battle.id}
      </h1>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {[
          { player: playerA, expected: expectedA },
          { player: playerB, expected: 1 - expectedA },
        ].map(({ player, expected }) => (
          <div key={player.id} className="border rounded p-4 text-center">
            <p className="font-bold">{player.name}</p>
            <p className="font-mono text-2xl">{player.rating}</p>
            <p className="text-sm text-gray-600">
              {(expected * 100).toFixed(1)}% esperado
            </p>

            {result && (
              <p
                className={`mt-2 font-mono ${
                  result.winnerId === player.id
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {result.winnerId === player.id ? "+" : "−"}
                {result.deltaElo}
              </p>
            )}
          </div>
        ))}
      </div>

      {!result ? (
        <div className="flex gap-4">
          <button
            onClick={() => handleReport(playerA.id)}
            className="flex-1 bg-blue-600 text-white py-3 rounded"
          >
            Gana {playerA.name}
          </button>
          <button
            onClick={() => handleReport(playerB.id)}
            className="flex-1 bg-blue-600 text-white py-3 rounded"
          >
            Gana {playerB.name}
          </button>
        </div>
      ) : (
        <button
          onClick={() => router.push("/")}
          className="w-full border py-3 rounded"
        >
          Volver al lobby
        </button>
      )}
    </main>
  );
}
