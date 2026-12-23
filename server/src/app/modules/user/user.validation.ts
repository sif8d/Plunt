import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id.");

const nameSchema = z.string().trim().min(1, "Name is required.").max(50, "Name must be 50 characters or fewer.");

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters.")
  .max(30, "Username must be 30 characters or fewer.")
  .regex(/^[a-z0-9_.]+$/, "Username can only contain lowercase letters, numbers, periods, and underscores.")
  .transform(value => value.toLowerCase());

const emailSchema = z
  .email("Enter a valid email address.")
  .max(254, "Email must be 254 characters or fewer.")
  .transform(value => value.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "Password must be atleast 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

const bioSchema = z.string().trim().max(500, "Bio must be 500 characters or fewer.");

const countrySchema = z.enum([
  "AF",
  "AL",
  "DZ",
  "AD",
  "AO",
  "AG",
  "AR",
  "AM",
  "AU",
  "AT",
  "AZ",
  "BS",
  "BH",
  "BD",
  "BB",
  "BY",
  "BE",
  "BZ",
  "BJ",
  "BT",
  "BO",
  "BA",
  "BW",
  "BR",
  "BN",
  "BG",
  "BF",
  "BI",
  "CV",
  "KH",
  "CM",
  "CA",
  "CF",
  "TD",
  "CL",
  "CN",
  "CO",
  "KM",
  "CG",
  "CR",
  "CI",
  "HR",
  "CU",
  "CY",
  "CZ",
  "CD",
  "DK",
  "DJ",
  "DM",
  "DO",
  "EC",
  "EG",
  "SV",
  "GQ",
  "ER",
  "EE",
  "SZ",
  "ET",
  "FJ",
  "FI",
  "FR",
  "GA",
  "GM",
  "GE",
  "DE",
  "GH",
  "GR",
  "GD",
  "GT",
  "GN",
  "GW",
  "GY",
  "HT",
  "HN",
  "HU",
  "IS",
  "IN",
  "ID",
  "IR",
  "IQ",
  "IE",
  "IL",
  "IT",
  "JM",
  "JP",
  "JO",
  "KZ",
  "KE",
  "KI",
  "KW",
  "KG",
  "LA",
  "LV",
  "LB",
  "LS",
  "LR",
  "LY",
  "LI",
  "LT",
  "LU",
  "MG",
  "MW",
  "MY",
  "MV",
  "ML",
  "MT",
  "MH",
  "MR",
  "MU",
  "MX",
  "FM",
  "MD",
  "MC",
  "MN",
  "ME",
  "MA",
  "MZ",
  "MM",
  "NA",
  "NR",
  "NP",
  "NL",
  "NZ",
  "NI",
  "NE",
  "NG",
  "KP",
  "MK",
  "NO",
  "OM",
  "PK",
  "PW",
  "PS",
  "PA",
  "PG",
  "PY",
  "PE",
  "PH",
  "PL",
  "PT",
  "QA",
  "RO",
  "RU",
  "RW",
  "KN",
  "LC",
  "VC",
  "WS",
  "SM",
  "ST",
  "SA",
  "SN",
  "RS",
  "SC",
  "SL",
  "SG",
  "SK",
  "SI",
  "SB",
  "SO",
  "ZA",
  "KR",
  "SS",
  "ES",
  "LK",
  "SD",
  "SR",
  "SE",
  "CH",
  "SY",
  "TJ",
  "TZ",
  "TH",
  "TL",
  "TG",
  "TO",
  "TT",
  "TN",
  "TR",
  "TM",
  "TV",
  "UG",
  "UA",
  "AE",
  "GB",
  "US",
  "UY",
  "UZ",
  "VU",
  "VA",
  "VE",
  "VN",
  "YE",
  "ZM",
  "ZW",
  "AS",
  "AI",
  "AQ",
  "AW",
  "AX",
  "BL",
  "BM",
  "BQ",
  "BV",
  "CC",
  "CK",
  "CW",
  "CX",
  "EH",
  "FK",
  "FO",
  "GF",
  "GG",
  "GI",
  "GL",
  "GP",
  "GS",
  "GU",
  "HK",
  "HM",
  "IM",
  "IO",
  "JE",
  "XK",
  "KY",
  "MF",
  "MO",
  "MP",
  "MQ",
  "MS",
  "NC",
  "NF",
  "NU",
  "PF",
  "PM",
  "PN",
  "PR",
  "RE",
  "SH",
  "SJ",
  "SX",
  "TC",
  "TF",
  "TK",
  "TW",
  "UM",
  "VG",
  "VI",
  "WF",
  "YT",
]);

const dateOfBirthSchema = z.coerce
  .date()
  .refine(date => date.getTime() <= Date.now(), "Date of birth cannot be in the future.");

const genderEnum = z.enum(["male", "female", "prefer_not_to_say"]);
const themeEnum = z.enum(["light", "dark", "system"]);
const languageEnum = z.enum(["system", "ar", "en", "zh", "hi", "es", "fr", "pt", "ru", "de"]);
const deviceEnum = z.enum(["phone", "computer"]);
const cookiesEnum = z.enum(["necessary_only", "accept_all", "reject_all"]);
const userStatusEnum = z.enum(["active", "deleted", "deactive"]);

const avatarSchema = z.url("Enter a valid avatar URL.").optional();
const optionalUrlSchema = z.url("Enter a valid URL.").optional();

const personaleInfoSchema = z.object({
  name: nameSchema,
  username: usernameSchema,
  avatar: avatarSchema.optional(),
  bio: bioSchema.optional(),
});

const personalDetailsSchema = z.object({
  gender: genderEnum.default("prefer_not_to_say"),
  country: countrySchema,
  dateOfBirth: dateOfBirthSchema,
});

const yourContentNotificationsSchema = z.object({
  postLikes: z.boolean().default(true),
  postDislikes: z.boolean().default(true),
  postComments: z.boolean().default(true),
  postSaves: z.boolean().default(true),
});

const followerActivityNotificationsSchema = z.object({
  newFollowers: z.boolean().default(true),
  unfollows: z.boolean().default(true),
  followRequestConfirmation: z.boolean().default(true),
});

const logsNotificationsSchema = z.object({
  logins: z.boolean().default(true),
});

const activeSessionSchema = z.object({
  device: deviceEnum,
  browser: z.string().trim().min(1),
  location: z.string().trim().min(1),
  date: z.coerce.date(),
});

const sessionDeviceEnum = z.enum(["phone", "computer", "unknown"]);

const sessionSchema = z.object({
  device: sessionDeviceEnum,
  browser: z.string().trim().min(1).nullable(),
  location: z.string().trim().min(1).nullable(),
  date: z.coerce.date().nullable(),
});

const generalSettingsSchema = z.object({
  theme: themeEnum.default("system"),
  language: languageEnum.default("system"),
});

const notificationsSettingsSchema = z.object({
  enable: z.boolean().default(true),
  yourContent: yourContentNotificationsSchema.default({
    postLikes: true,
    postDislikes: true,
    postComments: true,
    postSaves: true,
  }),
  followerActivity: followerActivityNotificationsSchema.default({
    newFollowers: true,
    unfollows: true,
    followRequestConfirmation: true,
  }),
  logs: logsNotificationsSchema.default({ logins: true }),
});

const securitySettingsSchema = z.object({
  activeSessions: activeSessionSchema.optional(),
  passwordLastChange: z.coerce.date().optional(),
});

const privacySettingsSchema = z.object({
  privateAccount: z.boolean().default(false),
  yourInformation: z
    .object({
      hideAge: z.boolean().default(false),
      hideGender: z.boolean().default(false),
    })
    .default({ hideAge: false, hideGender: false }),
  accountStatus: z
    .object({
      hideAccountCreationDate: z.boolean().default(false),
      hideAccountLocation: z.boolean().default(false),
      hideFormerUsernames: z.boolean().default(false),
    })
    .default({
      hideAccountCreationDate: false,
      hideAccountLocation: false,
      hideFormerUsernames: false,
    }),
  yourActivity: z
    .object({
      hideFollowers: z.boolean().default(false),
      hideFollowings: z.boolean().default(false),
    })
    .default({
      hideFollowers: false,
      hideFollowings: false,
    }),
});

const messagesSettingsSchema = z.object({
  activeStatus: z.boolean().default(true),
  readReceipts: z.boolean().default(true),
  typingIndicator: z.boolean().default(true),
});

const dataSettingsSchema = z.object({
  storageAndData: z.object({
    fullStorage: z.number().nonnegative(),
    usedStorage: z.number().nonnegative().default(0),
  }),
  cookies: cookiesEnum.default("accept_all"),
});

const settingsSchema = z.object({
  general: generalSettingsSchema.default({
    theme: "system",
    language: "system",
  }),
  notifications: notificationsSettingsSchema.default({
    enable: true,
    yourContent: {
      postLikes: true,
      postDislikes: true,
      postComments: true,
      postSaves: true,
    },
    followerActivity: {
      newFollowers: true,
      unfollows: true,
      followRequestConfirmation: true,
    },
    logs: { logins: true },
  }),
  security: securitySettingsSchema.default({}),
  privacyAndVisibility: privacySettingsSchema.default({
    privateAccount: false,
    yourInformation: {
      hideAge: false,
      hideGender: false,
    },
    accountStatus: {
      hideAccountCreationDate: false,
      hideAccountLocation: false,
      hideFormerUsernames: false,
    },
    yourActivity: {
      hideFollowers: false,
      hideFollowings: false,
    },
  }),
  messages: messagesSettingsSchema.default({
    activeStatus: true,
    readReceipts: true,
    typingIndicator: true,
  }),
  data: dataSettingsSchema.optional(),
});

export const registerUserSchema = z.object({
  name: nameSchema,
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  avatar: avatarSchema,
  gender: genderEnum.default("prefer_not_to_say").optional(),
  country: countrySchema,
  dateOfBirth: dateOfBirthSchema,
  session: sessionSchema,
});

export const verifyEmailSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Code must be 6 digits."),
});

export const resendEmailSchema = z.object({
  email: emailSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Code must be 6 digits."),
  newPassword: passwordSchema,
});

export const changeEmailRequestSchema = z.object({
  newEmail: emailSchema,
});

export const verifyEmailCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Code must be 6 digits."),
});

export const logoutUserSchema = z.object({
  sessionId: objectIdSchema.optional(),
});

export const refreshTokenSchema = z.object({
  token: z.string().trim().min(1, "Enter your refresh token."),
});

export const deactivateAccountSchema = z.object({
  reason: z.enum([
    "taking-a-break",
    "privacy-concerns",
    "screen-time",
    "mental-health",
    "harassment",
    "fresh-start",
    "other",
  ]),
  duration: z.enum(["2-days", "1-week", "1-month", "6-months"]),
});

export const deleteAccountSchema = z.object({
  reason: z.enum([
    "privacy-concerns",
    "security-concerns",
    "too-many-accounts",
    "switching-platform",
    "not-using-anymore",
    "other",
  ]),
  password: z.string().min(1, "Enter your password."),
});

export const sessionIdParamsSchema = z.object({
  sessionId: objectIdSchema,
});

export const loginUserSchema = z.object({
  emailOrUsername: z
    .string()
    .trim()
    .min(3, "Enter your email or username.")
    .max(254)
    .transform(value => value.toLowerCase()),
  password: z.string().min(1, "Enter your password."),
  session: sessionSchema.optional(),
});

export const updateUserSchema = z
  .object({
    name: nameSchema.optional(),
    username: usernameSchema.optional(),
    email: emailSchema.optional(),
    password: passwordSchema.optional(),
    avatar: optionalUrlSchema,
    bio: bioSchema.optional(),
    gender: genderEnum.optional(),
    country: countrySchema.optional(),
    dateOfBirth: dateOfBirthSchema.optional(),
    status: userStatusEnum.optional(),
    settings: settingsSchema.optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    username: usernameSchema.optional(),
    bio: bioSchema.optional(),
    country: countrySchema.optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updateSettingsSchema = z.object({
  general: z
    .object({
      theme: themeEnum.optional(),
      language: languageEnum.optional(),
    })
    .optional(),
  notifications: z
    .object({
      enable: z.boolean().optional(),
      yourContent: yourContentNotificationsSchema.partial().optional(),
      followerActivity: followerActivityNotificationsSchema.partial().optional(),
      logs: logsNotificationsSchema.partial().optional(),
    })
    .optional(),
  security: z
    .object({
      activeSessions: activeSessionSchema.optional(),
      passwordLastChange: z.coerce.date().optional(),
    })
    .optional(),
  privacyAndVisibility: z
    .object({
      privateAccount: z.boolean().optional(),
      yourInformation: z
        .object({
          hideAge: z.boolean().optional(),
          hideGender: z.boolean().optional(),
        })
        .optional(),
      accountStatus: z
        .object({
          hideAccountCreationDate: z.boolean().optional(),
          hideAccountLocation: z.boolean().optional(),
          hideFormerUsernames: z.boolean().optional(),
        })
        .optional(),
      yourActivity: z
        .object({
          hideFollowers: z.boolean().optional(),
          hideFollowings: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
  messages: z
    .object({
      activeStatus: z.boolean().optional(),
      readReceipts: z.boolean().optional(),
      typingIndicator: z.boolean().optional(),
    })
    .optional(),
  data: z
    .object({
      storageAndData: z
        .object({
          fullStorage: z.number().nonnegative().optional(),
          usedStorage: z.number().nonnegative().optional(),
        })
        .optional(),
      cookies: cookiesEnum.optional(),
    })
    .optional(),
});

export const updateGeneralSettingsSchema = z
  .object({
    theme: themeEnum.optional(),
    language: languageEnum.optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updateNotificationsSettingsSchema = z
  .object({
    enable: z.boolean().optional(),
    yourContent: yourContentNotificationsSchema.partial().optional(),
    followerActivity: followerActivityNotificationsSchema.partial().optional(),
    logs: logsNotificationsSchema.partial().optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updateSecuritySettingsSchema = z
  .object({
    activeSessions: z.array(sessionSchema).optional(),
    passwordLastChange: z.coerce.date().optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updatePrivacySettingsSchema = z
  .object({
    privateAccount: z.boolean().optional(),
    yourInformation: z
      .object({
        hideAge: z.boolean().optional(),
        hideGender: z.boolean().optional(),
      })
      .optional(),
    accountStatus: z
      .object({
        hideAccountCreationDate: z.boolean().optional(),
        hideAccountLocation: z.boolean().optional(),
        hideFormerUsernames: z.boolean().optional(),
      })
      .optional(),
    yourActivity: z
      .object({
        hideFollowers: z.boolean().optional(),
        hideFollowings: z.boolean().optional(),
      })
      .optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updateMessagesSettingsSchema = z
  .object({
    activeStatus: z.boolean().optional(),
    readReceipts: z.boolean().optional(),
    typingIndicator: z.boolean().optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const updateDataSettingsSchema = z
  .object({
    cookies: cookiesEnum.optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: passwordSchema,
});

export const userIdParamsSchema = z.object({
  userId: objectIdSchema,
});

export const usernameParamsSchema = z.object({
  username: usernameSchema,
});

export const usernameAvailabilityQuerySchema = z.object({
  username: usernameSchema,
});

export const searchUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(50, "Search must be 50 characters or fewer.").optional().default(""),
});

export type SearchUsersQuery = z.infer<typeof searchUsersQuerySchema>;

export const activitySectionSchema = z.enum(["comments", "saved", "likes", "dislikes"]);

export type ActivitySection = z.infer<typeof activitySectionSchema>;

export const settingsSectionSchema = z.enum([
  "general",
  "notifications",
  "security",
  "privacyAndVisibility",
  "messages",
  "data",
]);

export type SettingsSection = z.infer<typeof settingsSectionSchema>;

export const paginationParamsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationParams = z.infer<typeof paginationParamsSchema>;

export const profileOrderSchema = z.enum([
  "newest",
  "oldest",
  "most_liked",
  "most_viewed",
  "most_disliked",
]);

export const profileQuerySchema = paginationParamsSchema.extend({
  order: profileOrderSchema.default("newest"),
});

export type ProfileQuery = z.infer<typeof profileQuerySchema>;

export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendEmailInput = z.infer<typeof resendEmailSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangeEmailRequestInput = z.infer<typeof changeEmailRequestSchema>;
export type VerifyEmailCodeInput = z.infer<typeof verifyEmailCodeSchema>;
export type DeactivateAccountInput = z.infer<typeof deactivateAccountSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
