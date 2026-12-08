import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import DateFilter from '@/components/display/filter/DateFilter.vue';
import { mount } from '@tests/utils';
import { DOMWrapper, enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

enableAutoUnmount(afterEach);

type Dates = { from?: string; to?: string };

async function mountFilter(config: { errorHandler?: () => void } = {}) {
    // errorHandler: emptying a field throws today, which must not hide the time bug
    const wrapper = await mount(DateFilter, { attachTo: document.body, global: { config } });
    await flushPromises();
    const [from, to] = wrapper.findAll<HTMLInputElement>('input:not([type="checkbox"])');
    const checkboxes = wrapper.findAll<HTMLInputElement>('input[type="checkbox"]');
    return { wrapper, from, to, checkboxes };
}

/** Types one character after the other, on top of what the field shows */
async function type(input: DOMWrapper<HTMLInputElement>, text: string): Promise<void> {
    input.element.focus();
    await input.setValue('');
    for (const character of text) {
        await input.setValue(input.element.value + character);
        await flushPromises();
    }
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
}

describe('DateFilter', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 8, 10, 0) });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('typed date and time', () => {
        it.each([
            ['from', 0],
            ['to', 1]
        ] as const)('searches with the time typed in the "%s" field', async (key, index) => {
            const { wrapper, from, to } = await mountFilter();

            await type([from, to][index], '28/11/2026 03:30');

            const emitted = wrapper.emitted<[Dates]>('updateDates');
            expect(emitted?.at(-1)?.[0][key]).toBe(new Date(2026, 10, 28, 3, 30).toISOString());
        });

        // Emptied first, the library keeps the day and takes the current time
        it('searches with the time entered at once in an emptied "to" field', async () => {
            const { wrapper, to } = await mountFilter({ errorHandler: () => {} });

            to.element.focus();
            await to.setValue('');
            await to.setValue('28/11/2026 03:30');
            to.element.blur();
            await flushPromises();

            const emitted = wrapper.emitted<[Dates]>('updateDates');
            expect(emitted?.at(-1)?.[0].to).toBe(new Date(2026, 10, 28, 3, 30).toISOString());
        });
    });

    describe('keyboard navigation', () => {
        it.each([
            ['from', 0],
            ['to', 1]
        ] as const)('does not enable the "%s" filter when its field is only tabbed through', async (_key, index) => {
            const { wrapper, from, to, checkboxes } = await mountFilter();
            const input = [from, to][index];

            input.element.focus();
            await input.trigger('keydown', { key: 'Tab' });
            input.element.blur();
            await flushPromises();

            expect(checkboxes[index].element.checked).toBe(false);
            expect(wrapper.emitted('updateDates')).toBeUndefined();
        });
    });
});
