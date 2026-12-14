import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import CommentList from '@/components/display/comments/CommentList.vue';
import { emptyComment } from '@/stores/class/general/comment';
import { mount } from '@tests/utils';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';

const receiveEvent = vi.hoisted(() => vi.fn());

vi.mock('@/api/classicApi', () => ({
    default: {
        fetchData: vi.fn().mockResolvedValue({
            result: [{ commentId: 1 }, { commentId: 2 }],
            count: 2
        })
    }
}));

// Each fake item exposes receiveEvent, tagged with its own commentId
vi.mock('@/components/display/comments/item/CommentItem.vue', async () => {
    const { defineComponent, h } = await import('vue');
    return {
        __esModule: true,
        default: defineComponent({
            props: { comment: { type: Object, required: true } },
            setup(props, { expose }) {
                expose({ receiveEvent: (event: unknown) => receiveEvent(props.comment.commentId, event) });
                return () => h('div', { class: 'fake-comment-item' });
            }
        })
    };
});

describe('CommentList', () => {
    it('forwards an answer event to the CommentItem it answers', async () => {
        const wrapper = await mount(CommentList, { stubs: ['ClassicPopover'] });

        const event = { type: 'CREATE', comment: { ...emptyComment(), commentId: 10, answerTo: 2 } };
        await wrapper.setProps({ eventToHandle: event });

        expect(receiveEvent).toHaveBeenCalledOnce();
        expect(receiveEvent).toHaveBeenCalledWith(2, event);
    });

    it('does not add a created comment again when it is answered', async () => {
        const wrapper = await mount(CommentList, { stubs: ['ClassicPopover'] });

        const event = reactive({
            type: 'CREATE',
            comment: { ...emptyComment(), commentId: 10, answerTo: undefined, responses: [] as number[] }
        });
        await wrapper.setProps({ eventToHandle: event });
        // CommentItem adds the answer to the comment it received
        event.comment.responses.push(11);
        await flushPromises();

        expect(wrapper.findAll('.fake-comment-item')).toHaveLength(3);
    });
});
