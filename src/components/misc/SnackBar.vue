<template>
    <!-- Live region, always rendered so that new messages are announced (RGAA 7.5) -->
    <div
        class="snack-bar-wrap"
        :style="style.wrap"
        role="status"
        aria-atomic="false"
    >
        <template v-for="msg in msgs" :key="msg.id">
            <!-- Hovering pauses the closing, to leave time to read. Mouse only, with
      no keyboard equivalent needed: the message is not focusable, and is
      announced as soon as it is shown (live region) -->
            <!-- eslint-disable-next-line vuejs-accessibility/mouse-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
            <div
                class="snack-bar"
                :style="style.bar(msg.color)"
                @mouseenter="pause(msg)"
                @mouseleave="resume(msg)"
            >
                {{ msg.msg.message || msg.msg }}
            </div>
            <br>
        </template>
    </div>
</template>

<script lang="ts">
const getStyle = (
    baseSize: string,
    position: { pos: string; textAlign: string },
) => {
    const c = (f: number) => `calc(${f} * ${baseSize})`;
    const { pos, textAlign } = position;
    return {
        wrap: {
            position: "fixed",
            left: 0,
            pos: pos ?? c(0.05),
            zIndex: 9999,
            width: "100%",
            padding: `0 ${c(0.2)}`,
            pointerEvents: "none",
            textAlign,
        },
        bar: (bg: string) => ({
            display: "inline-block",
            width: "auto",
            minWidth: baseSize,
            maxWidth: `calc(100vw - ${c(0.4)})`,
            padding: `${c(0.15)} ${c(0.2)}`,
            margin: `0 0 ${c(0.05)}`,
            borderRadius: c(0.02),
            lineHeight: c(0.2),
            color: "#fff",
            background: bg,
            boxShadow: `0 ${c(0.01)} ${c(0.025)} rgba(0,0,0, .15)`,
            textAlign: "center",
            pointerEvents: "auto",
            userSelect: "none",
        }),
    };
};
import { defineComponent } from "vue";

/** A message displayed by the snack bar */
interface SnackBarMessage {
    id: number;
    color: string;
    msg: string;
    timer: ReturnType<typeof setTimeout> | undefined;
}
export default defineComponent({
    name: "SnackBar",
    props: {
        colors: {
            default: () => ({
                open: "#333",
                info: "#3DBD7D",
                error: "#FA7377",
                warn: "#FF6600",
            }),
            type: Object,
        },
        position: { default: "top-center", type: String },
        holdTime: { default: 5000, type: Number },
    },
    data() {
        return {
            msgs: [] as Array<SnackBarMessage>,
            nextId: 0,
            baseSize: "5rem",
        };
    },
    computed: {
        $_position(): { pos: string; textAlign: string } {
            const [p, textAlign] = this.position.toString().split("-");
            return {
                pos: ["top", "bottom"].includes(p) ? p : "top",
                textAlign: ["left", "center", "right"].includes(textAlign)
                    ? textAlign
                    : "center",
            };
        },
        style(): {
            wrap: {
                position: string;
                left: number;
                pos: string;
                zIndex: number;
                width: string;
                padding: string;
                pointerEvents: string;
                textAlign: string;
            };
            bar: (bg: string) => {
                display: string;
                width: string;
                minWidth: string;
                maxWidth: string;
                padding: string;
                margin: string;
                borderRadius: string;
                lineHeight: string;
                color: string;
                background: string;
                boxShadow: string;
                textAlign: string;
                pointerEvents: string;
                userSelect: string;
            };
        } {
            return getStyle(this.baseSize, this.$_position);
        },
    },
    methods: {
        info(msg: string): boolean {
            const color = this.colors.info;
            this.open({ color, msg }, false);
            return true;
        },
        error(msg: string): boolean {
            const color = this.colors.error;
            this.open({ color, msg }, false);
            return false;
        },
        warn(msg: string): boolean {
            const color = this.colors.warn;
            this.open({ color, msg }, false);
            return true;
        },
        open(
            message: { color: string; msg: string } | string,
            isOpen = true,
        ): boolean {
            let msg;
            let color;
            if (!isOpen) {
                color = (message as { color: string; msg: string }).color;
                msg = (message as { color: string; msg: string }).msg;
            } else {
                color = this.colors.open;
                msg = message as string;
            }
            const msgObj: SnackBarMessage = {
                id: this.nextId++,
                color,
                msg,
                timer: undefined,
            };
            this.msgs.push(msgObj);
            this.resume(msgObj);

            return true;
        },
        pop(i = 0): void {
            if (this.msgs[i]) {clearTimeout(this.msgs[i].timer as unknown as number);}
            this.msgs.splice(i, 1);
        },
        /** Stops the closing of `msg` (while hovered) */
        pause(msg: SnackBarMessage): void {
            clearTimeout(msg.timer);
            msg.timer = undefined;
        },
        /** (Re)starts the closing of `msg`, after `holdTime` */
        resume(msg: SnackBarMessage): void {
            clearTimeout(msg.timer);
            msg.timer = setTimeout(() => {
                const index = this.msgs.findIndex((m) => m.id === msg.id);
                if (index !== -1) {
                    this.pop(index);
                }
            }, this.holdTime);
        },
    },
});
</script>
<style lang="scss">
.octopus-app {
  .snack-bar-wrap {
    bottom: 0;
  }
}
</style>
