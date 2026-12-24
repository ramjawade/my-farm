import { ExpenseCategory } from '../activity/activity.models';
import { ResolvedEntry } from '../../core/api/chat-entry.service';
import { ChatQuickReply } from './chat-bot.models';
import { isSaleEntry, saleNumbersOf } from './chat-sale';

/**
 * Fields the chat can ask the farmer to clarify. `land`/`crop`/`expenseCategory`
 * come from the backend's `dropped` list (#242); `date` is a client-side check
 * since the backend never rejects or reports a date.
 */
export type ClarifyField =
  'land' | 'crop' | 'expenseCategory' | 'date' | 'saleQuantity' | 'saleRate';

/** Priority order: ask about one field at a time, most useful first. */
const CLARIFY_ORDER: ClarifyField[] = ['land', 'crop', 'expenseCategory', 'date'];

/**
 * A sale cannot be saved without a crop, a quantity with a unit and a rate or total, so those are
 * asked first. Land is not asked: the crop fixes it.
 */
const SALE_CLARIFY_ORDER: ClarifyField[] = [
  'crop',
  'saleQuantity',
  'saleRate',
  'expenseCategory',
  'date',
];

/** The two questions that take a typed answer rather than a chip. */
export function isSaleField(field: ClarifyField): boolean {
  return field === 'saleQuantity' || field === 'saleRate';
}

const DROPPED_FIELD_NAME: Record<'land' | 'crop' | 'expenseCategory', string> = {
  land: 'land',
  crop: 'crop',
  expenseCategory: 'expense_category',
};

/** The 10 categories `/activities/parse` and the manual form both recognise. */
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Machine Rent',
  'Labour',
  'Seeds',
  'Fertilizer',
  'Pesticide',
  'Transport',
  'Water',
  'Equipment',
  'Fuel',
  'Other',
];

/**
 * After this many asks on the same field, offer the manual form instead of asking again.
 * One: the bot never asks the same question twice (24 Dec 2026, "Which crop?" loop).
 */
export const MAX_CLARIFY_ROUNDS = 1;

export type RoundCounts = Partial<Record<ClarifyField, number>>;

export interface ClarifySource {
  lands: { id: number; name: string }[];
  /** `landId` lets two crops with one name be told apart by the land they grow on. */
  crops: { id: number; name: string; landId?: number }[];
}

/** Choices the farmer made by tapping a chip. They hold until the farmer types something else. */
export interface PinnedChoices {
  cropId?: number;
  landId?: number;
}

export interface ReadyDecision {
  kind: 'ready';
  entry: ResolvedEntry;
}

export interface ClarifyDecision {
  kind: 'clarify';
  field: ClarifyField;
  options: ChatQuickReply[];
}

export interface EscapeDecision {
  kind: 'escape';
  field: ClarifyField;
  entry: ResolvedEntry;
}

export type Decision = ReadyDecision | ClarifyDecision | EscapeDecision;

export interface DecisionResult {
  decision: Decision;
  rounds: RoundCounts;
}

function isMissing(entry: ResolvedEntry, field: ClarifyField): boolean {
  if (field === 'date') return !entry.date;
  if (field === 'saleQuantity') {
    const { quantity } = saleNumbersOf(entry);
    return quantity === null || !entry.sale_unit?.trim();
  }
  if (field === 'saleRate') {
    const { rate, amount } = saleNumbersOf(entry);
    return rate === null && amount === null;
  }
  // A sale needs its crop even when nothing was named; other entries only ask when a name failed.
  if (field === 'crop' && isSaleEntry(entry) && entry.crop_id === null) return true;
  const droppedName = DROPPED_FIELD_NAME[field];
  return entry.dropped.some((d) => d.field === droppedName);
}

function norm(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

/** The crops a dropped crop name could mean: the ones with that name, else all of them. */
function cropCandidates(entry: ResolvedEntry, source: ClarifySource): ClarifySource['crops'] {
  const said = entry.dropped.find((d) => d.field === 'crop')?.value;
  const named = source.crops.filter((c) => norm(c.name) === norm(said));
  return named.length > 1 ? named : source.crops;
}

/**
 * Crop chips, each one telling its crop apart: "Cotton · Ram1" when two crops share a name,
 * so the farmer can see which is which and the tap names exactly one crop.
 */
export function cropOptions(
  crops: ClarifySource['crops'],
  lands: ClarifySource['lands'],
): ChatQuickReply[] {
  const landName = new Map(lands.map((l) => [l.id, l.name]));
  const labels = crops.map((c) => {
    const shared = crops.filter((o) => norm(o.name) === norm(c.name)).length > 1;
    const land = c.landId !== undefined ? landName.get(c.landId) : undefined;
    return shared && land ? `${c.name} · ${land}` : c.name;
  });
  return crops.map((c, i) => {
    const same = labels.filter((l) => l === labels[i]).length > 1;
    const nth = labels.slice(0, i + 1).filter((l) => l === labels[i]).length;
    return { label: same ? `${labels[i]} (${nth})` : labels[i], value: String(c.id) };
  });
}

/**
 * Apply what the farmer already settled to a fresh parse, so a re-parse can never bring a
 * question back:
 * - a crop or land picked from a chip replaces whatever the parse made of the text;
 * - a crop name shared by several crops is settled by the land, when only one grows there.
 */
export function applyChoices(
  entry: ResolvedEntry,
  pins: PinnedChoices,
  source: ClarifySource,
): ResolvedEntry {
  let next: ResolvedEntry = { ...entry, dropped: [...entry.dropped] };

  if (pins.landId !== undefined) {
    const land = source.lands.find((l) => l.id === pins.landId);
    if (land) {
      next = {
        ...next,
        land_id: land.id,
        land: land.name,
        dropped: next.dropped.filter((d) => d.field !== 'land'),
      };
    }
  }

  let cropId = pins.cropId;
  if (cropId === undefined && next.crop_id === null && next.land_id !== null) {
    const said = next.dropped.find((d) => d.field === 'crop')?.value;
    const onLand = source.crops.filter(
      (c) => norm(c.name) === norm(said) && c.landId === next.land_id,
    );
    if (said && onLand.length === 1) cropId = onLand[0].id;
  }

  if (cropId !== undefined) {
    const crop = source.crops.find((c) => c.id === cropId);
    if (crop) {
      next = {
        ...next,
        crop_id: crop.id,
        crop: crop.name,
        dropped: next.dropped.filter((d) => d.field !== 'crop'),
      };
      const land =
        crop.landId !== undefined ? source.lands.find((l) => l.id === crop.landId) : undefined;
      if (next.land_id === null && land) {
        next = {
          ...next,
          land_id: land.id,
          land: land.name,
          dropped: next.dropped.filter((d) => d.field !== 'land'),
        };
      }
    }
  }
  return next;
}

/**
 * Let go of the pins that a newer typed message overrules. `parsed` is the parse that includes the
 * message and `previous` the one before it: a crop or land counts as a correction only when it is
 * in neither the tap nor the earlier parse, so a repeated misreading never undoes a tap.
 */
export function releaseCorrectedPins(
  pins: PinnedChoices,
  parsed: ResolvedEntry,
  previous: ResolvedEntry,
  source: ClarifySource,
): PinnedChoices {
  const next = { ...pins };
  const newLand = parsed.land_id !== null && parsed.land_id !== previous.land_id;
  if (newLand && next.landId !== parsed.land_id) delete next.landId;

  const crop = source.crops.find((c) => c.id === next.cropId);
  if (!crop) return next;
  // A crop name the backend could not settle (it grows on several lands) is still a correction.
  const said = norm(parsed.dropped.find((d) => d.field === 'crop')?.value);
  const saidBefore = norm(previous.dropped.find((d) => d.field === 'crop')?.value);
  const otherName =
    said !== saidBefore &&
    said !== norm(crop.name) &&
    source.crops.some((c) => norm(c.name) === said);
  const otherCrop =
    parsed.crop_id !== null && parsed.crop_id !== crop.id && parsed.crop_id !== previous.crop_id;
  const otherLand = newLand && crop.landId !== undefined && crop.landId !== parsed.land_id;
  if (otherName || otherCrop || otherLand) delete next.cropId;
  return next;
}

/** The one chip a typed answer names, or null when it names none or several. */
export function matchTypedAnswer(text: string, options: ChatQuickReply[]): ChatQuickReply | null {
  const typed = norm(text.replace(/[.!?।]+$/u, ''));
  if (!typed) return null;
  const exact = options.filter((o) => norm(o.label) === typed);
  if (exact.length === 1) return exact[0];
  // "Cotton" for the chips "Cotton" and "Soybean" (but not for two cottons).
  const byName = options.filter((o) => norm(o.label.split(' · ')[0]) === typed);
  return byName.length === 1 ? byName[0] : null;
}

function optionsFor(
  field: ClarifyField,
  source: ClarifySource,
  entry: ResolvedEntry,
): ChatQuickReply[] {
  switch (field) {
    case 'land':
      return source.lands.map((l) => ({ label: l.name, value: String(l.id) }));
    case 'crop':
      return cropOptions(cropCandidates(entry, source), source.lands);
    case 'expenseCategory':
      return EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c }));
    case 'saleQuantity':
    case 'saleRate':
      return []; // typed answers
    case 'date':
      return [
        { label: 'Today', value: new Date().toISOString().slice(0, 10) },
        { label: 'Yesterday', value: new Date(Date.now() - 86_400_000).toISOString().slice(0, 10) },
      ];
  }
}

/**
 * Decide what the bot does next, given the latest parse and how many times
 * each field has already been asked about. Pure — no HTTP, no Angular, no
 * DOM — so this is the layer #258 asked to be covered by unit tests
 * independent of any component.
 */
export function decideNextStep(
  entry: ResolvedEntry,
  rounds: RoundCounts,
  source: ClarifySource,
): DecisionResult {
  const order = isSaleEntry(entry) ? SALE_CLARIFY_ORDER : CLARIFY_ORDER;
  const field = order.find((f) => isMissing(entry, f));

  if (!field) {
    return { decision: { kind: 'ready', entry }, rounds };
  }

  const nextRounds: RoundCounts = { ...rounds, [field]: (rounds[field] ?? 0) + 1 };

  if (nextRounds[field]! > MAX_CLARIFY_ROUNDS) {
    return { decision: { kind: 'escape', field, entry }, rounds: nextRounds };
  }

  return {
    decision: { kind: 'clarify', field, options: optionsFor(field, source, entry) },
    rounds: nextRounds,
  };
}

/** The sentence appended to the accumulated text when a chip is tapped. */
export function correctionSentence(field: ClarifyField, chosenLabel: string): string {
  switch (field) {
    case 'land':
      return `Land: ${chosenLabel}.`;
    case 'crop':
      return `Crop: ${chosenLabel}.`;
    case 'expenseCategory':
      return `Expense category: ${chosenLabel}.`;
    case 'date':
      return `Date: ${chosenLabel}.`;
    case 'saleQuantity':
      return `Sale quantity and unit: ${chosenLabel}.`;
    case 'saleRate':
      return `Sale rate or total: ${chosenLabel}.`;
  }
}
