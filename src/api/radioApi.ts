import { Ambiance, Canal } from "../stores/class/radio/canal";
import classicApi from "./classicApi";
import { ModuleApi } from "./apiConnection";
import { Dayjs } from "dayjs";
import { PlanningOccurrence } from "@/stores/class/radio/recurrence";

/**
 * Retrieve a radio canal by its id
 * @param radioId Id of the radio to retrieve
 * @returns The canal data
 */
async function get(radioId: number): Promise<Canal> {
    return classicApi.fetchData<Canal>({
        api: ModuleApi.RADIO,
        path: `canal/${radioId}`
    });
}

/**
 * Retrieve all radio canal by organisation
 * @param organisationId Id of the organisation
 * @returns The list of canal data
 */
async function getAll(organisationId: string): Promise<Array<Canal>> {
    return await classicApi.fetchData<Array<Canal>>({
        api: ModuleApi.RADIO,
        path: "canal/orga/" + organisationId + "/"
    });
}

/**
 * Set the default ambiance for the given canal
 * @param canalId ID of the canal to change
 * @param ambiance New ambiance settings
 * @returns The modified ambiance
 */
async function setDefaultAmbiance(canalId: number, ambiance: Ambiance): Promise<Ambiance> {
    return await classicApi.putData<Ambiance>({
        api: ModuleApi.RADIO,
        path: `ambiance/canal/${canalId}/default`,
        dataToSend: ambiance
    });
}

interface RadioPlanning {
    /** The occurences of the radio for the given period */
    occurrences: Array<PlanningOccurrence>;
    /** Indicate that more occurences exist but exceed the limit */
    hasMore?: boolean;
}

async function getPlanning(canalId: number, from: Dayjs, to: Dayjs): Promise<RadioPlanning> {
    return classicApi.fetchData<RadioPlanning>({
        api: ModuleApi.RADIO,
        path: "planning/occurrence",
        parameters: {
            canalId,
            from: from.toISOString(),
            to: to.toISOString(),
        }
    });
}

export const radioApi = {
    get,
    getAll,
    setDefaultAmbiance,
    getPlanning
};
