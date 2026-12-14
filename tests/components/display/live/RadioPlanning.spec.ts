import { mockI18n, mockUseRouter } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());
vi.mock('vue-router', () => mockUseRouter());
vi.mock('@/api/classicApi', () => ({
    default: { fetchData: vi.fn() }
}));

import RadioPlanning from '@/components/display/live/RadioPlanning.vue';
import classicApi from '@/api/classicApi';
import { mount as testMount } from '@tests/utils';
import dayjs, { Dayjs } from 'dayjs';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

/** An occurrence on the morning of the given day */
const occurrenceOn = (day: Dayjs) => ({
    occurrenceId: 1,
    podcastId: 2,
    startDate: day.hour(9).minute(0).toISOString(),
    endDate: day.hour(10).minute(0).toISOString(),
    podcastData: { title: 'My podcast', imageUrl: '' }
});

/** Today's occurrence, so that the "Morning" heading is rendered */
const todayPlanning = { occurrences: [occurrenceOn(dayjs())] };

const mount = async (
    props: Record<string, unknown> = {},
    planning: { occurrences: Array<unknown>; hasMore?: boolean } = todayPlanning
) => {
    vi.mocked(classicApi.fetchData).mockImplementation(({ path }) => Promise.resolve(path === 'live/list' ? [] : planning));
    const wrapper = await testMount(RadioPlanning, {
        props: { radio: { id: 1 }, ...props },
        stubs: { RouterLink: { template: '<a><slot /></a>' } }
    });
    await flushPromises();
    return wrapper;
};

/** Select a day of the displayed period, 0 being the first day of this week */
const selectDay = (wrapper: Awaited<ReturnType<typeof mount>>, index: number) =>
    wrapper.findAll('[role="tab"]')[index].trigger('click');

/** The only day with content is the 4th one of the displayed period */
const partialPlanning = (hasMore?: boolean) => ({
    occurrences: [occurrenceOn(dayjs().startOf('week').add(3, 'day'))],
    hasMore
});

describe('RadioPlanning', () => {
    describe('accessibility', () => {
        it('is titled by its own h2 by default, the periods in h3', async () => {
            const wrapper = await mount();
            expect(wrapper.find('h2#radio-planning-title').exists()).toBe(true);
            expect(wrapper.find('[role="tablist"]').attributes('aria-labelledby')).toBe('radio-planning-title');
            expect(wrapper.find('h3#planning-period-morning').exists()).toBe(true);
        });

        it('is titled by the given heading instead, the periods in h2', async () => {
            const wrapper = await mount({ labelledBy: 'page-title' });
            expect(wrapper.find('#radio-planning-title').exists()).toBe(false);
            expect(wrapper.find('[role="tablist"]').attributes('aria-labelledby')).toBe('page-title');
            const period = wrapper.find('#planning-period-morning');
            expect(period.element.tagName).toBe('H2');
            expect(period.classes()).toContain('h3');
        });
    });

    describe('truncation indicator', () => {
        const indicator = '[role="tabpanel"] .more-indicator';

        it.each([false, undefined])('is never shown when hasMore is %s', async hasMore => {
            const wrapper = await mount({}, partialPlanning(hasMore));

            await selectDay(wrapper, 3);
            expect(wrapper.find(indicator).exists()).toBe(false);

            await selectDay(wrapper, 4);
            expect(wrapper.find(indicator).exists()).toBe(false);
            expect(wrapper.find('[role="tabpanel"]').text()).toContain('No programming');
        });

        it('is not shown before the last day with content', async () => {
            const wrapper = await mount({}, partialPlanning(true));
            await selectDay(wrapper, 2);

            expect(wrapper.find(indicator).exists()).toBe(false);
            expect(wrapper.find('[role="tabpanel"]').text()).toContain('No programming');
        });

        it('is shown below the content of the last day with content', async () => {
            const wrapper = await mount({}, partialPlanning(true));
            await selectDay(wrapper, 3);

            expect(wrapper.find(indicator).text()).toBe('Radio Planning - More to come');
            expect(wrapper.find('#planning-period-morning').exists()).toBe(true);
        });

        it('replaces the "No programming" message after the last day with content', async () => {
            const wrapper = await mount({}, partialPlanning(true));
            await selectDay(wrapper, 4);

            expect(wrapper.find(indicator).exists()).toBe(true);
            expect(wrapper.find('[role="tabpanel"]').text()).not.toContain('No programming');
        });

        it('replaces the "No programming" message when no day has content but there is more', async () => {
            const wrapper = await mount({}, { occurrences: [], hasMore: true });

            expect(wrapper.find(indicator).exists()).toBe(true);
            expect(wrapper.find('[role="tabpanel"]').text()).not.toContain('No programming');
        });
    });
});
