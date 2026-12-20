export const euros = n => typeof n === 'number'
  ? new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)
  : '—';
export const dateFR = v => v ? v.split('-').reverse().join('/') : '—';
export const today = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
export const moneyValue = (value, min) => {
  if (String(value).trim() === '') return null;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < min || amount > 99999999999999.99 ||
      !/^\d+(\.\d{1,2})?$/.test(String(value))) return null;
  return amount;
};
