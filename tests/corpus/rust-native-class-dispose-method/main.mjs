// The ACP SDK's handler registration: `[Symbol.dispose]()` delegates to
// dispose(), so `using` and explicit calls unregister once.
class Registration {
  constructor(name, disposeHandler) {
    this.name = name;
    this.active = true;
    this.disposeHandler = disposeHandler;
  }
  dispose() {
    if (!this.active) return;
    this.active = false;
    this.disposeHandler();
  }
  [Symbol.dispose]() {
    this.dispose();
  }
  runIndefinitely() {
    return this;
  }
}
const log = [];
const registration = new Registration('session/update', () => log.push('unregistered'));
console.log(typeof registration[Symbol.dispose], Symbol.dispose in registration);
registration[Symbol.dispose]();
registration[Symbol.dispose]();
console.log(log.join(','), registration.active, registration.runIndefinitely() === registration);
