import { useState } from 'react';
import { useApolloClient, useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';
import { TypeCompte } from '../graphql/types';
import { today, moneyValue, euros } from '../format';
import { Feedback } from './Feedback';

export default function CreateCompte() {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState(TypeCompte.COURANT);
  const [dateCreation, setDateCreation] = useState(today);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saveCompte, { loading }] = useMutation(SAVE_COMPTE);
  const client = useApolloClient();
  const submit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    const amount = moneyValue(solde, 0);
    if (amount === null || !dateCreation) { setError('Saisissez un solde positif ou nul (2 décimales maximum) et une date.'); return; }
    try {
      const { data } = await saveCompte({ variables: { compte: { solde: amount, dateCreation, type } } });
      setSuccess(`Compte n°${data.saveCompte.id} créé avec un solde de ${euros(data.saveCompte.solde)}.`);
      setSolde(''); setType(TypeCompte.COURANT); setDateCreation(today());
      await client.refetchQueries({ include: 'active' });
    } catch (err) { setError(err.message); }
  };
  return <section className="panel panel-body" aria-labelledby="create-title">
    <div className="mb-5">
      <h2 className="section-title" id="create-title">Nouveau compte</h2>
      <p className="mt-1 text-sm text-slate-500">Créer un compte bancaire avec un solde initial.</p>
    </div>
    <form onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="field-label">Solde initial (€)</span><input className="field" type="number" min="0" step="0.01" required value={solde} onChange={e => setSolde(e.target.value)} placeholder="0,00" /></label>
        <label><span className="field-label">Type de compte</span><select className="field" value={type} onChange={e => setType(e.target.value)}><option value="COURANT">Courant</option><option value="EPARGNE">Épargne</option></select></label>
        <label className="sm:col-span-2"><span className="field-label">Date de création</span><input className="field" type="date" required value={dateCreation} onChange={e => setDateCreation(e.target.value)} /></label>
      </div>
      <button className="btn-primary mt-5 w-full" disabled={loading} type="submit">{loading ? 'Création…' : '+ Créer le compte'}</button>
    </form>
    <Feedback error={error} success={success} />
  </section>;
}
