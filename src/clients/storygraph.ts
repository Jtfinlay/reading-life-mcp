import * as cheerio from "cheerio";

const BASE = "https://app.thestorygraph.com";

export interface StorygraphBook {
  title: string;
  author: string;
  url: string;
}

export class StorygraphClient {
  constructor(
    private cookie: string,
    private username: string,
  ) {}

  private async fetchPage(path: string, auth = true): Promise<cheerio.CheerioAPI> {
    const headers: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (compatible; reading-life-mcp/1.0)",
    };
    if (auth) {
      headers["Cookie"] = `remember_user_token=${this.cookie}`;
    }
    const res = await fetch(`${BASE}${path}`, { headers });
    if (!res.ok) throw new Error(`StoryGraph ${path}: ${res.status} ${res.statusText}`);
    const html = await res.text();
    return cheerio.load(html);
  }

  private parseBooks($: cheerio.CheerioAPI): StorygraphBook[] {
    const books: StorygraphBook[] = [];
    $(".book-title-author-and-series").each((_, el) => {
      const $el = $(el);
      const titleLink = $el.find("a").first();
      const title = titleLink.text().trim();
      const href = titleLink.attr("href") ?? "";
      const author = $el.find("p.author-name, .book-author, a[href*='/authors/']").first().text().trim();
      if (title) {
        books.push({
          title,
          author: author || "Unknown",
          url: href.startsWith("http") ? href : `${BASE}${href}`,
        });
      }
    });
    return books;
  }

  async getCurrentlyReading(): Promise<StorygraphBook[]> {
    const $ = await this.fetchPage(`/currently-reading/${this.username}`);
    return this.parseBooks($);
  }

  async getTBR(): Promise<StorygraphBook[]> {
    const $ = await this.fetchPage(`/to-read/${this.username}`);
    return this.parseBooks($);
  }

  async getBooksRead(): Promise<StorygraphBook[]> {
    const $ = await this.fetchPage(`/books-read/${this.username}`);
    return this.parseBooks($);
  }

  async search(query: string): Promise<StorygraphBook[]> {
    const encoded = encodeURIComponent(query);
    const $ = await this.fetchPage(`/browse?search_term=${encoded}`, false);
    return this.parseBooks($);
  }
}
