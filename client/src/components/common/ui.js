// shared tailwind classes so every page looks the same (clean black and white)
export const inputClass =
  "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-black placeholder-gray-400 focus:border-black focus:outline-none disabled:bg-gray-100 disabled:text-gray-500";

const button =
  "inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

export const btnPrimary = `${button} bg-black text-white hover:bg-gray-800`;
export const btnSecondary = `${button} border border-gray-300 bg-white text-black hover:bg-gray-100`;
export const btnDanger = `${button} bg-red-600 text-white hover:bg-red-700`;

export const iconBtn = "rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-black";

export const tableWrap = "overflow-x-auto rounded-lg border border-gray-200";
export const thClass = "px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500";
export const tdClass = "px-4 py-3 align-middle";
