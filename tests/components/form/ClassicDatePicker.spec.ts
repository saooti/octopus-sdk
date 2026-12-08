import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import ClassicDatePicker from '@/components/form/ClassicDatePicker.vue';
import { VueDatePicker } from '@vuepic/vue-datepicker';
import { mount } from '@tests/utils';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

describe('ClassicDatePicker', () => {
    describe('input id', () => {
        it('prefixes the input id with dp-input-', async () => {
            const wrapper = await mount(ClassicDatePicker, {
                props: { id: 'my-picker' }
            });
            expect(wrapper.find('input').attributes('id')).toBe('dp-input-my-picker');
        });

        it('does not set an input id when id is not provided', async () => {
            const wrapper = await mount(ClassicDatePicker);
            expect(wrapper.find('input').attributes('id')).toBeUndefined();
        });
    });

    describe('format', () => {
        it('uses a single date format for ranges', async () => {
            const wrapper = await mount(ClassicDatePicker, {
                props: { range: [new Date(), new Date()] }
            });
            expect(wrapper.findComponent(VueDatePicker).props('formats')).toEqual({ input: 'dd/MM/yyyy HH:mm' });
        });
    });

    describe('keyboard input', () => {
        it('keeps the focus in the field while a date is typed', async () => {
            const wrapper = await mount(ClassicDatePicker, {
                props: { id: 'my-picker', date: new Date(2026, 11, 8, 10, 0) },
                attachTo: document.body
            });
            const input = wrapper.find('input');
            input.element.focus();

            // "01" already parses as a date, so the picker applies it
            await input.setValue('01');
            await flushPromises();

            expect(wrapper.emitted('update:date')).toBeTruthy();
            expect(document.activeElement).toBe(input.element);
            wrapper.unmount();
        });

        it('emits nothing when the field is cleared', async () => {
            const errorHandler = vi.fn();
            const wrapper = await mount(ClassicDatePicker, {
                props: { date: new Date(2026, 11, 8, 10, 0) },
                global: { config: { errorHandler } }
            });

            await wrapper.find('input').setValue('');
            await flushPromises();

            expect(errorHandler).not.toHaveBeenCalled();
            expect(wrapper.emitted('update:date')).toBeUndefined();
        });

        it('keeps the focus in the calendar when an arrow changes the month', async () => {
            const wrapper = await mount(ClassicDatePicker, {
                props: { date: new Date(2026, 11, 15, 10, 0) },
                // Transitions are stubbed by default, which would hide the focus loss
                global: { stubs: { transition: false } },
                attachTo: document.body
            });
            await wrapper.find('input').trigger('keydown', { key: 'ArrowDown' });
            await vi.waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('gridcell'));

            document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
            await flushPromises();

            expect(document.activeElement?.getAttribute('role')).toBe('gridcell');
            wrapper.unmount();
        });

        it('does not add a tab stop around the field', async () => {
            const wrapper = await mount(ClassicDatePicker, {
                props: { date: new Date(2026, 11, 8, 10, 0) }
            });

            // A focusable wrapper receiving the focus back traps Tab navigation
            expect(wrapper.attributes('tabindex')).toBeUndefined();
        });
    });
});
