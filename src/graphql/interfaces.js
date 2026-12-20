/**
 * Types JSDoc pour le projet JavaScript (compatibles avec la vérification des IDE).
 * @typedef {'COURANT'|'EPARGNE'} TypeCompte
 * @typedef {'DEPOT'|'RETRAIT'} TypeTransaction
 * @typedef {{id:string,solde:number,dateCreation:string,type:TypeCompte}} Compte
 * @typedef {{id:string,type:TypeTransaction,montant:number,date:string,compte:Compte}} Transaction
 * @typedef {{count:number,sum:number,average:number}} SoldeStats
 * @typedef {{count:number,sumDepots:number,sumRetraits:number}} TransactionStats
 * @typedef {{id?:string,solde:number,dateCreation:string,type:TypeCompte}} CompteRequest
 * @typedef {{type:TypeTransaction,montant:number,date:string,compteId:string}} TransactionRequest
 */
export {};
