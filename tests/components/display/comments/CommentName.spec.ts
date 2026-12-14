import { mockI18n } from '@tests/mocks';
vi.mock('vue-i18n', () => mockI18n());

import CommentName from '@/components/display/comments/CommentName.vue';
import { useAuthStore } from '@/stores/AuthStore';
import { useCommentStore } from '@/stores/CommentStore';
import { localisation, mount, VueWrapper } from '@tests/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

let wrapper: VueWrapper;

async function mountName(isAuth = false): Promise<VueWrapper> {
    wrapper = await mount(CommentName, {
        attachTo: document.body,
        beforeMount: () => {
            useCommentStore().commentUser = { name: 'John', uuid: 'uuid', uuidHash: null };
            if (isAuth) {
                useAuthStore().$patch({ authProfile: { userId: 'id' } });
            }
        }
    });
    return wrapper;
}

function findButton(key: string) {
    return wrapper.findAll('button').find(button => button.text() === localisation(key))!;
}

describe('CommentName', () => {
    afterEach(() => wrapper.unmount());

    it('does not let an authenticated user edit their name', async () => {
        await mountName(true);

        expect(wrapper.text()).toBe('John');
        expect(wrapper.find('button').exists()).toBe(false);
    });

    it('labels the edit button with the name and its action', async () => {
        const button = (await mountName()).find('button');

        expect(button.text()).toContain('John');
        expect(button.text()).toContain(localisation('CommentName - Edit your name'));
        expect(button.find('.pencil-icon').attributes('aria-hidden')).toBe('true');
    });

    it('saves the new name and gives focus back to the edit button', async () => {
        await mountName();
        await wrapper.find('button').trigger('click');
        await wrapper.find('input').setValue('Jane');
        await findButton('Yes').trigger('click');

        expect(useCommentStore().setCommentUser).toHaveBeenCalledWith('Jane');
        expect(document.activeElement).toBe(wrapper.find('button').element);
    });

    it('keeps the name and gives focus back to the edit button on cancel', async () => {
        await mountName();
        await wrapper.find('button').trigger('click');
        await wrapper.find('input').setValue('Jane');
        await findButton('Cancel').trigger('click');

        expect(useCommentStore().setCommentUser).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(wrapper.find('button').element);
    });
});
