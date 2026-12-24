import { ResolvedEntry } from '../../core/api/chat-entry.service';
import {
  ClarifySource,
  EXPENSE_CATEGORIES,
  MAX_CLARIFY_ROUNDS,
  applyChoices,
  correctionSentence,
  cropOptions,
  decideNextStep,
  matchTypedAnswer,
} from './chat-decision';

function entry(overrides: Partial<ResolvedEntry> = {}): ResolvedEntry {
  return {
    transcript: '100 rs fertilizer',
    activity_type_id: 1,
    activity_type: 'Fertilizer Application',
    date: '2026-09-20',
    crop_id: 1,
    crop: 'Wheat',
    land_id: 1,
    land: 'North Plot',
    notes: null,
    expenses: [],
    dropped: [],
    ...overrides,
  };
}

const source: ClarifySource = {
  lands: [
    { id: 1, name: 'North Plot' },
    { id: 2, name: 'South Plot' },
  ],
  crops: [{ id: 1, name: 'Wheat' }],
};

describe('decideNextStep', () => {
  it('is ready when nothing is dropped and a date is present', () => {
    const { decision } = decideNextStep(entry(), {}, source);
    expect(decision.kind).toBe('ready');
  });

  it("asks for land first when land is dropped, with chips from the farmer's own lands", () => {
    const withDroppedLand = entry({
      land: null,
      land_id: null,
      dropped: [{ field: 'land', value: 'north plt', reason: 'not_found' }],
    });

    const { decision, rounds } = decideNextStep(withDroppedLand, {}, source);

    expect(decision.kind).toBe('clarify');
    if (decision.kind === 'clarify') {
      expect(decision.field).toBe('land');
      expect(decision.options).toEqual([
        { label: 'North Plot', value: '1' },
        { label: 'South Plot', value: '2' },
      ]);
    }
    expect(rounds.land).toBe(1);
  });

  it('asks for a missing date only after land/crop/category all resolve', () => {
    const { decision } = decideNextStep(entry({ date: null }), {}, source);
    expect(decision.kind).toBe('clarify');
    if (decision.kind === 'clarify') {
      expect(decision.field).toBe('date');
      expect(decision.options.map((o) => o.label)).toEqual(['Today', 'Yesterday']);
    }
  });

  it('offers all 10 known categories when an expense category is dropped', () => {
    const withDroppedCategory = entry({
      expenses: [
        {
          expense_category_id: null,
          category: 'weird stuff',
          quantity: null,
          unit: null,
          rate: null,
          amount: '100',
          remarks: null,
        },
      ],
      dropped: [{ field: 'expense_category', value: 'weird stuff', reason: 'not_found' }],
    });

    const { decision } = decideNextStep(withDroppedCategory, {}, source);
    expect(decision.kind).toBe('clarify');
    if (decision.kind === 'clarify') {
      expect(decision.field).toBe('expenseCategory');
      expect(decision.options.length).toBe(EXPENSE_CATEGORIES.length);
      expect(decision.options.map((o) => o.value)).toEqual(EXPENSE_CATEGORIES);
    }
  });

  it('escalates to the manual-form escape hatch after MAX_CLARIFY_ROUNDS failed rounds on the same field', () => {
    const stillDropped = entry({
      land: null,
      land_id: null,
      dropped: [{ field: 'land', value: 'somewhere', reason: 'not_found' }],
    });

    let rounds = {};
    let decision;
    for (let i = 0; i <= MAX_CLARIFY_ROUNDS; i++) {
      ({ decision, rounds } = decideNextStep(stillDropped, rounds, source));
    }

    expect(decision!.kind).toBe('escape');
    if (decision!.kind === 'escape') {
      expect(decision!.field).toBe('land');
      expect(decision!.entry).toBe(stillDropped);
    }
  });

  it('never asks the same question twice: the second time it offers the manual form', () => {
    const stillDropped = entry({
      land: null,
      land_id: null,
      dropped: [{ field: 'land', value: 'somewhere', reason: 'not_found' }],
    });

    const first = decideNextStep(stillDropped, {}, source);
    expect(first.decision.kind).toBe('clarify');

    const second = decideNextStep(stillDropped, first.rounds, source);
    expect(second.decision.kind).toBe('escape');
  });

  it('tracks round counts independently per field', () => {
    const droppedLandThenCrop = entry({
      land: null,
      land_id: null,
      dropped: [{ field: 'land', value: 'x', reason: 'not_found' }],
    });
    const { rounds } = decideNextStep(droppedLandThenCrop, { crop: 2 }, source);
    expect(rounds).toEqual({ crop: 2, land: 1 });
  });
});

describe('correctionSentence', () => {
  it("builds a sentence per field naming the farmer's choice", () => {
    expect(correctionSentence('land', 'North Plot')).toBe('Land: North Plot.');
    expect(correctionSentence('crop', 'Wheat')).toBe('Crop: Wheat.');
    expect(correctionSentence('expenseCategory', 'Fertilizer')).toBe(
      'Expense category: Fertilizer.',
    );
    expect(correctionSentence('date', 'Today')).toBe('Date: Today.');
  });

  it('labels the two sale answers', () => {
    expect(correctionSentence('saleQuantity', '5 crates')).toBe(
      'Sale quantity and unit: 5 crates.',
    );
    expect(correctionSentence('saleRate', '1000')).toBe('Sale rate or total: 1000.');
  });
});

describe('decideNextStep for a Sale', () => {
  function sale(overrides: Partial<ResolvedEntry> = {}): ResolvedEntry {
    return entry({
      activity_type_id: 9,
      activity_type: 'Sale',
      sale_quantity: '12',
      sale_unit: 'crates',
      sale_rate: '1250',
      ...overrides,
    });
  }

  const asked = (e: ResolvedEntry, rounds = {}) => {
    const { decision } = decideNextStep(e, rounds, source);
    return decision.kind === 'clarify' || decision.kind === 'escape' ? decision.field : 'ready';
  };

  it('is ready when the crop, quantity, unit and rate are known', () => {
    expect(asked(sale())).toBe('ready');
  });

  it('is ready with a stated total instead of a rate', () => {
    expect(asked(sale({ sale_rate: null, sale_amount: '15000' }))).toBe('ready');
  });

  it('asks the crop first, even when nothing was dropped, with the farmer’s crops as chips', () => {
    const { decision } = decideNextStep(
      sale({ crop_id: null, crop: null, sale_quantity: null, sale_unit: null }),
      {},
      source,
    );
    expect(decision).toEqual({
      kind: 'clarify',
      field: 'crop',
      options: [{ label: 'Wheat', value: '1' }],
    });
  });

  it('asks for the quantity when it is missing', () => {
    expect(asked(sale({ sale_quantity: null }))).toBe('saleQuantity');
  });

  it('asks for the quantity when only the unit is missing', () => {
    expect(asked(sale({ sale_unit: null }))).toBe('saleQuantity');
    expect(asked(sale({ sale_unit: '  ' }))).toBe('saleQuantity');
  });

  it('asks for the rate or total when neither was said, with no chips', () => {
    const { decision } = decideNextStep(sale({ sale_rate: null }), {}, source);
    expect(decision).toEqual({ kind: 'clarify', field: 'saleRate', options: [] });
  });

  it('treats zero or negative numbers as not said', () => {
    expect(asked(sale({ sale_quantity: '0' }))).toBe('saleQuantity');
    expect(asked(sale({ sale_rate: '-5' }))).toBe('saleRate');
  });

  it('asks in order: crop, quantity, rate or total, then date', () => {
    const bare = sale({
      crop_id: null,
      sale_quantity: null,
      sale_unit: null,
      sale_rate: null,
      date: null,
    });
    expect(asked(bare)).toBe('crop');
    expect(asked({ ...bare, crop_id: 1 })).toBe('saleQuantity');
    expect(asked({ ...bare, crop_id: 1, sale_quantity: '5', sale_unit: 'kg' })).toBe('saleRate');
    expect(
      asked({ ...bare, crop_id: 1, sale_quantity: '5', sale_unit: 'kg', sale_rate: '10' }),
    ).toBe('date');
  });

  it('does not ask for land on a sale', () => {
    const droppedLand = sale({
      land_id: null,
      land: null,
      dropped: [{ field: 'land', value: 'north plt', reason: 'not_found' }],
    });
    expect(asked(droppedLand)).toBe('ready');
  });

  it('escapes to the form instead of asking the same sale question again', () => {
    const missing = sale({ sale_quantity: null });
    expect(asked(missing, { saleQuantity: MAX_CLARIFY_ROUNDS })).toBe('saleQuantity');
    const { decision } = decideNextStep(missing, { saleQuantity: MAX_CLARIFY_ROUNDS }, source);
    expect(decision.kind).toBe('escape');
  });

  it('never asks a sale question for another activity type', () => {
    const other = entry({ sale_quantity: null, sale_unit: null, sale_rate: null });
    expect(asked(other)).toBe('ready');
    expect(asked(entry({ crop_id: null, crop: null }))).toBe('ready');
  });
});

describe('two crops with one name (the "Which crop?" loop, 24 Dec 2026)', () => {
  const farm: ClarifySource = {
    lands: [
      { id: 20, name: 'Ram1' },
      { id: 21, name: 'Ram2' },
    ],
    crops: [
      { id: 30, name: 'Cotton', landId: 20 },
      { id: 31, name: 'Cotton', landId: 21 },
      { id: 32, name: 'Soybean', landId: 20 },
    ],
  };
  const ambiguousCotton = (overrides: Partial<ResolvedEntry> = {}): ResolvedEntry =>
    entry({
      crop: null,
      crop_id: null,
      land: null,
      land_id: null,
      dropped: [{ field: 'crop', value: 'Cotton', reason: 'ambiguous' }],
      ...overrides,
    });

  it('offers only the cottons, each named with its land', () => {
    const { decision } = decideNextStep(ambiguousCotton(), {}, farm);
    expect(decision.kind).toBe('clarify');
    if (decision.kind === 'clarify') {
      expect(decision.options).toEqual([
        { label: 'Cotton · Ram1', value: '30' },
        { label: 'Cotton · Ram2', value: '31' },
      ]);
    }
  });

  it('numbers two crops that share a name and a land, so no two chips read the same', () => {
    const options = cropOptions(
      [
        { id: 30, name: 'Cotton', landId: 20 },
        { id: 33, name: 'Cotton', landId: 20 },
      ],
      farm.lands,
    );
    expect(options.map((o) => o.label)).toEqual(['Cotton · Ram1 (1)', 'Cotton · Ram1 (2)']);
  });

  it('settles the crop from the land named in the same message, without asking', () => {
    const settled = applyChoices(ambiguousCotton({ land: 'Ram1', land_id: 20 }), {}, farm);
    expect(settled.crop_id).toBe(30);
    expect(settled.dropped).toEqual([]);
    expect(decideNextStep(settled, {}, farm).decision.kind).toBe('ready');
  });

  it('keeps a crop picked by chip through a re-parse that is still ambiguous, and fills its land', () => {
    const settled = applyChoices(ambiguousCotton(), { cropId: 31 }, farm);
    expect([settled.crop_id, settled.land_id, settled.land]).toEqual([31, 21, 'Ram2']);
    expect(settled.dropped).toEqual([]);
  });

  it('keeps a land picked by chip, and lets it settle the crop', () => {
    const settled = applyChoices(
      ambiguousCotton({
        dropped: [
          { field: 'land', value: 'ram 2', reason: 'not_found' },
          { field: 'crop', value: 'Cotton', reason: 'ambiguous' },
        ],
      }),
      { landId: 21 },
      farm,
    );
    expect([settled.land_id, settled.crop_id, settled.dropped.length]).toEqual([21, 31, 0]);
  });

  it('does not override a crop the parse resolved on its own', () => {
    const settled = applyChoices(entry({ crop_id: 32, crop: 'Soybean' }), {}, farm);
    expect(settled.crop_id).toBe(32);
  });

  it('reads a typed answer as the one chip it names, and nothing when it names several', () => {
    const options = [
      { label: 'Cotton · Ram1', value: '30' },
      { label: 'Cotton · Ram2', value: '31' },
      { label: 'Soybean', value: '32' },
    ];
    expect(matchTypedAnswer('cotton · ram2', options)?.value).toBe('31');
    expect(matchTypedAnswer('Soybean.', options)?.value).toBe('32');
    expect(matchTypedAnswer('Cotton', options)).toBeNull();
    expect(matchTypedAnswer('कापूस', options)).toBeNull();
  });
});
