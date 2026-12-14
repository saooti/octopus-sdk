import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import CommentItem from '@/components/display/comments/item/CommentItem.vue';
import { emptyComment } from '@/stores/class/general/comment';
import { mount, setupAuthStore } from '@tests/utils';
import { describe, expect, it, vi } from 'vitest';

function mountComponent() {
    return mount(CommentItem, {
        props: {
            comment: { ...emptyComment(), commentId: 7, answerTo: 3, state: 'VALIDATED' },
            isFlatList: true
        },
        stubs: ['CommentBasicView', 'CommentMoreActions', 'LikeSection', 'CommentParentInfo'],
        beforeMount: setupAuthStore()
    });
}

function mountParentComment() {
    return mount(CommentItem, {
        props: { comment: { ...emptyComment(), commentId: 7, responses: [8], state: 'VALIDATED' } },
        stubs: ['CommentBasicView', 'CommentMoreActions', 'LikeSection', 'CommentList'],
        beforeMount: setupAuthStore()
    });
}

describe('CommentItem', () => {
    it('exposes whether the parent comment is shown', async () => {
        const wrapper = await mountComponent();
        const button = wrapper.find('[aria-expanded]');
        expect(button.text()).toContain('In response to');
        expect(button.attributes('aria-expanded')).toBe('false');

        await button.trigger('click');

        expect(button.attributes('aria-expanded')).toBe('true');
    });

    it('exposes whether the answers are shown', async () => {
        const wrapper = await mountParentComment();
        const button = wrapper.find('[aria-expanded]');
        expect(button.text()).toContain('nb answers');
        expect(button.attributes('aria-expanded')).toBe('false');

        await button.trigger('click');

        expect(button.attributes('aria-expanded')).toBe('true');
    });
});
