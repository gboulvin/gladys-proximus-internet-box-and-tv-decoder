// -----------------------------------------------------------------------------
// Dashboard widget: the state of the Internet Box and of the TV decoder.
// Declared in the manifest `widgets`, registered by index.js with
// `gladys.onWidgetGet` / `gladys.onWidgetAction`.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { DEVICE_BLUEPRINTS, checkNow } from './devices/index.js';
import { FEATURE, lastKnown } from './devices/target.js';

const logger = createLogger({ name: 'widgets' });

export const PROXIMUS_STATUS_WIDGET = 'proximus_status';
const ACTIONS = { CHECK_NOW: 'check_now' };

const LABELS = {
  'internet-box': {
    en: 'Internet Box',
    fr: 'Internet Box',
    de: 'Internet Box',
    es: 'Internet Box',
  },
  'tv-decoder': {
    en: 'TV decoder',
    fr: 'Décodeur TV',
    de: 'TV-Decoder',
    es: 'Decodificador de TV',
  },
};

// Short on purpose: the core truncates a tile label to 24 characters.
const LATENCY_LABELS = {
  'internet-box': {
    en: 'Box latency',
    fr: 'Latence box',
    de: 'Box-Latenz',
    es: 'Latencia caja',
  },
  'tv-decoder': {
    en: 'Decoder latency',
    fr: 'Latence décodeur',
    de: 'Decoder-Latenz',
    es: 'Latencia decodificador',
  },
};

const STATUS = {
  online: {
    value: { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' },
    color: WIDGET_COLORS.SUCCESS,
  },
  offline: {
    value: { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
    color: WIDGET_COLORS.DANGER,
  },
  unknown: {
    value: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
    color: WIDGET_COLORS.NEUTRAL,
  },
};

export const WIDGETS = {
  [PROXIMUS_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${PROXIMUS_STATUS_WIDGET}`);
      const targets = DEVICE_BLUEPRINTS.filter((bp) => bp.isEnabled(config));
      const items = targets.map((bp) => {
        const known = lastKnown.get(bp.deviceExternalId(gladys));
        const state = known ? (known.online ? STATUS.online : STATUS.offline) : STATUS.unknown;
        return { label: LABELS[bp.key], icon: 'wifi', ...state };
      });
      return {
        ttl_seconds: 60,
        components: [
          // Live tiles follow the published states in real time.
          ...targets.map((bp) => ({
            type: 'value',
            label: LATENCY_LABELS[bp.key],
            icon: 'activity',
            device_feature: gladys.externalIds(bp.key, 'main').feature(FEATURE.LATENCY),
          })),
          { type: 'status', items },
          {
            type: 'button',
            label: {
              en: 'Check now',
              fr: 'Vérifier maintenant',
              de: 'Jetzt prüfen',
              es: 'Comprobar ahora',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.CHECK_NOW },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PROXIMUS_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.CHECK_NOW) {
        const results = await checkNow(gladys, config);
        const down = results.filter((r) => !r.online).length;
        return down === 0
          ? {
              en: 'Everything answers.',
              fr: 'Tout répond.',
              de: 'Alles antwortet.',
              es: 'Todo responde.',
            }
          : {
              en: `${down} device(s) not answering.`,
              fr: `${down} appareil(s) ne répondent pas.`,
              de: `${down} Gerät(e) antworten nicht.`,
              es: `${down} dispositivo(s) sin respuesta.`,
            };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
