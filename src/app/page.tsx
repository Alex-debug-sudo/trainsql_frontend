'use client';

import { QueryClient, useMutation, useQuery } from '@tanstack/react-query';
import { fetchConnectionStatus, sendQuery } from './api/fetch';
import { useRef, useState } from 'react';
import type { FieldDef } from 'pg';

export default function Home() {
  const status = useQuery({
    queryKey: ['statusCheck'],
    queryFn: () => fetchConnectionStatus(),
  });
  const queryMutation = useMutation({ mutationFn: sendQuery });
  const [query, setQuery] = useState('select * from asset limit 5');
  console.log(query, queryMutation.data);

  const tableRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="flex h-16 items-center justify-between border-b border-slate-800 px-8">
        <h1 className="text-xl font-semibold tracking-tight">TrainSQL</h1>
        {status.isPending ? (
          <span className="text-sm text-emerald-400 flex gap-2 ">
            Collegamento al Database in corso{' '}
            <div className="w-5 h-5 rounded-full animate-spin border-2 border-blue-500"></div>
          </span>
        ) : status.data ? (
          <span className="text-sm text-emerald-400">Database connesso</span>
        ) : (
          status.isError && (
            <div className="flex flex-col">
              <span className="text-sm text-red-400">
                Database non connesso
              </span>
              <button onClick={() => status.refetch()} className="border px-2 ">
                Riprova
              </button>
            </div>
          )
        )}
      </header>
      <div className="mx-auto max-w-[1600px] space-y-6 p-8">
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium">Query SQL</h2>

            <button
              onClick={() => queryMutation.mutate(query)}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-500"
            >
              Esegui query
            </button>
          </div>

          <textarea
            className="min-h-48 w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 font-mono text-sm text-slate-200 outline-none focus:border-blue-500"
            placeholder="Scrivi la tua query SQL..."
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium">Risultati</h2>

            <span className="text-sm text-slate-400">
              {queryMutation.data
                ? queryMutation.data.rowsNumber
                : 'Nessun risultato'}
            </span>
          </div>

          {queryMutation.isPending ? (
            <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed border-slate-700 text-sm text-slate-500">
              Raccogliendo la risposta...
            </div>
          ) : queryMutation.isIdle ? (
            <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed border-slate-700 text-sm text-slate-500">
              Esegui una query per vedere dei risultati
            </div>
          ) : queryMutation.isSuccess ? (
            <div className="flex  items-center justify-center rounded-lg border border-dashed border-slate-700 text-sm text-slate-300 w-full  ">
              <div
                ref={tableRef}
                className={`select-none cursor-grab active:cursor-grabbing rounded-lg border border-slate-700 w-full max-h-100 overflow-scroll min-h-80 ${
                  isDragging ? 'select-none' : ''
                }`}
                onMouseDown={(e) => {
                  setIsDragging(true);
                  startX.current = e.pageX - e.currentTarget.offsetLeft;
                  scrollLeft.current = e.currentTarget.scrollLeft;
                }}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
                onMouseMove={(e) => {
                  if (!isDragging) return;

                  e.preventDefault();

                  const x = e.pageX - e.currentTarget.offsetLeft;
                  const distance = (x - startX.current) * 1.5;

                  e.currentTarget.scrollLeft = scrollLeft.current - distance;
                }}
              >
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-800 text-slate-300  ">
                    <tr>
                      {(queryMutation.data.columns as FieldDef[])?.map(
                        (column, index) => (
                          <th
                            key={index}
                            className="whitespace-nowrap px-4 py-3 border-r last:border-0 "
                          >
                            {column.name}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {queryMutation.data.rows?.map(
                      (row: unknown, rowIndex: number) => (
                        <tr
                          key={rowIndex}
                          className="border-t border-slate-800 hover:bg-slate-700 hover:text-cyan-400"
                        >
                          {queryMutation.data.columns?.map(
                            (column: FieldDef, columnIndex: number) => {
                              const value = Array.isArray(row)
                                ? row[columnIndex]
                                : (row as Record<string, unknown>)[column.name];

                              return (
                                <td
                                  key={columnIndex}
                                  className="whitespace-nowrap px-4 py-3 border-r border-b border-slate-600 last:border-r-0"
                                >
                                  {String(value ?? 'NULL')}
                                </td>
                              );
                            },
                          )}
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            queryMutation.isError && (
              <div className="text-red-500">{queryMutation.error.message}</div>
            )
          )}
        </section>
      </div>
    </main>
  );
}
