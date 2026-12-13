export type FormState = {
  error?: string;
  message?: string;
  /** E-mail a que o aviso se refere (para oferecer o reenvio da confirmação). */
  email?: string;
  /** A conta existe, mas o e-mail ainda não foi confirmado. */
  naoConfirmado?: boolean;
};
