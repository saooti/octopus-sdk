<template>
    <ClassicModal
        id-modal="clipboard-modal"
        :title-modal="t('RSS Link')"
        @close="closePopup"
    >
        <template #body>
            <p class="d-flex justify-content-between align-items-center">
                {{ t("Rss feed:") }}
                <span id="LINK">{{ link }}</span>
                <ClassicCopyButton
                    :text="t('Copy')"
                    :text-after-copy="t('Copied!')"
                    :data-to-copy="link"
                    :snackbar-text="t('Link in clipboard')"
                />
            </p>
        </template>
    </ClassicModal>
</template>

<script setup lang="ts">
import ClassicCopyButton from "../../form/ClassicCopyButton.vue";
import ClassicModal from "../modal/ClassicModal.vue";
import { useI18n } from "vue-i18n";

//Props 
withDefaults(defineProps<{ link?: string }>(), { link: "" });

//Emits
const emit = defineEmits(["close"]);

//Composables
const { t } = useI18n();

//Methods
function closePopup(): void {
    emit("close");
}
</script>
