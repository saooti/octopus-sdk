import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import ClipboardModal from '@/components/misc/modal/ClipboardModal.vue';
import ClassicCopyButton from '@/components/form/ClassicCopyButton.vue';
import ClassicModal from '@/components/misc/modal/ClassicModal.vue';
import { mount } from '@tests/utils';
import { describe, expect, it, vi } from 'vitest';

describe('ClipboardModal', () => {
    it('displays the link and allows copying it', async () => {
        const link = 'https://example.com/rss';
        const wrapper = await mount(ClipboardModal, { props: { link } });

        expect(wrapper.find('#LINK').text()).toBe(link);
        expect(wrapper.findComponent(ClassicCopyButton).props('dataToCopy')).toBe(link);
    });

    it('emits close when the modal is closed', async () => {
        const wrapper = await mount(ClipboardModal);

        wrapper.findComponent(ClassicModal).vm.$emit('close');

        expect(wrapper.emitted('close')).toHaveLength(1);
    });
});
