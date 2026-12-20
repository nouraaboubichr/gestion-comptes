import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_COMPTES, GET_ALL_TRANSACTIONS, GET_COMPTE_TRANSACTIONS, GET_TRANSACTION_STATS } from '../graphql/queries';
import { euros, dateFR } from '../format';
import { transactionLabel } from '../graphql/types';
import { QueryState } from './Feedback';

export function TransactionTable({ rows }) {
  return <div className="overflow-x-auto"><table className="w-full">
    <thead><tr><th scope="col" className="table-head">Opération</th><th scope="col" className="table-head">Compte</th><th scope="col" className="table-head">Date</th><th scope="col" className="table-head text-right">Montant</th></tr></thead>
    <tbody>{[...rows].reverse().map(t => <tr key={t.id} className="hover:bg-slate-50/60">
      <td className="table-cell"><span className={`tag ${t.type === 'DEPOT' ? 'bg-teal-50 text-teal-800' : 'bg-rose-50 text-rose-800'}`}>{transactionLabel(t.type)}</span><div className="mt-1 text-xs text-slate-500">N°{t.id}</div></td>
      <td className="table-cell whitespace-nowrap">N°{t.compte.id}</td>
      <td className="table-cell whitespace-nowrap text-slate-500">{dateFR(t.date)}</td>
      <td className={`table-cell whitespace-nowrap text-right font-semibold tabular-nums ${t.type === 'DEPOT' ? 'text-teal-700' : 'text-rose-700'}`}>{t.type === 'DEPOT' ? '+' : '−'} {euros(t.montant)}</td>
    </tr>)}</tbody>
  </table></div>;
}
export default function TransactionList() {
  const [filter, setFilter] = useState('');
  const { data: comptes } = useQuery(GET_ALL_COMPTES);
  const all = useQuery(GET_ALL_TRANSACTIONS);
  const byCompte = useQuery(GET_COMPTE_TRANSACTIONS, { variables: { id: filter }, skip: !filter });
  const { data: stats } = useQuery(GET_TRANSACTION_STATS);
  const current = filter ? byCompte : all;
  const rows = filter ? current.data?.compteTransactions : current.data?.allTransactions;
  return <section className="panel overflow-hidden" aria-labelledby="history-title">
    <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6"><div><h2 id="history-title" className="section-title">Historique des transactions</h2><p className="mt-1 text-sm text-slate-500">{rows?.length ?? 0} opération(s) affichée(s)</p></div>
      <label><span className="sr-only">Filtrer les transactions par compte</span><select className="field" value={filter} onChange={e => setFilter(e.target.value)}><option value="">Tous les comptes</option>{comptes?.allComptes.map(c => <option key={c.id} value={c.id}>Compte n°{c.id}</option>)}</select></label>
    </div>
    <div className="mx-5 mb-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:mx-6">
      <div><div className="text-xs text-slate-500">Total des dépôts</div><div className="mt-1 font-semibold text-teal-700 tabular-nums">{euros(stats?.transactionStats.sumDepots)}</div></div>
      <div className="border-l border-slate-200 pl-3"><div className="text-xs text-slate-500">Total des retraits</div><div className="mt-1 font-semibold text-rose-700 tabular-nums">{euros(stats?.transactionStats.sumRetraits)}</div></div>
    </div>
    <QueryState loading={current.loading} error={current.error} empty={!rows?.length} emptyText="Aucune transaction enregistrée.">
      <TransactionTable rows={rows || []} />
    </QueryState>
  </section>;
}
