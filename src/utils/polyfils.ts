import { Buffer } from 'buffer';

// @ts-ignore
window.global = window.global ?? window;
// @ts-ignore
window.Buffer = window.Buffer ?? Buffer;
// @ts-ignore
window.process = window.process ?? { env: {} }; // Some libs also need process

export {};
