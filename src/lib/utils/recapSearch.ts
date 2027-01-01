/**
 * Zero-Dependency CourtListener RECAP Federal Docket Search Client (REST API v4).
 * Searches free, public-domain U.S. federal PACER/RECAP dockets directly from the browser
 * so attorneys & researchers can inspect real federal dockets, judges, parties, and dates.
 */

export interface RecapDocketHit {
  docketId: string;
  caseName: string;
  docketNumber: string;
  court: string;
  courtId: string;
  dateFiled?: string;
  dateTerminated?: string;
  assignedTo?: string;
  natureOfSuit?: string;
  url: string;
}

export interface RecapSearchResponse {
  query: string;
  totalCount: number;
  hits: RecapDocketHit[];
  attribution: string;
}

export async function searchCourtListenerRecapDockets(params: {
  query: string;
  court?: string;
  filedAfter?: string;
  limit?: number;
  apiToken?: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<RecapSearchResponse> {
  const q = params.query.trim();
  if (!q) {
    return {
      query: '',
      totalCount: 0,
      hits: [],
      attribution: 'Free Law Project — CourtListener RECAP Federal Docket Archive'
    };
  }
  const fetchFn = params.fetchImpl ?? fetch;
  const sp = new URLSearchParams({
    q,
    type: 'r'
  });
  if (params.court?.trim()) sp.set('court', params.court.trim().toLowerCase());
  if (params.filedAfter?.trim()) sp.set('filed_after', params.filedAfter.trim());

  const url = `https://www.courtlistener.com/api/rest/v4/search/?${sp.toString()}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (params.apiToken?.trim()) {
    headers.Authorization = `Token ${params.apiToken.trim()}`;
  }
  const res = await fetchFn(url, {
    method: 'GET',
    headers,
    signal: params.signal
  });
  if (!res.ok) {
    throw new Error(`CourtListener RECAP API returned HTTP ${res.status}. Try again shortly or open courtlistener.com directly.`);
  }

  const data = (await res.json()) as {
    count?: number;
    results?: Array<{
      docket_id?: number | string;
      caseName?: string;
      docketNumber?: string;
      court?: string;
      court_id?: string;
      dateFiled?: string;
      dateTerminated?: string;
      assignedTo?: string;
      suitNature?: string;
      docket_absolute_url?: string;
      absolute_url?: string;
    }>;
  };

  const limit = Math.max(1, Math.min(20, params.limit ?? 10));
  const hits: RecapDocketHit[] = (data.results ?? []).slice(0, limit).map((r, idx) => {
    const relUrl = r.docket_absolute_url || r.absolute_url || '';
    const fullUrl = relUrl
      ? relUrl.startsWith('http')
        ? relUrl
        : `https://www.courtlistener.com${relUrl}`
      : `https://www.courtlistener.com/?q=${encodeURIComponent(r.caseName || q)}`;
    return {
      docketId: String(r.docket_id ?? `recap-${idx}`),
      caseName: r.caseName || 'Untitled Federal Docket',
      docketNumber: r.docketNumber || '—',
      court: r.court || r.court_id || 'U.S. Federal Court',
      courtId: r.court_id || '',
      dateFiled: r.dateFiled,
      dateTerminated: r.dateTerminated,
      assignedTo: r.assignedTo,
      natureOfSuit: r.suitNature,
      url: fullUrl
    };
  });

  return {
    query: q,
    totalCount: Number(data.count ?? hits.length),
    hits,
    attribution: 'Free Law Project — CourtListener RECAP Federal Docket Archive (Public Domain)'
  };
}
