import { describe, expect, it, vi } from "vitest";
import type { HassEntity } from "home-assistant-js-websocket";
import type { HomeAssistant } from "../hass-frontend/src/types";
import { entityDisplayName } from "./entity_name";

function makeState(entityId: string, friendlyName?: string): HassEntity {
    return {
        entity_id: entityId,
        state: "on",
        last_changed: "2026-01-01T00:00:00Z",
        last_updated: "2026-01-01T00:00:00Z",
        attributes: friendlyName !== undefined ? { friendly_name: friendlyName } : {},
        context: { id: "ctx", parent_id: null, user_id: null },
    };
}

function makeHass(
    states: Record<string, HassEntity>,
    formatEntityName?: HomeAssistant["formatEntityName"],
): HomeAssistant {
    return { states, formatEntityName } as unknown as HomeAssistant;
}

describe("entityDisplayName", () => {
    it("returns the entity's own name via formatEntityName without device prefix", () => {
        const entityId = "binary_sensor.rsc_door_bedroom_contact";
        const stateObj = makeState(entityId, "Půda obývák Dveře ložnice");
        const formatEntityName = vi.fn().mockReturnValue("Dveře ložnice");
        const hass = makeHass({ [entityId]: stateObj }, formatEntityName);

        expect(entityDisplayName(hass, entityId)).toBe("Dveře ložnice");
        expect(formatEntityName).toHaveBeenCalledWith(stateObj, { type: "entity" });
    });

    it("returns the device name from formatEntityName when the entity has no own name", () => {
        const entityId = "binary_sensor.shelter_door";
        const stateObj = makeState(entityId, "Dveře úkryt");
        const formatEntityName = vi.fn().mockReturnValue("Dveře úkryt");
        const hass = makeHass({ [entityId]: stateObj }, formatEntityName);

        expect(entityDisplayName(hass, entityId)).toBe("Dveře úkryt");
        expect(formatEntityName).toHaveBeenCalledWith(stateObj, { type: "entity" });
    });

    it("falls back to friendly_name, then entityId when formatEntityName returns empty string", () => {
        const formatEntityName = vi.fn().mockReturnValue("");

        const withFriendly = "binary_sensor.window_kitchen";
        const withoutFriendly = "binary_sensor.window_empty";
        const missingFriendly = "binary_sensor.window_missing";
        const hass = makeHass(
            {
                [withFriendly]: makeState(withFriendly, "Okno kuchyně"),
                [withoutFriendly]: makeState(withoutFriendly, ""),
                [missingFriendly]: makeState(missingFriendly),
            },
            formatEntityName,
        );

        expect(entityDisplayName(hass, withFriendly)).toBe("Okno kuchyně");
        expect(entityDisplayName(hass, withoutFriendly)).toBe(withoutFriendly);
        expect(entityDisplayName(hass, missingFriendly)).toBe(missingFriendly);
    });

    it("falls back to friendly_name, then entityId when formatEntityName is unavailable", () => {
        const withFriendly = "binary_sensor.front_door";
        const withoutFriendly = "binary_sensor.back_door";
        const missingFriendly = "binary_sensor.side_door";
        const hass = makeHass({
            [withFriendly]: makeState(withFriendly, "Vchodové dveře"),
            [withoutFriendly]: makeState(withoutFriendly, ""),
            [missingFriendly]: makeState(missingFriendly),
        });

        expect(entityDisplayName(hass, withFriendly)).toBe("Vchodové dveře");
        expect(entityDisplayName(hass, withoutFriendly)).toBe(withoutFriendly);
        expect(entityDisplayName(hass, missingFriendly)).toBe(missingFriendly);
    });

    it("returns entityId when entity is missing from hass.states or hass is undefined", () => {
        const formatEntityName = vi.fn();
        const hass = makeHass({}, formatEntityName);

        expect(entityDisplayName(hass, "binary_sensor.unknown")).toBe("binary_sensor.unknown");
        expect(entityDisplayName(undefined, "binary_sensor.unknown")).toBe("binary_sensor.unknown");
        expect(formatEntityName).not.toHaveBeenCalled();
    });
});
