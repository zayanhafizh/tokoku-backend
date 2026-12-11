import { Transform } from 'class-transformer';
import { isArray, isString } from 'class-validator';

type ToArrayOptions = {
  transformStringSeparator?: false | string;
  transformSingle?: boolean;
  encloseArray?: false | string;
  transformElements?: (element: any) => any;
};

export const ToArray = (options?: ToArrayOptions) => {
  const defaultOptions: ToArrayOptions = {
    transformStringSeparator: ',',
    transformSingle: true,
    encloseArray: false,
    transformElements: (element) => element,
  };

  options = { ...defaultOptions, ...options };

  const transformFn = Transform(({ value }) => {
    let transformed = value;
    if (options.transformStringSeparator && isString(value))
      transformed = transformed
        .split(options.transformStringSeparator)
        .filter((v) => v);

    if (options.transformStringSeparator && isArray(value)) {
      transformed = [];
      for (const s of value) {
        if (isString(s)) {
          const splitted = s
            .split(options.transformStringSeparator)
            .filter((v) => v);

          transformed.push(...splitted);
        } else {
          transformed.push(s);
        }
      }
    }

    if (transformed.length === 1) transformed = transformed[0];

    if (options.transformSingle && !Array.isArray(transformed))
      transformed = [transformed];

    if (options.encloseArray && isArray(transformed))
      transformed = { [options.encloseArray]: transformed };

    return transformed;
  });
  return (target: any, propertyKey: string) => {
    transformFn(target, propertyKey);
  };
};
