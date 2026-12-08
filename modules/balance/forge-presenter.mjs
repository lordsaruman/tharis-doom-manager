import { evaluateForgeDraft } from './forge-adapter.mjs';
export function refreshBasePower(output, draft) {
  const result = evaluateForgeDraft(draft ?? {});
  output.textContent = result.PB === null ? '—' : String(result.PB);
  return result;
}
