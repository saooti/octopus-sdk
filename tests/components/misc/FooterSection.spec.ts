import { mockI18n, mockUseRouter } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());
vi.mock('vue-router', () => mockUseRouter());

import FooterSection from '@/components/misc/FooterSection.vue';
import { LOAD_LOCALE_MESSAGES_KEY } from '@/components/composable/keys';
import { loadLocaleMessages as loadSdkLocaleMessages } from '@/i18n';
import { mount } from '@tests/utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/api/classicApi', () => ({
    default: { fetchData: vi.fn().mockResolvedValue([]) },
}));
vi.mock('@/i18n', () => ({
    loadLocaleMessages: vi.fn(),
}));

function changeLanguage(wrapper: Awaited<ReturnType<typeof mount>>, locale: string) {
    return wrapper.findComponent({ name: 'ClassicSelect' }).vm.$emit('update:textInit', locale);
}

describe('FooterSection', () => {
    describe('loadLocaleMessages resolution', () => {
        it('calls the app-provided implementation when a language is chosen', async () => {
            const loadLocaleMessages = vi.fn();
            const wrapper = await mount(FooterSection, {
                shallow: true,
                provide: { [LOAD_LOCALE_MESSAGES_KEY]: loadLocaleMessages }
            });

            await changeLanguage(wrapper, 'en');

            expect(loadLocaleMessages).toHaveBeenCalledWith(
                expect.anything(), 'en', expect.anything(), expect.anything()
            );
            expect(loadSdkLocaleMessages).not.toHaveBeenCalled();
        });

        it('falls back to the SDK own loader when nothing is provided', async () => {
            const wrapper = await mount(FooterSection, { shallow: true });

            await changeLanguage(wrapper, 'en');

            expect(loadSdkLocaleMessages).toHaveBeenCalledWith(
                expect.anything(), 'en', expect.anything(), expect.anything()
            );
        });
    });

    describe('version', () => {
        it('displays the given version', async () => {
            const wrapper = await mount(FooterSection, {
                shallow: true,
                props: { version: '41.16.0 · 1a2b3c4d' }
            });
            expect(wrapper.find('.version').text()).toMatch(/^41\.16\.0 · 1a2b3c4d · SDK/);
        });

        it('displays only SDK version without a version prop', async () => {
            const wrapper = await mount(FooterSection, { shallow: true });
            expect(wrapper.find('.version').text()).toMatch(/^SDK /);
            expect(wrapper.find('.version').text()).not.toContain('Player');
        });

        it('displays the player version after the SDK version', async () => {
            const wrapper = await mount(FooterSection, {
                shallow: true,
                props: { version: '41.16.0', playerVersion: '0.3.1' }
            });
            expect(wrapper.find('.version').text()).toMatch(/^41\.16\.0 · SDK .+ · Player 0\.3\.1$/);
        });
    });
});
