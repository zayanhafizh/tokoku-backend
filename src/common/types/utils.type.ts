export type FlattenObjectKeys<
  T extends Record<string, unknown>,
  Key = keyof T,
> = Key extends string
  ? Extract<T[Key], object> extends Record<string, unknown>
    ? `${Key}.${FlattenObjectKeys<Extract<T[Key], object>>}`
    : `${Key}`
  : never;

export type FlattenObject<T extends Record<string, unknown>> = Partial<{
  [Key in FlattenObjectKeys<T>]: any;
}>;

export type BooleanValue<T> = {
  [Key in keyof T]: object extends T[Key]
    ? Exclude<T[Key], object> extends never
      ? BooleanValue<T[Key]>
      : Extract<BooleanValue<T[Key]>, object> | boolean
    : boolean;
};

export type StringValue<T> = {
  [Key in keyof T]: object extends T[Key]
    ? Exclude<T[Key], object> extends never
      ? BooleanValue<T[Key]>
      : Extract<BooleanValue<T[Key]>, object> | string
    : string;
};
