import SnackBar from '@/components/misc/SnackBar.vue';
import { mount } from '@tests/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

const messages = (wrapper: Awaited<ReturnType<typeof mount>>) =>
    wrapper.findAll('.snack-bar').map(message => message.text());

describe('SnackBar', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('is a live region, rendered before any message', async () => {
        const wrapper = await mount(SnackBar);
        const region = wrapper.find('[role="status"]');
        expect(region.exists()).toBe(true);
        expect(region.text()).toBe('');
    });

    it('shows the opened messages in the live region', async () => {
        const wrapper = await mount(SnackBar);
        (wrapper.vm as InstanceType<typeof SnackBar>).open('Données copiées');
        (wrapper.vm as InstanceType<typeof SnackBar>).error('Erreur');
        await wrapper.vm.$nextTick();
        const messages = wrapper.find('[role="status"]').findAll('.snack-bar');
        expect(messages.map(message => message.text())).toEqual(['Données copiées', 'Erreur']);
    });

    it('closes a message after holdTime, the others keeping theirs', async () => {
        vi.useFakeTimers();
        const wrapper = await mount(SnackBar, { props: { holdTime: 1000 } });
        const snackBar = wrapper.vm as InstanceType<typeof SnackBar>;
        snackBar.open('Premier');
        vi.advanceTimersByTime(500);
        snackBar.open('Second');
        vi.advanceTimersByTime(500);
        await wrapper.vm.$nextTick();
        expect(messages(wrapper)).toEqual(['Second']);
    });

    it('pauses the closing of a hovered message, restarting it on leave', async () => {
        vi.useFakeTimers();
        const wrapper = await mount(SnackBar, { props: { holdTime: 1000 } });
        const snackBar = wrapper.vm as InstanceType<typeof SnackBar>;
        snackBar.open('Premier');
        snackBar.open('Second');
        await wrapper.vm.$nextTick();
        await wrapper.find('.snack-bar').trigger('mouseenter');

        vi.advanceTimersByTime(2000);
        await wrapper.vm.$nextTick();
        expect(messages(wrapper)).toEqual(['Premier']);

        await wrapper.find('.snack-bar').trigger('mouseleave');
        vi.advanceTimersByTime(999);
        await wrapper.vm.$nextTick();
        expect(messages(wrapper)).toEqual(['Premier']);
        vi.advanceTimersByTime(1);
        await wrapper.vm.$nextTick();
        expect(messages(wrapper)).toEqual([]);
    });
});
