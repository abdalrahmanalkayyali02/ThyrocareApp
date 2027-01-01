export const THEMES = ['teal', 'blue', 'indigo', 'violet', 'emerald'] as const;

export const DEFAULT_SETTINGS = {
  siteName: 'Thyrocare',
  logoUrl: '',
  theme: 'teal' as (typeof THEMES)[number],
  /** Public address used in QR codes. Empty: the address in the browser. */
  siteUrl: '',
  showQr: true,
  heroBadge: 'Thyroid health awareness',
  warningTitle: 'Know the warning signs',
  warningText: 'See which thyroid symptoms need urgent or emergency care.',
  disclaimer:
    'This information is for education only. It does not replace professional medical advice, diagnosis or treatment. For severe or emergency symptoms, seek immediate medical attention.',
};
