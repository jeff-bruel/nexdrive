// Bus d'alertes impératif façon SweetAlert : appelable depuis n'importe où
// (écrans, services API) sans passer par un contexte React.
//
//   import { alerts } from '../components/alerts/alertBus';
//   alerts.success('Trajet publié', 'Votre trajet est en ligne.');
//   const ok = await alerts.confirm('Supprimer ?', 'Action irréversible');
//
// L'affichage est géré par <SweetAlertHost/> monté une seule fois dans App.js.

let listener = null;
let counter = 0;

export function registerAlertHost(fn) {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
}

function emit(config) {
  return new Promise((resolve) => {
    if (!listener) {
      resolve(false);
      return;
    }
    listener({ id: ++counter, resolve, ...config });
  });
}

export const alerts = {
  success: (title, message, opts = {}) =>
    emit({ type: 'success', title, message, confirmText: 'OK', ...opts }),
  error: (title, message, opts = {}) =>
    emit({ type: 'error', title, message, confirmText: 'OK', ...opts }),
  info: (title, message, opts = {}) =>
    emit({ type: 'info', title, message, confirmText: 'OK', ...opts }),
  confirm: (title, message, opts = {}) =>
    emit({
      type: 'confirm',
      title,
      message,
      showCancel: true,
      confirmText: 'Confirmer',
      cancelText: 'Annuler',
      ...opts,
    }),
};

export default alerts;
