const api = process.env.NEXT_PUBLIC_BACKEND;

export async function fetchConnectionStatus() {
  const response = await fetch(`${api}/database/get`);

  if (!response.ok) {
    throw new Error('Errore nel collegamento');
  }

  return response.ok;
}

export async function sendQuery(query: string) {
  const res = await fetch(`${api}/database/executeQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    throw new Error('Errore durante l’esecuzione della query');
  }

  return res.json();
}
