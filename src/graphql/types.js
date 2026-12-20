export const TypeCompte = Object.freeze({ COURANT: 'COURANT', EPARGNE: 'EPARGNE' });
export const TypeTransaction = Object.freeze({ DEPOT: 'DEPOT', RETRAIT: 'RETRAIT' });
export const compteLabel = type => type === TypeCompte.EPARGNE ? 'Épargne' : 'Courant';
export const transactionLabel = type => type === TypeTransaction.DEPOT ? 'Dépôt' : 'Retrait';
