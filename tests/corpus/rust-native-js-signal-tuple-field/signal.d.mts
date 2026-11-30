export declare function createSignal<T>(initialValue: T): [() => T, (value: T | ((prev: T) => T)) => void];
