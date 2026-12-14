<template>
    <div 
        class="d-flex align-items-center mb-2"
    >
        <button
            v-if="!isEditing && canEditName"
            ref="editButton"
            type="button"
            class="h6 fw-bold btn btn-transparent p-1 d-flex align-items-center"
            @click="startEditingName"
        >
            {{ commentStore.commentUser?.name }}
            <PencilIcon class="ms-2" :size="16" />
            <span class="visually-hidden">{{ t("CommentName - Edit your name") }}</span>
        </button>
        <div v-else-if="!isEditing" class="h6 fw-bold">
            {{ commentStore.commentUser?.name }}
        </div>
        <template v-else>
            <ClassicInputText
                v-model:text-init="temporaryName"
                v-model:error-variable="errorName"
                input-id="comment-name-input"
                focus
                :label="t('Your name')"
                :max-length="Constants.MAX_COMMENT_NAME"
                autocomplete-type="name"
                class="me-3"
            />
            <button
                type="button"
                class="btn m-1"
                @click="stopEditing"
            >
                {{ t("Cancel") }}
            </button>
            <button
                type="button"
                class="btn btn-primary m-1"
                :disabled="errorName"
                @click="validEdit"
            >
                {{ t("Yes") }}
            </button>
        </template>
    </div>
</template>

<script setup lang="ts">
import PencilIcon from "vue-material-design-icons/Pencil.vue";
import ClassicInputText from "../../form/ClassicInputText.vue";
import Constants from "../../../../public/config";
import { useAuthStore } from "../../../stores/AuthStore";
import { computed, nextTick, ref, useTemplateRef } from "vue";
import { useCommentStore } from "../../../stores/CommentStore";
import { useI18n } from "vue-i18n";

//Data 
const isEditing = ref(false);
const temporaryName = ref("");
const errorName = ref(true);
const editButton = useTemplateRef<HTMLButtonElement>("editButton");

//Composables
const { t } = useI18n();
const commentStore = useCommentStore();
const authStore = useAuthStore();


//Computed
const canEditName = computed(() => undefined === authStore.authProfile);

//Methods
function startEditingName(): void {
    temporaryName.value = commentStore.commentUser?.name ?? "";
    isEditing.value = true;
}
function validEdit(): void {
    commentStore.setCommentUser(temporaryName.value);
    stopEditing();
}
async function stopEditing(): Promise<void> {
    isEditing.value = false;
    // The focused button is removed with the form: give focus back to the trigger
    await nextTick();
    editButton.value?.focus();
}
</script>
