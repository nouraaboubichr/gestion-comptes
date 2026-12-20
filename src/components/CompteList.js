import { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import { GET_ALL_COMPTES, GET_COMPTE_BY_TYPE } from '../graphql/queries';
import { DELETE_COMPTE } from '../graphql/mutations';
import { compteLabel } from '../graphql/types';
import { euros, dateFR } from '../format';
import { Feedback, QueryState } from './Feedback';

export default function CompteList({ onSelect }) {
  const [filter, setFilter] = useState('ALL');
  const { data, loading, error } = useQuery(GET_ALL_COMPTES);
  const filtered = useQuery(GET_COMPTE_BY_TYPE, { variables: { type: filter }, skip: filter === 'ALL' });
  const active = filter === 'ALL' ? { data, loading, error } : filtered;
  const comptes = filter === 'ALL' ? active.data?.allComptes : active.data?.findCompteByType;
  const [deleteCompte, { loading: deleting }] = useMutation(DELETE_COMPTE);
  const client = useApolloClient();
  const [message, setMessage] = useState({});
  const [pending, setPending] = useState(null);
  const remove = async () => {
    if (!pending) return;
    setMessage({});
    try {
      await deleteCompte({ variables: { id: pending.id } });
      setMessage({ success: `Compte n°${pending.id} supprimé.` });
      setPending(null);
      await client.refetchQueries({ include: 'active' });
    } catch (e) { setPending(null); setMessage({ error: e.message }); }
  };
  return <section className="panel overflow-hidden" aria-labelledby="list-title">
    <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
      <div><h2 id="list-title" className="section-title">Liste des comptes</h2><p className="mt-1 text-sm text-slate-500">{comptes?.length ?? 0} compte(s) affiché(s)</p></div>
      <label><span className="sr-only">Filtrer par type de compte</span><select className="field" value={filter} onChange={e => setFilter(e.target.value)}><option value="ALL">Tous les types</option><option value="COURANT">Courant</option><option value="EPARGNE">Épargne</option></select></label>
    </div>
    <QueryState loading={active.loading} error={active.error} empty={!comptes?.length} emptyText="Aucun compte à afficher.">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr><th scope="col" className="table-head">Compte</th><th scope="col" className="table-head">Solde</th><th scope="col" className="table-head">Type</th><th scope="col" className="table-head">Actions</th></tr></thead>
          <tbody>{comptes?.map(c => <tr key={c.id} className="hover:bg-slate-50/60">
            <td className="table-cell whitespace-nowrap"><div className="font-semibold text-ink">Compte n°{c.id}</div><div className="mt-1 text-xs text-slate-500">{dateFR(c.dateCreation)}</div></td>
            <td className="table-cell whitespace-nowrap font-semibold tabular-nums">{euros(c.solde)}</td>
            <td className="table-cell"><span className={`tag ${c.type === 'EPARGNE' ? 'bg-amber-50 text-amber-800' : 'bg-sky-50 text-sky-800'}`}>{compteLabel(c.type)}</span></td>
            <td className="table-cell"><div className="flex flex-wrap gap-2"><button type="button" className="btn-neutral" onClick={() => onSelect(c.id)} aria-label={`Détails du compte ${c.id}`}>Détails</button><button type="button" className="btn-danger" onClick={() => setPending(c)} aria-label={`Supprimer le compte ${c.id}`}>Suppr.</button></div></td>
          </tr>)}</tbody>
        </table>
      </div>
    </QueryState>
    {(message.error || message.success || pending) && <div className="px-5 pb-5">
      {pending && <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm"><p>Supprimer le compte n°{pending.id} ? Les comptes possédant un historique sont protégés.</p><div className="mt-3 flex gap-2"><button className="btn-danger" disabled={deleting} onClick={remove}>Confirmer la suppression</button><button className="btn-neutral" onClick={() => setPending(null)}>Annuler</button></div></div>}
      <Feedback {...message} />
    </div>}
  </section>;
}
