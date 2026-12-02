import { mockI18n, mockUseRouter } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());
vi.mock('vue-router', () => mockUseRouter());
vi.mock('@/api/classicApi', () => ({
    default: { fetchData: vi.fn() }
}));

import RadioPlanning from '@/components/display/live/RadioPlanning.vue';
import classicApi from '@/api/classicApi';
import { mount as testMount } from '@tests/utils';
import dayjs from 'dayjs';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

/** An occurrence this morning, so that the "Morning" heading is rendered */
const occurrence = {
    occurrenceId: 1,
    podcastId: 2,
    startDate: dayjs().hour(9).minute(0).toISOString(),
    endDate: dayjs().hour(10).minute(0).toISOString(),
    podcastData: { title: 'My podcast', imageUrl: '' }
};

const mount = async (props: Record<string, unknown> = {}) => {
    vi.mocked(classicApi.fetchData).mockImplementation(({ path }) => Promise.resolve(path === 'live/list' ? [] : [occurrence]));
    const wrapper = await testMount(RadioPlanning, {
        props: { radio: { id: 1 }, ...props },
        stubs: { RouterLink: { template: '<a><slot /></a>' } }
    });
    await flushPromises();
    return wrapper;
};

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
});
