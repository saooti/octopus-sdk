import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { flushPromises } from "@vue/test-utils";
import { createMemoryHistory, createRouter, Router } from "vue-router";
import { useOrganisationFilter } from "../../../src/components/composable/useOrganisationFilter";
import { trackNavigation } from "../../../src/router/pendingNavigation";

let router: Router;

vi.unmock("vue-router");
vi.mock("vue-router", async (importOriginal) => ({
    ...await importOriginal<typeof import("vue-router")>(),
    useRouter: () => router,
    useRoute: () => router.currentRoute.value
}));
vi.mock("../../../src/api/classicApi", () => ({
    default: { fetchData: vi.fn().mockResolvedValue([]) }
}));
vi.mock("../../../src/stores/SaveFetchStore", () => ({
    useSaveFetchStore: () => ({
        getOrgaData: vi.fn().mockResolvedValue({ name: "Orga", imageUrl: "" }),
        getOrgaLiveEnabled: vi.fn().mockResolvedValue(false)
    })
}));
vi.mock("../../../src/components/composable/useErrorHandler", () => ({
    useErrorHandler: () => ({ handle403: vi.fn() })
}));

describe("useOrganisationFilter", () => {
    const component = { render: () => null };
    /** Lets the guard of the "/slow" page go through */
    let release: () => void;

    beforeEach(async () => {
        setActivePinia(createPinia());
        router = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: "/", component },
                { path: "/slow", component }
            ]
        });
        trackNavigation(router);
        const gate = new Promise<void>((resolve) => release = resolve);
        router.beforeEach(async (to) => {
            if ("/slow" === to.path) {
                await gate;
            }
        });
        await router.push("/");
    });

    it("sets the productor of the current page", async () => {
        await useOrganisationFilter().selectOrganisation("orga");
        await flushPromises();

        expect(router.currentRoute.value.fullPath).toBe("/?productor=orga");
    });

    it("does not cancel the navigation in progress", async () => {
        const navigation = router.push("/slow");
        // The navigation is blocked in its guard before the organisation loads
        await flushPromises();
        const selection = useOrganisationFilter().selectOrganisation("orga");
        await flushPromises();
        release();

        expect(await navigation).toBeUndefined();
        await selection;
        await flushPromises();
        expect(router.currentRoute.value.fullPath).toBe("/slow?productor=orga");
    });
});
