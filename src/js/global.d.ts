/// <reference types="../../auto-imports.d.ts" />

import { __adobe_cep__, cep, cep_node } from '@cep/cep-types';

declare module '*.png';
declare module '*.gif';
declare module '*.jpg';
declare module '*.svg';

declare global {
  interface Window {
    cep_node: cep_node;
    cep: cep;
    __adobe_cep__: __adobe_cep__;
    __APP__?: {
      AT_BASE_API: string;
      AT_USERNAME: string;
      AT_PASSWORD: string;
    };
  }
}
