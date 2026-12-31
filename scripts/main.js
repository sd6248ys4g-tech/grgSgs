
import { world, system } from "@minecraft/server";

const CONFIG = {
    range: 8,
    fov: 45,
    updateRate: 2
};

function getDistance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;

    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function getAngle(view, direction) {
    const dot =
        view.x * direction.x +
        view.y * direction.y +
        view.z * direction.z;

    const a = Math.sqrt(
        view.x ** 2 + view.y ** 2 + view.z ** 2
    );

    const b = Math.sqrt(
        direction.x ** 2 +
        direction.y ** 2 +
        direction.z ** 2
    );

    const cosine = Math.max(-1, Math.min(1, dot / (a * b)));

    return Math.acos(cosine) * 180 / Math.PI;
}

system.runInterval(() => {
    for (const player of world.getPlayers()) {
        const targets = player.dimension.getPlayers({
            location: player.location,
            maxDistance: CONFIG.range
        }).filter(target => target.id !== player.id);

        const view = player.getViewDirection();

        let bestTarget = null;
        let bestAngle = CONFIG.fov;

        for (const target of targets) {
            const direction = {
                x: target.location.x - player.location.x,
                y: target.location.y - player.location.y,
                z: target.location.z - player.location.z
            };

            const angle = getAngle(view, direction);

            if (angle < bestAngle) {
                bestAngle = angle;
                bestTarget = target;
            }
        }

        if (bestTarget) {
            player.onScreenDisplay.setActionBar(
                `§aTARGET: ${bestTarget.name} §7ANGLE: ${bestAngle.toFixed(1)}°`
            );
        }
    }
}, CONFIG.updateRate);
