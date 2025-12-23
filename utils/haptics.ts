export const triggerHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') => {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    switch (type) {
      case 'light':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(20);
        break;
      case 'heavy':
        navigator.vibrate(30);
        break;
      case 'success':
        navigator.vibrate([10, 50, 10]);
        break;
      case 'warning':
        navigator.vibrate([20, 100, 20]);
        break;
      case 'error':
        navigator.vibrate([30, 100, 30, 100, 30]);
        break;
    }
  }
};

export const triggerSelectionHaptic = () => triggerHaptic('light');
export const triggerImpactHaptic = () => triggerHaptic('medium');
export const triggerNotificationHaptic = (type: 'success' | 'warning' | 'error') => triggerHaptic(type);
