<template>
    <section class="module-box">
        <h2
            v-if="!labelledBy"
            id="radio-planning-title"
            class="mb-3"
        >
            {{ t("Program") }}
        </h2>
        <div class="py-3">
            <OctopusTabsList
                v-model:tab="daySelected"
                :tabs="arrayDays"
                :prefix
                :labelled-by="labelledBy ?? 'radio-planning-title'"
                extend
                indicator="arrow"
            >
                <template #tab="{ tab }">
                    <span class="text-capitalize">{{ tab.dayOfWeek }}</span>
                    <time :datetime="tab.iso">{{ tab.label }}</time>
                </template>
            </OctopusTabsList>

            <div
                class="d-flex align-items-center justify-content-center border-bottom"
            >
                <button
                    v-for="period in periodOfDay"
                    :key="period.id"
                    class="btn btn-underline mb-2"
                    @click="scrollToElement('planning-period-' + period.id)"
                >
                    {{ period.title }}
                </button>
                <button class="btn btn-underline mb-2" @click="changePeriodNow">
                    {{ t("Now") }}
                </button>
            </div>

            <OctopusTabsPanel
                :tab="daySelected"
                :prefix
                :content-focusable="!loading && !error && !!planningLength[daySelected]"
            >
                <ClassicLoading
                    :loading-text="loading ? t('Loading content ...') : undefined"
                    :error-text="error ? t(`Error`) : undefined"
                />
                <template v-if="!loading && !error">
                    <template v-if="planningLength[daySelected]">
                        <div
                            v-for="period in periodOfDay"
                            :key="period.id"
                        >
                            <template v-if="planning[daySelected][period.id].length">
                                <component
                                    :is="periodHeading"
                                    :id="'planning-period-' + period.id"
                                    class="h3 fw-bold my-3 pb-2 border-bottom border-primary text-primary"
                                >
                                    {{ period.title }}
                                </component>
                                <div
                                    v-for="planningItem in planning[daySelected][period.id]"
                                    :id="
                                        'planning-occurrence-' +
                                            planningItem.occurrenceId +
                                            '' +
                                            planningItem.liveId
                                    "
                                    :key="planningItem.occurrenceId + '' + planningItem.liveId"
                                    class="d-flex align-items-center mb-3"
                                >
                                    <time :datetime="planningItem.startDate" class="program-item-date fw-bold flex-shrink-0">
                                        {{ dateDisplay(planningItem.startDate) }}
                                    </time>
                                    <router-link
                                        class="d-flex align-items-center flex-nowrap text-dark"
                                        :to="{
                                            name: 'podcast',
                                            params: { podcastId: planningItem.podcastId },
                                        }"
                                        :title="t('Episode name page', { name: planningItem.title })"
                                    >
                                        <img
                                            :src="useProxyImageUrl(planningItem.podcastData.imageUrl, '150')"
                                            width="150"
                                            height="150"
                                            class="m-2 program-item-img"
                                            aria-hidden="true"
                                            alt=""
                                            loading="lazy"
                                            :title="t('Episode name image', { name: planningItem.podcastData.title })"
                                        >
                                        <div class="d-flex flex-column">
                                            <div class="d-flex align-items-center mb-2">
                                                <div
                                                    v-if="planningItem.liveId"
                                                    class="bg-complementary text-white p-1 me-1"
                                                >
                                                    {{ t("Live") }}
                                                </div>
                                                <div class="flex-grow-1 fw-bold">
                                                    {{ planningItem.podcastData.title }}
                                                </div>
                                            </div>
                                        </div>
                                    </router-link>
                                </div>
                            </template>
                        </div>
                    </template>
                    <div v-else-if="!showMoreOccurrencesIndicator" class="text-center">
                        {{ t("No programming") }}
                    </div>

                    <div v-if="showMoreOccurrencesIndicator" class="more-indicator">
                        {{ t('Radio Planning - More to come') }}
                    </div>
                </template>
            </OctopusTabsPanel>
        </div>
    </section>
</template>

<script setup lang="ts">
import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
import classicApi from "../../../api/classicApi";
import {useImageProxy} from "../../composable/useImageProxy";
import ClassicLoading from "../../form/ClassicLoading.vue";
import { computed, nextTick, onMounted, ref, Ref } from "vue";
import { Canal } from "@/stores/class/radio/canal";
import { PlanningOccurrence } from "@/stores/class/radio/recurrence";
import { PlanningLive } from "@/stores/class/radio/live";
import { useI18n } from "vue-i18n";
import OctopusTabsList from "@/components/nav/OctopusTabsList.vue";
import OctopusTabsPanel from "@/components/nav/OctopusTabsPanel.vue";
import { TabItem, useOctopusTabs } from "@/components/composable/nav/useOctopusTabs";
import { radioApi } from "@/api";

interface Day extends TabItem {
    dayOfWeek: string;
    iso: string;
    current?: 'date';
}

//Props 
const props = defineProps({
    radio: { default: undefined, type: Object as () => Canal },
    /**
     * Id of an existing heading titling the planning (e.g. the page's h1):
     * replaces the component's own h2, the period headings become h2
     */
    labelledBy: { default: undefined, type: String },
})

//Data 
const planning: Ref<{
    [key: number]: {
        morning: Array<PlanningOccurrence | PlanningLive>;
        afternoon: Array<PlanningOccurrence | PlanningLive>;
        evening: Array<PlanningOccurrence | PlanningLive>;
    };
}> = ref({});
const planningLength: Ref<{ [key: number]: number }> = ref({});
const daySelected = ref(dayjs().valueOf());
const arrayDays: Ref<Array<Day>> = ref([]);
const loading = ref(true);
const error = ref(false);
const hasMoreOccurrences = ref(false);


//Composables
const { t } = useI18n();
const { useProxyImageUrl } = useImageProxy();
const { prefix } = useOctopusTabs();

const MORNING_CUTOFF = 14;
const AFTERNOON_CUTOFF = 19;

//Computed
/** Period headings are one level below the planning's title */
const periodHeading = computed(() => props.labelledBy ? 'h2' : 'h3');
const periodOfDay = computed(() => {
    return [{
        id: "morning",
        title: t("Morning")
    }, {
        id: "afternoon",
        title: t("Afternoon")
    }, {
        id: "evening",
        title: t("Evening")
    }];
});

const showMoreOccurrencesIndicator = computed((): boolean => {
    if (!hasMoreOccurrences.value) {
        return false;
    }

    const day = dayjs(daySelected.value);
    let lastDayIdx = arrayDays.value.length - 1;
    while (lastDayIdx >= 0) {
        const currentDay = arrayDays.value[lastDayIdx];
        if (planningLength.value[currentDay.id as number] > 0) {
            break;
        }
        lastDayIdx--;
    }

    // No day has content, all of it is still to come
    if (lastDayIdx < 0) {
        return true;
    }

    const lastDay = dayjs(arrayDays.value[lastDayIdx].id);
    return !lastDay.isAfter(day);
});

createArrayDays();
onMounted(fetchOccurrences);

//Mounted
function scrollToElement(id: string) {
    const element = document.getElementById(id);
    if (element) {
        const yOffset = -110;
        const y =
            element.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
    }
}
function changePeriodNow() {
    const now = dayjs();
    if (!dayjs(daySelected.value).isSame(now, "day")) {
        daySelected.value = dayjs().startOf('day').valueOf();
    }

    nextTick(() => {
        if (!planningLength.value[daySelected.value]) {
            return;
        }
        const arrayOccurrences = Object.values(
            planning.value[daySelected.value],
        ).reduce((r, c) => r.concat(c), []);
        let selectedOccurrence = arrayOccurrences[0];
        for (const occ of arrayOccurrences) {
            selectedOccurrence = occ;
            if (dayjs(occ.endDate).isAfter(now)) {
                break;
            }
        }
        scrollToElement(
            "planning-occurrence-" +
                selectedOccurrence.occurrenceId +
                "" +
                selectedOccurrence.liveId,
        );
    });
}

function getPeriod(): [Dayjs, Dayjs] {
    const start = dayjs().startOf("week");
    const end = dayjs().add(2, 'weeks').startOf("week");

    return [start, end];
}

function createArrayDays() {
    // Display this week, plus the next
    const[start, end] = getPeriod();
    let current = start;
    const today = dayjs().startOf('day');

    daySelected.value = today.valueOf();

    while (current.isBefore(end)) {
        arrayDays.value.push({
            label: current.format("D/MM"),
            dayOfWeek: current.format("dddd"),
            id: current.valueOf(),
            iso: current.format("MM-DD"),
            current: current.isSame(today, 'day') ? 'date' : undefined
        });

        current = current.add(1, 'day');
    }
}

async function fetchOccurrencesAndLives(): Promise<Array<PlanningOccurrence|PlanningLive>> {
    const [start, end] = getPeriod();
    const from = start.toISOString();
    const to = end.toISOString();

    const params = {
        canalId: props.radio?.id,
        from,
        to,
    };

    const occurrencesPromise = radioApi.getPlanning(props.radio!.id, start, end);

    const livesPromise = classicApi.fetchData<Array<PlanningOccurrence>>({
        api: 14,
        path: "live/list",
        parameters: params
    });

    const [occurrenceData, lives] = await Promise.all([
        occurrencesPromise,
        livesPromise
    ]);

    const occurrences = occurrenceData.occurrences;
    hasMoreOccurrences.value = occurrenceData.hasMore === true;

    if (!lives.length) {
        return occurrences;
    }

    const all = occurrences.concat(lives);
    return all.sort((a, b) => {
        if (a.startDate > b.startDate) {
            return 1;
        }
        return b.startDate > a.startDate ? -1 : 0;
    });
}

async function fetchOccurrences(): Promise<void> {
    planning.value = [];
    planningLength.value = [];
    loading.value = true;
    error.value = false;

    try {
        const occurrences = await fetchOccurrencesAndLives();
        for (const occ of occurrences) {
            // Ignore occurrences with no podcast
            if (!occ.podcastId) {
                continue;
            }

            // Find period of day
            const periodDayIndex = getPeriodDayFor(occ.startDate);

            // Find day
            const day = dayjs(occ.startDate).startOf('day').valueOf();
            if (!(day in planning.value)) {
                planning.value[day] = {
                    morning: [],
                    afternoon: [],
                    evening: []
                }
            }
            if (!(day in planningLength.value)) {
                planningLength.value[day] = 0;
            }

            switch (periodOfDay.value[periodDayIndex].id) {
            case "morning":
                planning.value[day].morning.push(occ);
                break;
            case "afternoon":
                planning.value[day].afternoon.push(occ);
                break;
            case "evening":
                planning.value[day].evening.push(occ);
                break;
            default:
                break;
            }
            planningLength.value[day] += 1;
        }
    } catch(e) {
        error.value = true;
        console.error(e);
    }
    loading.value = false;
}

function getPeriodDayFor(date: string): number {
    const hour = dayjs(date).hour();
    if (hour < MORNING_CUTOFF) {
        return 0;
    }
    if (hour < AFTERNOON_CUTOFF) {
        return 1;
    }
    return 2;
}

function dateDisplay(date: Date): string {
    return dayjs(date).format("HH:mm");
}
</script>

<style scoped lang="scss">
.program-item-date {
    width: 100px;
    font-size: 1.1rem;

    @media (width <= 960px) {
        font-size: 0.8rem;
    }
}

.program-item-img{
    @media (width <= 960px) {
        width: 80px;
        height: 80px;
        margin: 0.5rem 0.5rem 0 0 !important;
    }
}

.more-indicator {
    font-weight: 600;
    background: var(--octopus-primary-really-transparent);
    color: var(--octopus-color-text);
    margin: 2rem 2rem 0;
    padding: 0.5rem 1rem;
    text-align: center;
}
</style>
