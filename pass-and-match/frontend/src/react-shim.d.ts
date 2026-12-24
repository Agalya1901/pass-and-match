declare module 'react' {
  export type ReactNode =
    | string
    | number
    | boolean
    | null
    | undefined
    | ReactElement
    | Iterable<ReactNode>;

  export interface ReactElement<P = any> {
    type: any;
    props: P;
    key: string | number | null;
  }

  export type FC<P = {}> = (props: P) => ReactElement | null;

  export interface SyntheticEvent<T = Element> {
    currentTarget: EventTarget & T;
    target: EventTarget & T;
    preventDefault(): void;
    stopPropagation(): void;
  }

  export interface FormEvent<T = Element> extends SyntheticEvent<T> {}
  export interface ChangeEvent<T = Element> extends SyntheticEvent<T> {
    target: EventTarget & T;
  }

  export const StrictMode: FC<{ children?: ReactNode }>;

  export function useState<S>(initialState: S | (() => S)): [S, (value: S | ((prev: S) => S)) => void];
  export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
  export function useRef<T>(initialValue: T): { current: T };
}

declare module 'react/jsx-runtime' {
  import type { ChangeEvent, FormEvent, ReactElement } from 'react';
  export function jsx(type: any, props: any, key?: string | number): any;
  export function jsxs(type: any, props: any, key?: string | number): any;
  export const Fragment: unique symbol;

  export namespace JSX {
    type Element = ReactElement;
    interface HTMLProps<T> {
      onChange?: (e: ChangeEvent<T>) => void;
      onSubmit?: (e: FormEvent<T>) => void;
      [key: string]: any;
    }
    interface IntrinsicElements {
      input: HTMLProps<HTMLInputElement>;
      textarea: HTMLProps<HTMLTextAreaElement>;
      form: HTMLProps<HTMLFormElement>;
      [elemName: string]: any;
    }
  }
}

declare module 'react-dom/client' {
  import type { ReactNode } from 'react';
  export interface Root {
    render(children: ReactNode): void;
    unmount(): void;
  }
  export function createRoot(container: Element | DocumentFragment): Root;
}
