import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';

import { AuthService } from '../../core/auth/auth.service';
import { AskResponse, AssistantApiService } from '../../core/api/assistant-api.service';
import { ChatEntryService, ResolvedEntry } from '../../core/api/chat-entry.service';
import { CropsApiService } from '../../core/api/crops-api.service';
import { LandsApiService } from '../../core/api/lands-api.service';
import { ChatOrchestratorService } from './chat-orchestrator.service';

/**
 * Assistant regression suite: whole conversations, replayed against stubbed
 * backends, for the behaviour farmers rely on. The model is never called here;
 * `projects/backend/scripts/assistant_live_check.py` is the small live check.
 *
 * The rule every scenario also checks: the bot never asks the same question twice.
 */

const LANDS = [
  { id: 20, name: 'Ram1' },
  { id: 21, name: 'Ram2' },
];
const CROPS = [
  { id: 30, name: 'Cotton', fieldId: 20 },
  { id: 31, name: 'Cotton', fieldId: 21 },
  { id: 32, name: 'Soybean', fieldId: 20 },
];

function spray(overrides: Partial<ResolvedEntry> = {}): ResolvedEntry {
  return {
    transcript: 'TEST: आज Ram1 कापसावर फवारणी केली, औषध 450 रुपये',
    activity_type_id: 3,
    activity_type: 'Spraying',
    date: '2026-12-24',
    crop_id: null,
    crop: null,
    land_id: 20,
    land: 'Ram1',
    notes: null,
    expenses: [],
    dropped: [{ field: 'crop', value: 'Cotton', reason: 'ambiguous' }],
    ...overrides,
  };
}

function reply(overrides: Partial<AskResponse> = {}): AskResponse {
  return { intent: 'question', answer: null, needs_clarification: null, ...overrides };
}

describe('Assistant regression suite', () => {
  let service: ChatOrchestratorService;
  let assistant: jasmine.SpyObj<AssistantApiService>;
  let chatEntry: jasmine.SpyObj<ChatEntryService>;

  /** Bot questions, in order; a repeat is the loop this suite exists to catch. */
  const botTexts = (): string[] =>
    service
      .messages()
      .filter((m) => m.role === 'bot')
      .map((m) => m.text);

  function expectNoRepeatedQuestion(): void {
    const questions = botTexts().filter((t) => t.startsWith('chatBot.clarify.'));
    expect(new Set(questions).size)
      .withContext(`asked: ${questions.join(', ')}`)
      .toBe(questions.length);
  }

  beforeEach(() => {
    chatEntry = jasmine.createSpyObj('ChatEntryService', ['parse']);
    assistant = jasmine.createSpyObj('AssistantApiService', [
      'ask',
      'brief',
      'listMessages',
      'appendMessages',
      'clearMessages',
    ]);
    assistant.ask.and.resolveTo(reply({ intent: 'log' }));
    assistant.appendMessages.and.resolveTo([]);
    const lands = jasmine.createSpyObj('LandsApiService', ['getFarms']);
    const crops = jasmine.createSpyObj('CropsApiService', ['getCrops']);
    const auth = jasmine.createSpyObj('AuthService', ['currentUser']);
    lands.getFarms.and.resolveTo(LANDS as never);
    crops.getCrops.and.resolveTo(CROPS as never);
    auth.currentUser.and.returnValue({ id: 7 } as never);

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        ChatOrchestratorService,
        { provide: ChatEntryService, useValue: chatEntry },
        { provide: AssistantApiService, useValue: assistant },
        { provide: LandsApiService, useValue: lands },
        { provide: CropsApiService, useValue: crops },
        { provide: AuthService, useValue: auth },
      ],
    });
    service = TestBed.inject(ChatOrchestratorService);
  });

  afterEach(() => expectNoRepeatedQuestion());

  describe('the crop question (24 Dec 2026 replay)', () => {
    it('goes straight to review when the message names the land the crop grows on', async () => {
      chatEntry.parse.and.resolveTo({ parsed: spray(), model: 'm' });

      await service.sendText('TEST: आज Ram1 कापसावर फवारणी केली, औषध 450 रुपये');

      expect(service.ready()).toBeTrue();
      expect(service.draft()?.crop_id).toBe(30);
      expect(botTexts()).not.toContain('chatBot.clarify.crop');
    });

    it('asks once, names each cotton by its land, and takes the tap even if the re-parse is still unsure', async () => {
      const noLand = spray({ land: null, land_id: null });
      chatEntry.parse.and.resolveTo({ parsed: noLand, model: 'm' });

      await service.sendText('sprayed the cotton, 450 rupees');
      const question = service.messages().at(-1)!;
      expect(question.text).toBe('chatBot.clarify.crop');
      expect(question.chips?.map((c) => c.label)).toEqual(['Cotton · Ram1', 'Cotton · Ram2']);

      await service.selectChip(question.chips![1]);

      expect(service.ready()).toBeTrue();
      expect([service.draft()?.crop_id, service.draft()?.land_id]).toEqual([31, 21]);
    });

    it('reads a typed answer that names one chip as that chip', async () => {
      chatEntry.parse.and.resolveTo({ parsed: spray({ land: null, land_id: null }), model: 'm' });
      await service.sendText('sprayed the cotton');

      await service.sendText('Cotton · Ram1');

      expect(service.draft()?.crop_id).toBe(30);
    });

    it('accepts a Marathi answer the re-parse understands', async () => {
      chatEntry.parse.and.resolveTo({ parsed: spray({ land: null, land_id: null }), model: 'm' });
      await service.sendText('कापसावर फवारणी केली');

      chatEntry.parse.and.resolveTo({
        parsed: spray({ crop: 'Cotton', crop_id: 30, dropped: [] }),
        model: 'm',
      });
      await service.sendText('Ram1 चा कापूस');

      expect(service.ready()).toBeTrue();
      expect(chatEntry.parse.calls.mostRecent().args[0]).toContain('Ram1 चा कापूस');
    });

    it('offers the manual form instead of asking again when an answer still does not settle it', async () => {
      chatEntry.parse.and.resolveTo({ parsed: spray({ land: null, land_id: null }), model: 'm' });
      await service.sendText('sprayed the cotton');

      await service.sendText('कापूस');

      expect(service.escapeHatch()?.field).toBe('crop');
      expect(service.ready()).toBeFalse();
    });

    it('does not bring the crop question back when a later answer is re-parsed', async () => {
      chatEntry.parse.and.resolveTo({
        parsed: spray({ land: null, land_id: null, date: null }),
        model: 'm',
      });
      await service.sendText('sprayed the cotton');
      await service.selectChip({ label: 'Cotton · Ram1', value: '30' });

      expect(service.messages().at(-1)!.text).toBe('chatBot.clarify.date');
      chatEntry.parse.and.resolveTo({ parsed: spray({ land: null, land_id: null }), model: 'm' });
      await service.sendText('today');

      expect(service.ready()).toBeTrue();
      expect(service.draft()?.crop_id).toBe(30);
    });
  });

  describe('a correction typed after a tap', () => {
    const unsure = { land: null, land_id: null, date: null };

    /** Ask "which crop?", take the tap on Cotton · Ram1, and land on the date question. */
    async function tapCotton(): Promise<void> {
      chatEntry.parse.and.resolveTo({ parsed: spray(unsure), model: 'm' });
      await service.sendText('sprayed the cotton');
      await service.selectChip(service.messages().at(-1)!.chips![0]);
    }

    const soybean = { crop: 'Soybean', crop_id: 32, dropped: [] };

    it('takes the typed crop over the tapped one before save', async () => {
      await tapCotton();

      chatEntry.parse.and.resolveTo({ parsed: spray(soybean), model: 'm' });
      await service.sendText('today, and no, it was soybean');

      expect(service.draft()?.crop_id).toBe(32);
    });

    it('takes a correction typed once the entry is ready to review', async () => {
      await tapCotton();
      chatEntry.parse.and.resolveTo({ parsed: spray({ land: null, land_id: null }), model: 'm' });
      await service.sendText('today');
      expect(service.draft()?.crop_id).toBe(30);

      chatEntry.parse.and.resolveTo({ parsed: spray(soybean), model: 'm' });
      await service.sendText('no, it was soybean');

      expect(service.draft()?.crop_id).toBe(32);
    });

    it('drops the tapped crop when the typed crop grows on several lands', async () => {
      await tapCotton();

      // Soybean is now ambiguous too, so the parse can only report the name.
      TestBed.inject(CropsApiService).getCrops = jasmine
        .createSpy()
        .and.resolveTo([...CROPS, { id: 33, name: 'Soybean', fieldId: 21 }]);
      chatEntry.parse.and.resolveTo({
        parsed: spray({
          dropped: [{ field: 'crop', value: 'Soybean', reason: 'ambiguous' }],
          land: null,
          land_id: null,
        }),
        model: 'm',
      });
      await service.sendText('no, it was soybean');

      expect(service.ready()).toBeFalse();
      expect(service.escapeHatch()?.entry.crop_id).toBeNull();
    });

    it('takes a typed land over the tapped crop that does not grow there', async () => {
      await tapCotton();

      chatEntry.parse.and.resolveTo({
        parsed: spray({ land: 'Ram2', land_id: 21, crop: 'Cotton', crop_id: 31, dropped: [] }),
        model: 'm',
      });
      await service.sendText('today, but it was on Ram2');

      expect([service.draft()?.crop_id, service.draft()?.land_id]).toEqual([31, 21]);
    });

    it('keeps the tap when the typed reply says nothing new about the crop', async () => {
      chatEntry.parse.and.resolveTo({ parsed: spray(unsure), model: 'm' });
      await service.sendText('sprayed the cotton');
      // The parse misreads the tapped chip as the other cotton; the tap still wins.
      chatEntry.parse.and.resolveTo({
        parsed: spray({ ...unsure, crop: 'Cotton', crop_id: 30, dropped: [] }),
        model: 'm',
      });
      await service.selectChip(service.messages().at(-1)!.chips![1]);

      chatEntry.parse.and.resolveTo({
        parsed: spray({ land: null, land_id: null, crop: 'Cotton', crop_id: 30, dropped: [] }),
        model: 'm',
      });
      await service.sendText('today');

      expect(service.draft()?.crop_id).toBe(31);
    });
  });

  describe('questions and logs in each language', () => {
    const QUESTIONS: [string, string][] = [
      ['en', 'What did I spend this month?'],
      ['en', "What's pending?"],
      ['en', "What's the weather?"],
      ['hi', 'इस महीने कितना खर्च हुआ?'],
      ['hi', 'कौन से काम बाकी हैं?'],
      ['mr', 'या महिन्यात किती खर्च झाला?'],
      ['mr', 'कोणती कामे प्रलंबित आहेत?'],
      ['mr', 'हवामान कसे आहे?'],
    ];

    for (const [language, text] of QUESTIONS) {
      it(`answers "${text}" (${language}) without treating it as an activity`, async () => {
        spyOn(TestBed.inject(TranslateService), 'getCurrentLang').and.returnValue(language);
        assistant.ask.and.resolveTo(reply({ answer: `answer to ${text}` }));

        await service.sendText(text);

        expect(assistant.ask).toHaveBeenCalledWith(text, language);
        expect(chatEntry.parse).not.toHaveBeenCalled();
        expect(botTexts().at(-1)).toBe(`answer to ${text}`);
      });
    }

    const LOGS: [string, string][] = [
      ['en', 'Sprayed the cotton on Ram1 today, medicine cost 450 rupees'],
      ['hi', 'आज Ram1 पर कपास में दवा छिड़की, 450 रुपये'],
      ['mr', 'TEST: आज Ram1 कापसावर फवारणी केली, औषध 450 रुपये'],
    ];

    for (const [language, text] of LOGS) {
      it(`logs "${text}" (${language}) and does not answer it as a question`, async () => {
        spyOn(TestBed.inject(TranslateService), 'getCurrentLang').and.returnValue(language);
        chatEntry.parse.and.resolveTo({ parsed: spray(), model: 'm' });

        await service.sendText(text);

        expect(chatEntry.parse).toHaveBeenCalledOnceWith(text);
        expect(service.ready()).toBeTrue();
      });
    }

    it('asks once which crop a question means, then answers with the pick', async () => {
      assistant.ask.and.resolveTo(
        reply({
          needs_clarification: { field: 'crop', reason: 'unknown', options: ['Cotton', 'Soybean'] },
        }),
      );
      await service.sendText('How much did I spend on kapus?');

      assistant.ask.and.resolveTo(reply({ answer: '₹540 on cotton this month' }));
      await service.selectChip(service.messages().at(-1)!.chips![0]);

      expect(botTexts().at(-1)).toBe('₹540 on cotton this month');
      expect(chatEntry.parse).not.toHaveBeenCalled();
    });
  });
});
