import { useState, useEffect, useCallback } from 'react';
import { accountsAPI } from '../services/api';

// Loads the user's accounts (balances included)
export const useAccounts = (enabled = true) => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await accountsAPI.getAll();
      setAccounts(data.accounts || []);
    } catch {
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (enabled) refetch(); }, [enabled, refetch]);

  return { accounts, loading, refetch };
};
