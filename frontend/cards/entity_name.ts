import type { HomeAssistant } from "../hass-frontend/src/types";

/**
 * Returns the entity's own display name (via HA's formatEntityName) to omit
 * device-name prefixes, falling back to friendly_name then entityId.
 */
export function entityDisplayName(hass: HomeAssistant | undefined, entityId: string): string {
    const stateObj = hass?.states?.[entityId];
    if (!stateObj) return entityId;

    if (typeof hass?.formatEntityName === "function") {
        const formatted = hass.formatEntityName(stateObj, { type: "entity" });
        if (formatted) return formatted;
    }

    return stateObj.attributes?.friendly_name || entityId;
}
