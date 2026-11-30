(function () {
    "use strict";

    const endpoint =
        "https://onda-viva-evolution-cloud.ondaviva-evolution.workers.dev/chat";

    let cooldown = 0;

    window.EvolutionHybrid = {
        version: "2.0",

        async ask(message, history = [], localFallback = null) {

            if (navigator.onLine && Date.now() >= cooldown) {
                try {
                    const r = await fetch(endpoint, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            message: String(message).slice(0, 2000),
                            history: history.slice(-4)
                        }),
                        signal: AbortSignal.timeout(25000)
                    });

                    if (r.status === 429) {
                        cooldown = Date.now() + 60000;
                    }

                    if (!r.ok) {
                        throw new Error("Cloud HTTP " + r.status);
                    }

                    const data = await r.json();

                    if (!data.response) {
                        throw new Error("Respuesta vacia");
                    }

                    return {
                        response: data.response,
                        engine: data.engine || "Evolution Cloud",
                        model: data.model,
                        cloud: true
                    };

                } catch (error) {
                    console.warn("Evolution Cloud fallback:", error);
                }
            }

            if (typeof localFallback === "function") {
                const result = await localFallback(message, history);

                return typeof result === "string"
                    ? {
                        response: result,
                        engine: "Evolution Local",
                        cloud: false
                    }
                    : {
                        ...result,
                        cloud: false
                    };
            }

            return {
                response: "La IA remota no esta disponible. Puedes continuar usando la bitacora y las funciones locales.",
                engine: "Evolution Offline",
                cloud: false
            };
        }
    };
})();