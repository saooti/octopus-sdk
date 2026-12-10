import {useErrorHandler} from "./useErrorHandler";
import { useFilterStore } from "../../stores/FilterStore";
import { useSaveFetchStore } from "../../stores/SaveFetchStore";
import { state } from "../../stores/ParamSdkStore";
import classicApi from "../../api/classicApi";
import { Rubriquage } from "@/stores/class/rubrique/rubriquage";
import { useRoute, useRouter } from "vue-router";
import { AxiosError } from "axios";
import { waitForNavigation } from "../../router/pendingNavigation";
export const useOrganisationFilter= ()=>{

    const {handle403} = useErrorHandler();

    const filterStore = useFilterStore();
    const saveFetchStore = useSaveFetchStore();

    const route = useRoute();
    const router = useRouter();
 
    async function  selectOrganisation(organisationId: string): Promise<void> {
        try {
            const getOrgaData = saveFetchStore.getOrgaData(organisationId);
            const fetchData = classicApi.fetchData<Array<Rubriquage>>({
                api: 0,
                path:"rubriquage/find/" + organisationId,
                parameters:{
                    sort: "HOMEPAGEORDER",
                    homePageOrder: true,
                },
                specialTreatement:true
            });
            const getOrgaLive = saveFetchStore.getOrgaLiveEnabled(organisationId);

            const [response, data, isLive] = await Promise.all([getOrgaData, fetchData, getOrgaLive]);
      
            filterStore.filterUpdateOrga({
                orgaId: organisationId,
                imgUrl: response.imageUrl,
                name: response.name,
                rubriquageArray: data.filter((element: Rubriquage) => {
                    return element.rubriques.length;
                }),
                isLive: isLive,
            });
            if(!state.generalParameters.podcastmaker){
                // Pushing now would cancel the navigation the user is waiting for
                await waitForNavigation(router);
                const queries = route.query;
                router.push({
                    query: { ...queries, ...{ productor: organisationId, o:undefined } },
                });
            }
        } catch (error) {
            handle403(error as AxiosError);
        }
    }

    function removeSelectedOrga(): void {
        if (route.query.productor) {
            router.push({
                query: { ...route.query, ...{ productor: undefined } },
            });
        }
        filterStore.filterUpdateOrga({ orgaId: undefined });
    }

    return {
        selectOrganisation,
        removeSelectedOrga
    }
}
