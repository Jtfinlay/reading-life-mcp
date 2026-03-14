const SENTRY_BASE = "https://sentry-read.svc.overdrive.com";
const THUNDER_BASE = "https://thunder.api.overdrive.com/v2";

export interface LibbyLoan {
  id: string;
  title: string;
  author: string;
  format: string;
  expireDate?: string;
  coverUrl?: string;
}

export interface LibbyHold {
  id: string;
  title: string;
  author: string;
  format: string;
  estimatedWaitDays?: number;
  holdListPosition?: number;
  ownedCopies?: number;
  coverUrl?: string;
}

export interface LibbySearchResult {
  id: string;
  title: string;
  author: string;
  formats: string[];
  coverUrl?: string;
  publishDate?: string;
}

export interface LibbyAvailability {
  id: string;
  title: string;
  availableCopies: number;
  ownedCopies: number;
  holdsCount: number;
  estimatedWaitDays?: number;
  isAvailable: boolean;
}

function extractCover(item: Record<string, unknown>): string | undefined {
  const covers = item.covers as Record<string, { href?: string }> | undefined;
  if (!covers) return undefined;
  return covers["cover300Wide"]?.href ?? covers["cover150Wide"]?.href;
}

export class LibbyClient {
  constructor(
    private token: string,
    private libraryKey?: string,
  ) {}

  private async sentryGet<T>(path: string): Promise<T> {
    const res = await fetch(`${SENTRY_BASE}${path}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) throw new Error(`Libby Sentry ${path}: ${res.status} ${res.statusText}`);
    return res.json() as Promise<T>;
  }

  private async thunderGet<T>(path: string): Promise<T> {
    const sep = path.includes("?") ? "&" : "?";
    const res = await fetch(`${THUNDER_BASE}${path}${sep}x-client-id=dewey`);
    if (!res.ok) throw new Error(`Libby Thunder ${path}: ${res.status} ${res.statusText}`);
    return res.json() as Promise<T>;
  }

  async getLoans(): Promise<LibbyLoan[]> {
    const sync = await this.sentryGet<Record<string, unknown>>("/chip/sync");
    const loans = (sync.loans ?? []) as Record<string, unknown>[];
    return loans.map((l) => ({
      id: String(l.id),
      title: String(l.title ?? ""),
      author: String(l.firstCreatorName ?? l.author ?? ""),
      format: String(l.type?.toString() ?? "unknown"),
      expireDate: l.expireDate ? String(l.expireDate) : undefined,
      coverUrl: extractCover(l),
    }));
  }

  async getHolds(): Promise<LibbyHold[]> {
    const sync = await this.sentryGet<Record<string, unknown>>("/chip/sync");
    const holds = (sync.holds ?? []) as Record<string, unknown>[];
    return holds.map((h) => ({
      id: String(h.id),
      title: String(h.title ?? ""),
      author: String(h.firstCreatorName ?? h.author ?? ""),
      format: String(h.type?.toString() ?? "unknown"),
      estimatedWaitDays: h.estimatedWaitDays as number | undefined,
      holdListPosition: h.holdListPosition as number | undefined,
      ownedCopies: h.ownedCopies as number | undefined,
      coverUrl: extractCover(h),
    }));
  }

  async search(query: string): Promise<LibbySearchResult[]> {
    if (!this.libraryKey) throw new Error("LIBBY_LIBRARY_KEY is required for search");
    const encoded = encodeURIComponent(query);
    const data = await this.thunderGet<Record<string, unknown>>(
      `/libraries/${this.libraryKey}/media?query=${encoded}`,
    );
    const items = (data.items ?? []) as Record<string, unknown>[];
    return items.map((item) => ({
      id: String(item.id),
      title: String(item.title ?? ""),
      author: String(item.firstCreatorName ?? ""),
      formats: Array.isArray(item.formats)
        ? (item.formats as Record<string, unknown>[]).map((f) => String(f.id ?? f.name ?? ""))
        : [],
      coverUrl: extractCover(item),
      publishDate: item.publishDate ? String(item.publishDate) : undefined,
    }));
  }

  async getAvailability(titleId: string): Promise<LibbyAvailability> {
    if (!this.libraryKey) throw new Error("LIBBY_LIBRARY_KEY is required for availability check");
    const data = await this.thunderGet<Record<string, unknown>>(
      `/libraries/${this.libraryKey}/media/${titleId}/availability`,
    );
    return {
      id: titleId,
      title: String(data.title ?? ""),
      availableCopies: Number(data.availableCopies ?? 0),
      ownedCopies: Number(data.ownedCopies ?? 0),
      holdsCount: Number(data.holdsCount ?? 0),
      estimatedWaitDays: data.estimatedWaitDays as number | undefined,
      isAvailable: Number(data.availableCopies ?? 0) > 0,
    };
  }
}
