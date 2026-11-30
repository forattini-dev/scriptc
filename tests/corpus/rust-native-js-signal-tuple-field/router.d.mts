export declare class Router {
  private _isNavigating;
  get isNavigating(): boolean;
  navigate(path: string): Promise<{ success: boolean; error?: string; path?: string }>;
}
