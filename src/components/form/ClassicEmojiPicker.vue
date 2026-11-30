<template>
    <div v-if="!isPhone" class="classic-emoji-picker">
        <button
            :id="buttonId"
            ref="emojiButton"
            class="btn btn-transparent d-flex align-items-center justify-content-center"
            :title="t('Pick your emoji')"
        >
            <EmoticonExcitedOutlineIcon :size="34" />
        </button>
        <ClassicPopover
            ref="popover"
            :target="buttonId"
            only-click
            is-fixed
            :is-top-layer="isTopPosition"
            :top-pos="isTopPosition"
            :relative-class="popoverRelativeClass"
            :popover-class="isTopPosition?'popover-z-index':''"
        >
            <Picker
                :data="emojiIndex"
                :title="t('Pick your emoji')"
                emoji="point_up"
                @select="onSelect"
            />
        </ClassicPopover>
    </div>
</template>

<script setup lang="ts">
import {useResizePhone} from "../composable/useResizePhone";
import EmoticonExcitedOutlineIcon from "vue-material-design-icons/EmoticonExcitedOutline.vue";
import ClassicPopover from "../misc/ClassicPopover.vue";
import data from "emoji-mart-vue-fast/data/all.json";
import "emoji-mart-vue-fast/css/emoji-mart.css";
import { Picker, EmojiIndex } from "emoji-mart-vue-fast/src";
import { computed, useId, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";

//Props
const props = defineProps({
    popoverRelativeClass: { default: undefined, type: String },
    isTopPosition: { default: false, type: Boolean },
    id: { default: "", type: String },
})

//Emits
const emit = defineEmits(["emojiSelected"]);

//Data 
const emojiIndex = new EmojiIndex(data);

//Composables
const { t } = useI18n();
const { isPhone } = useResizePhone();
const generatedId = useId();
const popoverRef = useTemplateRef('popover');

//Computed
// Must be unique: ClassicPopover binds to its target with getElementById
const buttonId = computed(() => "emoji-picker-dropdown" + (props.id || generatedId));

//Methods
// Close on selection: once opened, the picker hides the field it inserts into
function onSelect(emoji: { native: string }) {
    // Emit first: the parent gives focus back to its field once the popover is closed
    emit("emojiSelected", emoji.native);
    popoverRef.value?.clearClick();
}
</script>

<style lang="scss">
// Not scoped: the picker is a child component, teleported by ClassicPopover
// Only the clickable emojis: the "no results" one is not a button
.emoji-mart .emoji-mart-category button.emoji-mart-emoji {
  cursor: pointer;

  span {
    cursor: pointer;
  }
}
</style>

