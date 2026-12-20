import { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import { GET_ALL_COMPTES } from '../graphql/queries';
import { ADD_TRANSACTION } from '../graphql/mutations';
import { compteLabel, TypeTransaction, transactionLabel } from '../graphql/types';
import { euros, today, moneyValue } from '../format';
import { Feedback } from './Feedback';

export default function TransactionForm() {
  const { data, loading: loadingComptes, error: comptesError } = useQuery(GET_ALL_COMPTES);
  const comptes = data?.allComptes || [];
  const [compteId, setCompteId] = useState('');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const [montant, setMontant] = useState('');
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [addTransaction, { loading }] = useMutation(ADD_TRANSACTION);
  const client = useApolloClient();
  const selected = comptes.find(c => c.id === compteId);
  const submit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    const amount = moneyValue(montant, 0.01);
    if (!selected || amount === null || !date) { setError('Sélectionnez un compte, une date et un montant strictement positif.'); return; }
    try {
      const { data: response } = await addTransaction({ variables: { transactionRequest: { compteId, montant: amount, date, type } } });
      const tx = response.addTransaction;
      setSuccess(`${transactionLabel(tx.type)} de ${euros(tx.montant)} enregistré. Nouveau solde : ${euros(tx.compte.solde)}.`);
      setMontant('');
      await client.refetchQueries({ include: 'active' });
    } catch (err) { setError(err.message); }
  };
  return <section className="panel panel-body" aria-labelledby="tx-title">
    <div className="mb-5"><h2 id="tx-title" className="section-title">Nouvelle transaction</h2>
      <p className="mt-1 text-sm text-slate-500">Enregistrer un dépôt ou un retrait sur un compte.</p></div>
    <form onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="field-label">Compte concerné</span>
          <select required className="field" value={selected?.id || ''} onChange={e => setCompteId(e.target.value)}>
            <option value="">{loadingComptes ? 'Chargement des comptes…' : 'Sélectionner un compte'}</option>
            {comptes.map(c => <option key={c.id} value={c.id}>Compte n°{c.id} · {compteLabel(c.type)} · {euros(c.solde)}</option>)}
          </select>
        </label>
        <label><span className="field-label">Type de transaction</span><select className="field" value={type} onChange={e => setType(e.target.value)}><option value="DEPOT">Dépôt</option><option value="RETRAIT">Retrait</option></select></label>
        <label><span className="field-label">Montant (€)</span><input className="field" type="number" min="0.01" step="0.01" required value={montant} onChange={e => setMontant(e.target.value)} placeholder="0,00" /></label>
        <label className="sm:col-span-2"><span className="field-label">Date de transaction</span><input className="field" type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
      </div>
      <button className="btn-primary mt-5 w-full" type="submit" disabled={loading || !comptes.length}>{loading ? 'Enregistrement…' : 'Enregistrer la transaction'}</button>
    </form>
    <Feedback error={error || comptesError?.message} success={success} />
  </section>;
}
