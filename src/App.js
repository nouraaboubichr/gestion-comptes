import { useState } from 'react';
import { ApolloProvider, useApolloClient, useQuery } from '@apollo/client';
import { client } from './apollo/client';
import { GET_TOTAL_SOLDE, GET_TRANSACTION_STATS } from './graphql/queries';
import CreateCompte from './components/CreateCompte';
import CompteList from './components/CompteList';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import CompteDetails from './components/CompteDetails';
import { euros } from './format';
import './App.css';

function Dashboard() {
  const [selectedId, setSelectedId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState('');
  const apollo = useApolloClient();
  const { data, error, loading } = useQuery(GET_TOTAL_SOLDE);
  const tx = useQuery(GET_TRANSACTION_STATS);
  const stats = data?.totalSolde;
  const refresh = async () => {
    setRefreshing(true); setRefreshError('');
    try { await apollo.refetchQueries({ include: 'active' }); }
    catch (e) { setRefreshError(e.message); }
    finally { setRefreshing(false); }
  };
  const cards = [
    { label: 'Solde total', value: euros(stats?.sum), note: 'Tous les comptes', accent: 'bg-teal-50 text-teal-800', mark: '€' },
    { label: 'Comptes bancaires', value: stats?.count ?? '—', note: 'Courants et épargne', accent: 'bg-sky-50 text-sky-800', mark: '#' },
    { label: 'Solde moyen', value: euros(stats?.average), note: 'Par compte', accent: 'bg-indigo-50 text-indigo-800', mark: '≈' },
    { label: 'Transactions', value: tx.data?.transactionStats.count ?? '—', note: 'Dépôts et retraits', accent: 'bg-amber-50 text-amber-800', mark: '↔' }
  ];
  return <div className="min-h-screen">
    <header className="app-header">
      <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3"><div className="brand-symbol" aria-hidden="true">B</div><div><div className="text-lg font-semibold tracking-tight text-white">Banque</div><div className="text-xs text-slate-300">Gestion des comptes</div></div></div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
          <span className={`size-2 rounded-full ${error ? 'bg-rose-400' : loading ? 'bg-amber-300' : 'bg-emerald-400'}`} />
          {error ? 'API indisponible' : loading ? 'Connexion…' : 'API GraphQL connectée'}
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-[1480px] px-5 py-7 sm:px-8 sm:py-9">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-bold tracking-tight text-ink">Gestion des comptes et transactions</h1><p className="mt-2 text-sm text-slate-500">Consultez vos comptes et gérez vos opérations bancaires.</p></div>
        <button className="btn-neutral" type="button" onClick={refresh} disabled={refreshing}>{refreshing ? 'Actualisation…' : 'Actualiser les données'}</button>
      </div>
      {(error || tx.error || refreshError) && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">Connexion à l'API : {error?.message || tx.error?.message || refreshError}</p>}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(card => <section key={card.label} className="panel flex items-start justify-between gap-2 p-4 sm:p-5">
          <div><p className="text-sm font-medium text-slate-500">{card.label}</p><p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">{card.value}</p><p className="mt-1 text-xs text-slate-500">{card.note}</p></div>
          <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-lg font-semibold ${card.accent}`}>{card.mark}</span>
        </section>)}
      </div>
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        <CreateCompte />
        <TransactionForm />
        <CompteList onSelect={setSelectedId} />
        <TransactionList />
      </div>
    </main>
    {selectedId && <CompteDetails id={selectedId} onClose={() => setSelectedId(null)} />}
  </div>;
}
export default function App() {
  return <ApolloProvider client={client}><Dashboard /></ApolloProvider>;
}
