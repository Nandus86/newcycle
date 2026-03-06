export const RECAPTCHA_ACTIONS = {
  contactForm: "contact_form",
  quoteRequest: "quote_request",
} as const;

export type RecaptchaAction =
  (typeof RECAPTCHA_ACTIONS)[keyof typeof RECAPTCHA_ACTIONS];
