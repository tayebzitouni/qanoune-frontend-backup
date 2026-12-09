import * as Yup from 'yup'

export const validateClientInfo = (isSubscription = false) =>
  Yup.object().shape({
    client: Yup.object().shape({
      firstName: Yup.string().required('Ce champ est requis'),
      lastName: Yup.string().required('Ce champ est requis'),
      email: Yup.string()
        .email('E-mail invalide')
        .required('Ce champ est requis'),
      phoneNumber: Yup.string().required('Ce champ est requis').min(3),
      country: isSubscription
        ? Yup.string().required('Le pays est requis pour le paiement')
        : Yup.string().optional(),
      city: isSubscription
        ? Yup.string().required('La ville est requise')
        : Yup.string().optional(),
      password: isSubscription
        ? Yup.string()
            .min(8, '8 caractères minimum')
            // Same rule as the server (features/accounts/signupRules): a password
            // it would refuse must be refused here, on this page, not on the next.
            .matches(/[a-zA-Z]/, 'Ajoutez au moins une lettre')
            .matches(/[0-9]/, 'Ajoutez au moins un chiffre')
            .required('Créez un mot de passe pour Mon espace')
        : Yup.string().optional(),
      confirmPassword: isSubscription
        ? Yup.string()
            .oneOf(
              [Yup.ref('password')],
              'Les mots de passe ne correspondent pas',
            )
            .required('Confirmez le mot de passe')
        : Yup.string().optional(),
    }),
    job: Yup.object().shape({
      productId: Yup.string().required('Ce champ est requis'),
    }),
    acceptTerms: Yup.bool().oneOf([true], 'Accepter les CGU est requis'),
    acceptPrivacy: Yup.bool().oneOf(
      [true],
      'Accepter la politique de confidentialité est requis',
    ),
    // No charter here: it is the professionals' charter (see the professional signup),
    // not something a client buying an e-service has to accept.
    acceptSales: Yup.bool().oneOf([true], 'Accepter les CGV est requis'),
  })

export const validateSingleFeature = Yup.object().shape({
  message: Yup.string().optional(),
  meta: Yup.object().shape({
    feature: Yup.string().required('Ce champ est requis'),
  }),
})
