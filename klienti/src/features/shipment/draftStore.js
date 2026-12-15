import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

/**
 * Wizard drafts, saved per user. Never stores identity documents, tax numbers,
 * EORI or uploaded files: those are stripped before saving.
 */
export function sanitizeDraft(values) {
  if (!values) return values
  const strip = (p) => (p ? { ...p, taxNumber: '', eori: '' } : p)
  const parties = values.parties
    ? { ...values.parties, sender: strip(values.parties.sender), receiver: strip(values.parties.receiver), documents: [] }
    : values.parties
  return { ...values, parties, review: { confirmCorrect: false, confirmNoProhibited: false } }
}

export const useDraftStore = create(
  persist(
    (set, get) => ({
      drafts: {},
      saveDraft: (userId, values, step) => set({ drafts: { ...get().drafts, [userId]: { values: sanitizeDraft(values), step, savedAt: new Date().toISOString() } } }),
      getDraft: (userId) => get().drafts[userId] ?? null,
      clearDraft: (userId) => {
        const next = { ...get().drafts }
        delete next[userId]
        set({ drafts: next })
      },
      clearAll: () => set({ drafts: {} }),
    }),
    { name: 'dergesa.drafts', storage: createJSONStorage(() => localStorage), version: 1 },
  ),
)
