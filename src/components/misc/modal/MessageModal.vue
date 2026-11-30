<template>
    <ClassicModal
        id-modal="message-modal-frontoffice"
        :title-modal="title"
        :closable="closable"
        @close="closePopup"
    >
        <template #body>
            <!-- eslint-disable vue/no-v-html -->
            <!-- URLs are converted to links, the rest is escaped unless `html` is set -->
            <div
                v-if="!save && !error"
                class="content"
                v-html="displayHelper.urlify(html ? message : stringHelper.escapeHtml(message ?? ''))"
            />
            <!-- eslint-enable -->
            <ClassicLoading
                v-if="save || error"
                :loading-text="save && !error ? t('Loading content ...') : undefined"
                :error-text="error ? t('An error occurred') : undefined"
            />
        </template>
        <template #footer>
            <template v-if="validatetext">
                <button
                    v-if="canceltext"
                    class="btn m-1"
                    @click="onCancel"
                >
                    {{ canceltext }}
                </button>
                <button
                    v-if="thirdText"
                    class="btn btn-primary m-1"
                    @click="onThirdAction"
                >
                    {{ thirdText }}
                </button>
                <button
                    v-if="!save"
                    ref="focusElement"
                    class="btn btn-primary m-1"
                    @click="onValid"
                >
                    {{ validatetext }}
                </button>
            </template>
        </template>
    </ClassicModal>
</template>

<script setup lang="ts">
import ClassicLoading from "../../form/ClassicLoading.vue";
import { defineAsyncComponent, nextTick, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import displayHelper from "../../../helper/displayHelper"; 
import stringHelper from "../../../helper/stringHelper";
// Async on purpose: only the dynamic import loads ClassicModal's CSS chunk in
// production builds, a static one relies on another consumer having loaded it
const ClassicModal = defineAsyncComponent(() => import("../modal/ClassicModal.vue"));
//Props
const props = defineProps({
    title: { default: undefined, type: String },
    closable: { default: true, type: Boolean },
    message: { default: undefined, type: String },
    /**
   * When true, the message is rendered as HTML *(optional, default: `false`)*.
   * Only for trusted messages: user input in the message must be escaped
   * (see `stringHelper.escapeHtml`)
   */
    html: { default: false, type: Boolean },
    validatetext: { default: undefined, type: String },
    canceltext: { default: undefined, type: String },
    thirdText: { default: undefined, type: String },
    focus: { default: true, type: Boolean },
})


//Emits
const emit = defineEmits(["close","validate", "cancel", "thirdEvent"]);

//Data 
const save = ref(false);
const error = ref(false);
const focusElementRef = useTemplateRef('focusElement');



//Composables
const { t } = useI18n();


// The button is in the async ClassicModal: wait for it to be rendered
watch(focusElementRef, (element) => {
    if (props.focus && element) {
        // After ClassicModal's own mount (showModal and its autofocus)
        nextTick(() => (element as HTMLElement).focus());
    }
}, { once: true });

//Mehods
function closePopup(): void {
    emit("close");
}
function onValid(): void {
    save.value = true;
    emit("validate");
}
function onCancel(): void {
    emit("cancel");
}
function onThirdAction(): void {
    emit("thirdEvent");
}
</script>
