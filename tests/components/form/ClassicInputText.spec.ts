import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import ClassicInputText from '@/components/form/ClassicInputText.vue';
import { mount, VueWrapper } from '@tests/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

describe('ClassicInputText', () => {
    describe('aria-required', () => {
        it('sets aria-required to true when canBeNull is false (default)', async () => {
            const wrapper = await mount(ClassicInputText, {
                props: { canBeNull: false }
            });
            expect(wrapper.find('input').attributes('aria-required')).toBe('true');
        });

        it('sets aria-required to false when canBeNull is true', async () => {
            const wrapper = await mount(ClassicInputText, {
                props: { canBeNull: true }
            });
            expect(wrapper.find('input').attributes('aria-required')).toBe('false');
        });
    });

    describe('emoji picker', () => {
        let wrapper: VueWrapper | undefined;

        afterEach(() => {
            wrapper?.unmount();
            wrapper = undefined;
        });

        const mountWithPicker = async (props: Record<string, unknown> = {}) => {
            wrapper = await mount(ClassicInputText, {
                props: { textInit: 'ab', isEmojiPicker: true, ...props },
                stubs: { ClassicEmojiPicker: true, ClassicWysiwyg: true },
                attachTo: document.body
            });
            return wrapper;
        };

        const selectEmoji = async (emoji: string) => {
            await wrapper!.findComponent({ name: 'ClassicEmojiPicker' }).vm.$emit('emojiSelected', emoji);
            await nextTick();
        };

        it.each([
            ['input', {}],
            ['textarea', { isTextarea: true }]
        ])('inserts the emoji at the caret and gives focus back to the %s', async (tag, props) => {
            await mountWithPicker(props);
            const field = wrapper!.find(tag).element as HTMLInputElement | HTMLTextAreaElement;
            field.setSelectionRange(1, 1);

            await selectEmoji('😀');

            expect(wrapper!.emitted('update:textInit')?.at(-1)).toEqual(['a😀b']);
            expect(document.activeElement).toBe(field);
            expect(field.selectionStart).toBe(3);
        });

        it('appends the emoji in wysiwyg mode', async () => {
            await mountWithPicker({ isWysiwyg: true });

            await selectEmoji('😀');

            expect(wrapper!.emitted('update:textInit')?.at(-1)).toEqual(['ab😀']);
        });
    });
});
