export class NextRequest {
  public url: string;
  public method: string;
  public headers: Headers;
  public _body: any;

  constructor(url: string, init?: RequestInit) {
    this.url = url;
    this.method = init?.method || 'GET';
    this.headers = new Headers(init?.headers);
    this._body = init?.body;
  }

  async json() {
    return JSON.parse(this._body);
  }

  get searchParams() {
    return new URL(this.url).searchParams;
  }
}

export class NextResponse {
  public status: number;
  public _body: any;

  constructor(body?: any, init?: ResponseInit) {
    this._body = body;
    this.status = init?.status || 200;
  }

  json() {
    return Promise.resolve(JSON.parse(this._body));
  }

  static json(body: any, init?: ResponseInit) {
    return new NextResponse(JSON.stringify(body), { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } });
  }

  static error() {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}


