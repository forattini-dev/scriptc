// tuiuiu's Router keeps a [getter, setter] signal tuple in a class field;
// JavaScript inference reduces it to the setter's type, so the getter's
// result must still reach the condition.
import { createSignal } from './signal.mjs';
export class Router {
  _isNavigating = createSignal(false);
  get isNavigating () { return this._isNavigating[0](); }
  async navigate (path) {
    if (this._isNavigating[0]()) {
      return { success: false, error: 'Navigation already in progress' };
    }
    this._isNavigating[1](true);
    try {
      return { success: true, path };
    } finally {
      this._isNavigating[1](false);
    }
  }
}
