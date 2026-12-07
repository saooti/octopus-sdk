import { Mix } from "../../stores/class/radio/mix";
import { useAuthStore } from "../../stores/AuthStore";
import type { Emission } from "../../stores/class/general/emission";
import type { Podcast } from "../../stores/class/general/podcast";
import { PlaylistMedia } from "../../stores/class/radio/playlistMedia";
import { Cartouchier } from "../../stores/class/cartouchier/cartouchier";
import { Media } from "../../stores/class/general/media";
import { Conference } from "../../stores/class/conference/conference";
import { Rubrique } from "@/stores/class/rubrique/rubrique";
import { Rubriquage } from "@/stores/class/rubrique/rubriquage";

type Role =
    'ADMIN'|'ORGANISATION'|
    'PRODUCTION'|'RESTRICTED_PRODUCTION'|'PODCAST_CRUD'|'PODCAST_VALIDATION'|
    'PLAYLISTS'|'ANIMATION'|'RESTRICTED_ANIMATION'|'RADIO'|'LIVE'|
    'EDITION'
    ;

export enum ActionRight {
    /** User can perform the action */
    Allowed = 'allowed',
    /** User lacks the required role */
    DeniedNoRight = 'no_right',  
    /** User has a restricted role but does not own the resource **/
    DeniedNotOwner = 'not_owner',
    /** User is scoped to specific rubriques */
    DeniedInsufficientScope = 'no_scope'
}

// Constraint type for the object passed to deriveCanFunctions.
// any[] is intentional: it allows functions with any parameter signature to satisfy
// the constraint while still enforcing that the return type is ActionRight.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SyncRightFns = Record<string, (...args: any[]) => ActionRight>;

// Maps every key of the form `get${A}Right` to `can${A}`, preserving the parameter
// types of the original function but changing the return type to boolean.
// Keys that do not match the naming convention are dropped (mapped to never).
type CanFns<T extends SyncRightFns> = {
    [K in keyof T as K extends `get${infer A}Right` ? `can${A}` : never]:
    T[K] extends (...args: infer P) => ActionRight ? (...args: P) => boolean : never;
};

/**
 * Generates boolean shortcut functions from a set of `getRightXxx` functions.
 *
 * Convention: `get${Action}Right(…args) → ActionRight`
 *         becomes `can${Action}(…args) → boolean`
 *
 * The generated function returns true when the underlying getRightXxx returns
 * ActionRight.Allowed, and false otherwise. This means callers that only need
 * a simple yes/no answer can use canXxx(), while callers that need the specific
 * denial reason (DeniedNoRight vs DeniedNotOwner) can call getRightXxx() directly.
 *
 * Only synchronous functions should be passed here; async rights functions must
 * be wrapped manually.
 */
function deriveCanFunctions<T extends SyncRightFns>(fns: T): CanFns<T> {
    const result = {} as CanFns<T>;
    for (const key of Object.keys(fns) as (keyof T & string)[]) {
        if (key.startsWith('get') && key.endsWith('Right')) {
            const canKey = `can${key.slice(3, -5)}` as keyof CanFns<T>;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (result as any)[canKey] = (...args: unknown[]) =>
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (fns as any)[key](...args) === ActionRight.Allowed;
        }
    }
    return result;
}

/**
 * Composable to manage rights.
 * Based on AuthStore, but converts roles to easily usable tests for various
 * actions.
 */
export const useRights = () => {
    const authStore = useAuthStore();

    function roleContainsAny(...roles: Role[]): boolean {
        return (authStore.authRole as Role[]).findIndex((r: Role) => roles.includes(r)) > -1;
    }

    function hasSufficientScope(elementRubriques: Array<number> = [], parentRubriques: Array<number> = []): boolean {
        const ids = elementRubriques.concat(parentRubriques);
        const scope = authStore.userScope;
        if (scope.length === 0) {
            return true;
        }

        for (const id of scope) {
            if (ids.includes(id)) {
                return true;
            }
        }

        return false;
    }

    ////////////////////////////
    // Emission rights
    ////////////////////////////
    function getCreateEmissionRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RESTRICTED_PRODUCTION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getCreateImportEmissionRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'EDITION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditEmissionRight(emission: Emission): ActionRight {
        if (!hasSufficientScope(emission.rubriqueIds)) {
            return ActionRight.DeniedInsufficientScope;
        }

        if (
            (!emission.emissionId && getCreateEmissionRight() === ActionRight.Allowed) ||
            roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')
        ) {
            return ActionRight.Allowed;
        }

        if (roleContainsAny('RESTRICTED_PRODUCTION')) {
            return emission.createdByUserId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        return ActionRight.DeniedNoRight;
    }

    function getEditImportEmissionRight(emission: Emission): ActionRight {
        if (!hasSufficientScope(emission.rubriqueIds)) {
            return ActionRight.DeniedInsufficientScope;
        }

        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'EDITION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getDeleteEmissionRight(emission: Emission): ActionRight {
        // In case of restricted production, it will only delete podcasts
        // created by user, and delete the emission only if empty afterwards
        if (roleContainsAny('ADMIN', 'ORGANISATION')) {
            return ActionRight.Allowed;
        } else if (roleContainsAny('PRODUCTION', 'RESTRICTED_PRODUCTION')) {
            return hasSufficientScope(emission.rubriqueIds)
                ? ActionRight.Allowed
                : ActionRight.DeniedInsufficientScope;
        } else {
            return ActionRight.DeniedNoRight;
        }
    }

    function getEditCommentsConfigEmissionRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    // Podcast rights
    function getCreatePodcastRight(emission?: Emission): ActionRight {
        if(roleContainsAny('ADMIN', 'ORGANISATION')) {
            return ActionRight.Allowed;
        } else if (roleContainsAny('PRODUCTION', 'PODCAST_CRUD', 'RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION')) {
            return !emission || hasSufficientScope(emission.rubriqueIds)
                ? ActionRight.Allowed
                : ActionRight.DeniedInsufficientScope;
        } else {
            return ActionRight.DeniedNoRight;
        }
    }

    function getDuplicatePodcastRight(): ActionRight {
        // Same as creation but notably without PODCAST_CRUD
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditPodcastRight(podcast: Podcast): ActionRight {
        if (!hasSufficientScope(podcast.rubriqueIds, podcast.emission.rubriqueIds)) {
            return ActionRight.DeniedInsufficientScope;
        }

        if (roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')) {
            return ActionRight.Allowed;
        }
        if (roleContainsAny('RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION')) {
            return podcast.createdByUserId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        if (roleContainsAny('PODCAST_CRUD')) {
            return podcast.valid === false && podcast.publisher?.userId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        return ActionRight.DeniedNoRight;
    }

    function getDeletePodcastRight(podcast: Podcast): ActionRight {
        return getEditPodcastRight(podcast);
    }

    function getValidatePodcastRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'PODCAST_VALIDATION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditCommentsConfigPodcastRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    ////////////////////////////
    // Playlist rights
    ////////////////////////////
    function getCreatePlaylistRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PLAYLISTS')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditPlaylistRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PLAYLISTS')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getDeletePlaylistRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PLAYLISTS')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    ////////////////////////////
    // Participant rights
    ////////////////////////////
    function getCreateParticipantRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RESTRICTED_PRODUCTION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    async function getParticipantEditRight(participantId: number|undefined): Promise<ActionRight> {
        // New participants can be edited, and also with sufficient rights
        return (!participantId || roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RESTRICTED_PRODUCTION'))
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    async function canEditParticipant(participantId: number|undefined): Promise<boolean> {
        return await getParticipantEditRight(participantId) === ActionRight.Allowed;
    }

    async function canDeleteParticipant(participantId: number|undefined): Promise<boolean> {
        return await getParticipantEditRight(participantId) === ActionRight.Allowed;
    }

    ////////////////////////////
    // Rubriques/rubriquage rights
    ////////////////////////////
    function getCreateRubriquesRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'EDITION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    function getEditRubriquesRight(_element: Rubrique|Rubriquage): ActionRight {
        return getCreateRubriquesRight();
    }

    ////////////////////////////
    // Aggregator rights
    ////////////////////////////
    function getCreateAggregatorRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditAggregatorRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getDeleteAggregatorRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    ////////////////////////////
    // Cartouchier rights
    ////////////////////////////
    function getCreateCartouchierRight(): ActionRight {
        return roleContainsAny(
            'ADMIN', 'ORGANISATION', 'PRODUCTION', 'RADIO', 'ANIMATION',
            'PODCAST_CRUD', 'RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION'
        )
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditCartouchierRight(element: Cartouchier): ActionRight {
        if (roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RADIO', 'ANIMATION')) {
            return ActionRight.Allowed;
        }
        if (roleContainsAny('RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION', 'PODCAST_CRUD')) {
            return element.ownerId !== undefined && element.ownerId !== null && element.ownerId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        return ActionRight.DeniedNoRight;
    }

    function getDeleteCartouchierRight(element: Cartouchier): ActionRight {
        return getEditCartouchierRight(element);
    }

    ////////////////////////////
    // PlaylistMedia rights
    ////////////////////////////
    function getCreatePlaylistMediaRight(): ActionRight {
        return roleContainsAny(
            'ADMIN', 'ORGANISATION', 'PRODUCTION', 'RADIO', 'ANIMATION',
            'PODCAST_CRUD', 'RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION'
        )
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditPlaylistMediaRight(element: PlaylistMedia): ActionRight {
        if (roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RADIO', 'ANIMATION')) {
            return ActionRight.Allowed;
        }
        if (roleContainsAny('RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION', 'PODCAST_CRUD')) {
            return element.ownerId !== undefined && element.ownerId !== null && element.ownerId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        return ActionRight.DeniedNoRight;
    }

    function getDeletePlaylistMediaRight(element: PlaylistMedia): ActionRight {
        return getEditPlaylistMediaRight(element);
    }

    ////////////////////////////
    // Media rights
    ////////////////////////////
    function getCreateMediaRight(): ActionRight {
        return roleContainsAny(
            'ADMIN', 'ORGANISATION', 'PRODUCTION', 'RADIO', 'ANIMATION',
            'PODCAST_CRUD', 'RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION'
        )
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditMediaRight(element: Media): ActionRight {
        if (roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION', 'RADIO', 'ANIMATION')) {
            return ActionRight.Allowed;
        }
        if (roleContainsAny('RESTRICTED_PRODUCTION', 'RESTRICTED_ANIMATION', 'PODCAST_CRUD')) {
            return element.ownerId !== undefined && element.ownerId !== null && element.ownerId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        return ActionRight.DeniedNoRight;
    }

    function getDeleteMediaRight(element: Media): ActionRight {
        return getEditMediaRight(element);
    }

    ////////////////////////////
    // Mix rights
    ////////////////////////////
    function getCreateMixRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'RADIO')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    function getEditMixRight(_element: Mix): ActionRight {
        return getCreateMixRight();
    }

    function getDeleteMixRight(element: Mix): ActionRight {
        return getEditMixRight(element);
    }

    ////////////////////////////
    // Transcript/translation rights
    ////////////////////////////
    function getEditTranscriptRight(podcast: Podcast): ActionRight {
        if (!hasSufficientScope(podcast.rubriqueIds, podcast.emission.rubriqueIds)) {
            return ActionRight.DeniedInsufficientScope;
        }
        if (roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')) {
            return ActionRight.Allowed;
        }
        if (roleContainsAny('RESTRICTED_PRODUCTION', 'PODCAST_CRUD')) {
            return podcast.createdByUserId === authStore.authProfile?.userId
                ? ActionRight.Allowed
                : ActionRight.DeniedNotOwner;
        }
        return ActionRight.DeniedNoRight;
    }

    function getEditTranscriptVisibilityRight(podcast: Podcast): ActionRight {
        if (!hasSufficientScope(podcast.rubriqueIds, podcast.emission.rubriqueIds)) {
            return ActionRight.DeniedInsufficientScope;
        }

        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditTranslationRight(podcast: Podcast): ActionRight {
        return getEditTranscriptRight(podcast);
    }

    ////////////////////////////
    // Live
    ////////////////////////////
    function getAccessRecordingRight(conference: Conference, isLive: boolean): ActionRight {
        if (isLive) {
            return roleContainsAny('LIVE') ? ActionRight.Allowed : ActionRight.DeniedNoRight;
        } else {
            return roleContainsAny('ANIMATION', 'RESTRICTED_ANIMATION') ? ActionRight.Allowed : ActionRight.DeniedNoRight;
        }
    }

    ////////////////////////////
    // Other action rights
    ////////////////////////////
    function getEditCodeInsertPlayerRight(): ActionRight {
        return roleContainsAny('ADMIN', 'ORGANISATION')
            ? ActionRight.Allowed
            : ActionRight.DeniedNoRight;
    }

    function getEditChapteringRight(podcast: Podcast): ActionRight {
        return getEditPodcastRight(podcast);
    }

    function getCreatePromoVideoRight(podcast: Podcast): ActionRight {
        if (!hasSufficientScope(podcast.rubriqueIds, podcast.emission.rubriqueIds)) {
            return ActionRight.DeniedInsufficientScope;
        } else if (roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION')) {
            return ActionRight.Allowed;
        } else {
            return ActionRight.DeniedNoRight;
        }
    }

    function getEditPromoVideoRight(podcast: Podcast): ActionRight {
        return getCreatePromoVideoRight(podcast);
    }

    function getDeletePromoVideoRight(podcast: Podcast): ActionRight {
        return getCreatePromoVideoRight(podcast);
    }

    // View/utility checks — outside the action pattern
    function canSeeHistory(): boolean {
        return roleContainsAny('ADMIN', 'ORGANISATION');
    }

    function isRestrictedProduction(): boolean {
        return roleContainsAny('RESTRICTED_PRODUCTION') && !roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION');
    }

    const rightFns = {
        // Emissions
        getCreateEmissionRight,
        getCreateImportEmissionRight,
        getEditEmissionRight,
        getEditImportEmissionRight,
        getDeleteEmissionRight,
        getEditCommentsConfigEmissionRight,
        // Podcasts
        getCreatePodcastRight,
        getDuplicatePodcastRight,
        getEditPodcastRight,
        getDeletePodcastRight,
        getValidatePodcastRight,
        getEditCommentsConfigPodcastRight,
        // Playlists
        getCreatePlaylistRight,
        getEditPlaylistRight,
        getDeletePlaylistRight,
        // Participants (sync only)
        getCreateParticipantRight,
        // Rubriques/Rubriquages
        getCreateRubriquesRight,
        getEditRubriquesRight,
        // Aggregators
        getCreateAggregatorRight,
        getEditAggregatorRight,
        getDeleteAggregatorRight,
        // Cartouchier
        getCreateCartouchierRight,
        getEditCartouchierRight,
        getDeleteCartouchierRight,
        // PlaylistMedia
        getCreatePlaylistMediaRight,
        getEditPlaylistMediaRight,
        getDeletePlaylistMediaRight,
        // Media
        getCreateMediaRight,
        getEditMediaRight,
        getDeleteMediaRight,
        // Mix
        getCreateMixRight,
        getEditMixRight,
        getDeleteMixRight,
        // Translation/transcription
        getEditTranscriptRight,
        getEditTranscriptVisibilityRight,
        getEditTranslationRight,
        // Other
        getAccessRecordingRight,
        getEditCodeInsertPlayerRight,
        getEditChapteringRight,
        getCreatePromoVideoRight,
        getEditPromoVideoRight,
        getDeletePromoVideoRight
    };

    const canFns = deriveCanFunctions(rightFns);

    function canReadRSSRules(): boolean {
        return roleContainsAny('ADMIN', 'ORGANISATION', 'PRODUCTION');
    }

    function canEditRSSRules(): boolean {
        return canReadRSSRules();
    }

    return {
        ...rightFns,
        ...canFns,
        // Async participant (kept manually — async functions excluded from deriveCanFunctions)
        getParticipantEditRight,
        canEditParticipant,
        canDeleteParticipant,
        // RSS Rules (manual — outside the getRightXxx convention)
        canReadRSSRules,
        canEditRSSRules,
        // View/utility checks
        canSeeHistory,
        isRestrictedProduction,
    };
};
