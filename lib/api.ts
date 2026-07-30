const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

export type Player = {
  id: number;
  name: string;
  rating: number;
  gamesPlayed: number;
};

export type Battle = {
  id: number;
  playerAId: number;
  playerBId: number;
  winnerId: number | null;
  deltaElo: number;
  status: "PENDING" | "FINISHED";
};

export type QueueStatus = {
  status: "WAITING" | "MATCHED" | "NOT_FOUND";
  battleId: number | null;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok)
    throw new Error((await res.text()) || `Request failed: ${res.status}`);

  const text = await res.text();
  return text ? JSON.parse(text) : (undefined as T);
}

export const api = {
  listPlayers: () => request<Player[]>("/players"),
  createPlayer: (name: string) =>
    request<Player>("/players", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  enqueue: (playerId: number) =>
    request<void>(`/queue/${playerId}`, {
      method: "POST",
    }),
  dequeue: (playerId: number) =>
    request<void>(`/queue/${playerId}`, { method: "DELETE" }),
  queueStatus: (playerId: number) =>
    request<QueueStatus>(`/queue/${playerId}/status`),
  getBattle: (id: number) => request<Battle>(`/battles/${id}`),
  reportResult: (id: number, winnerId: number) =>
    request<Battle>(`/battles/${id}/result`, {
      method: "POST",
      body: JSON.stringify({ winnerId }),
    }),
  simulate: (battles: number) =>
    request<any>(`/simulate?battles=${battles}`, { method: "POST" }),
};
