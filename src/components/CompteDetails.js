import { useEffect, useRef } from 'react';
import { useQuery } from '@apollo/client';
import { GET_COMPTE_BY_ID, GET_COMPTE_TRANSACTIONS } from '../graphql/queries';
import { euros, dateFR } from '../format';
import { compteLabel } from '../graphql/types';
import { QueryState } from './Feedback';
import { TransactionTable } from './TransactionList';

export default function CompteDetails({ id, onClose }) {
  const dialog = useRef(null);
  const info = useQuery(GET_COMPTE_BY_ID, { variables: { id } });
  const operations = useQuery(GET_COMPTE_TRANSACTIONS, { variables: { id } });
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => { if (element.open) element.close(); };
  }, []);
  const c = info.data?.compteById;
  return <dialog ref={dialog} onCancel={e => { e.preventDefault(); onClose(); }} className="m-auto w-[min(94vw,720px)] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/40">
    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5"><div><h2 className="section-title">Détails du compte n°{id}</h2><p className="mt-1 text-sm text-slate-500">Informations et opérations du compte</p></div><button className="btn-neutral" onClick={onClose} autoFocus>Fermer</button></div>
    <QueryState loading={info.loading} error={info.error} empty={!c} emptyText="Ce compte n’existe pas.">
      {c && <div className="grid grid-cols-1 gap-4 border-b border-slate-200 bg-slate-50 p-6 sm:grid-cols-3">
        <div><p className="text-xs text-slate-500">Solde actuel</p><p className="mt-1 text-2xl font-bold text-ink">{euros(c.solde)}</p></div>
        <div><p className="text-xs text-slate-500">Type</p><p className="mt-1 font-medium">{compteLabel(c.type)}</p></div>
        <div><p className="text-xs text-slate-500">Date de création</p><p className="mt-1 font-medium">{dateFR(c.dateCreation)}</p></div>
      </div>}
    </QueryState>
    <h3 className="px-6 pt-6 pb-3 font-semibold text-ink">Transactions du compte</h3>
    <QueryState loading={operations.loading} error={operations.error} empty={!operations.data?.compteTransactions?.length} emptyText="Aucune opération pour ce compte."><TransactionTable rows={operations.data?.compteTransactions || []} /></QueryState>
    <div className="h-4" />
  </dialog>;
}
