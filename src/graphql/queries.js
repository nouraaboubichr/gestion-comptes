import { gql } from '@apollo/client';

const COMPTE_FIELDS = gql`fragment CompteFields on Compte { id solde dateCreation type }`;
const TRANSACTION_FIELDS = gql`
  fragment TransactionFields on Transaction {
    id type montant date
    compte { ...CompteFields }
  }
  ${COMPTE_FIELDS}
`;
export const GET_ALL_COMPTES = gql`
  query GetAllComptes { allComptes { ...CompteFields } }
  ${COMPTE_FIELDS}
`;
export const GET_COMPTE_BY_ID = gql`
  query GetCompteById($id: ID!) { compteById(id: $id) { ...CompteFields } }
  ${COMPTE_FIELDS}
`;
export const GET_COMPTE_BY_TYPE = gql`
  query GetCompteByType($type: TypeCompte!) { findCompteByType(type: $type) { ...CompteFields } }
  ${COMPTE_FIELDS}
`;
export const GET_TOTAL_SOLDE = gql`
  query GetTotalSolde { totalSolde { count sum average } }
`;
export const GET_COMPTE_TRANSACTIONS = gql`
  query GetCompteTransactions($id: ID!) { compteTransactions(id: $id) { ...TransactionFields } }
  ${TRANSACTION_FIELDS}
`;
export const GET_ALL_TRANSACTIONS = gql`
  query GetAllTransactions { allTransactions { ...TransactionFields } }
  ${TRANSACTION_FIELDS}
`;
export const GET_TRANSACTION_STATS = gql`
  query GetTransactionStats { transactionStats { count sumDepots sumRetraits } }
`;
