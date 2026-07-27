import { useEffect, useState } from 'react';

/**
 * Fetches a resource by id, falling back to a local mock entry when the
 * request fails.
 */
export const useResource = ({ id, fetcher, fallbackItems, resourceName }) => {
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchResource = async () => {
      try {
        const response = await fetcher(id);
        if (!cancelled) setResource(response.data);
      } catch (error) {
        console.error(`Error fetching ${resourceName}:`, error);
        if (!cancelled) setResource(fallbackItems.find((item) => item.id === id));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchResource();

    return () => {
      cancelled = true;
    };
  }, [id, fetcher, fallbackItems, resourceName]);

  return { resource, loading };
};
