"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Player } from "@/lib/api";

export default function LobbyPage() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function loadPlayers() {
    setPlayers(await api.listPlayers());
  }

  useEffect(() => {
    loadPlayers();
  }, []);

  async function handleCreate() {
    if (!name.trim()) return;
    try {
      await api.createPlayer(name.trim());
      setName("");
      setError("");
      loadPlayers();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleSearch(playerId: number) {
    try {
      await api.enqueue(playerId);
      router.push(`/queue/${playerId}`);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleSimulate() {
    await api.simulate(100);
    loadPlayers();
  }

  return (
    <main className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">EloArena — Lobby</h1>

      <div className="flex gap-2 mb-2">
        <input
          className="border rounded px-3 py-2 flex-1"
          placeholder="Nombre del jugador"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          onClick={handleCreate}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Crear
        </button>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <table className="w-full mt-6 text-left">
        <thead className="border-b">
          <tr>
            <th className="py-2">Jugador</th>
            <th className="py-2">Rating</th>
            <th className="py-2">Partidas</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {players.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-2">{p.name}</td>
              <td className="py-2 font-mono">{p.rating}</td>
              <td className="py-2">{p.gamesPlayed}</td>
              <td className="py-2 text-right">
                <button
                  onClick={() => handleSearch(p.id)}
                  className="text-blue-600 hover:underline"
                >
                  Buscar batalla
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={handleSimulate}
        className="mt-8 text-sm text-gray-600 hover:underline"
      >
        Simular 100 batallas
      </button>
    </main>
  );
}
