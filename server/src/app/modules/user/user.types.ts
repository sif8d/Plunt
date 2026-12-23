import type { HydratedDocument, Types } from "mongoose";

export type CountriesIsoCode =
  | "AF"
  | "AL"
  | "DZ"
  | "AD"
  | "AO"
  | "AG"
  | "AR"
  | "AM"
  | "AU"
  | "AT"
  | "AZ"
  | "BS"
  | "BH"
  | "BD"
  | "BB"
  | "BY"
  | "BE"
  | "BZ"
  | "BJ"
  | "BT"
  | "BO"
  | "BA"
  | "BW"
  | "BR"
  | "BN"
  | "BG"
  | "BF"
  | "BI"
  | "CV"
  | "KH"
  | "CM"
  | "CA"
  | "CF"
  | "TD"
  | "CL"
  | "CN"
  | "CO"
  | "KM"
  | "CG"
  | "CR"
  | "CI"
  | "HR"
  | "CU"
  | "CY"
  | "CZ"
  | "CD"
  | "DK"
  | "DJ"
  | "DM"
  | "DO"
  | "EC"
  | "EG"
  | "SV"
  | "GQ"
  | "ER"
  | "EE"
  | "SZ"
  | "ET"
  | "FJ"
  | "FI"
  | "FR"
  | "GA"
  | "GM"
  | "GE"
  | "DE"
  | "GH"
  | "GR"
  | "GD"
  | "GT"
  | "GN"
  | "GW"
  | "GY"
  | "HT"
  | "HN"
  | "HU"
  | "IS"
  | "IN"
  | "ID"
  | "IR"
  | "IQ"
  | "IE"
  | "IL"
  | "IT"
  | "JM"
  | "JP"
  | "JO"
  | "KZ"
  | "KE"
  | "KI"
  | "KW"
  | "KG"
  | "LA"
  | "LV"
  | "LB"
  | "LS"
  | "LR"
  | "LY"
  | "LI"
  | "LT"
  | "LU"
  | "MG"
  | "MW"
  | "MY"
  | "MV"
  | "ML"
  | "MT"
  | "MH"
  | "MR"
  | "MU"
  | "MX"
  | "FM"
  | "MD"
  | "MC"
  | "MN"
  | "ME"
  | "MA"
  | "MZ"
  | "MM"
  | "NA"
  | "NR"
  | "NP"
  | "NL"
  | "NZ"
  | "NI"
  | "NE"
  | "NG"
  | "KP"
  | "MK"
  | "NO"
  | "OM"
  | "PK"
  | "PW"
  | "PS"
  | "PA"
  | "PG"
  | "PY"
  | "PE"
  | "PH"
  | "PL"
  | "PT"
  | "QA"
  | "RO"
  | "RU"
  | "RW"
  | "KN"
  | "LC"
  | "VC"
  | "WS"
  | "SM"
  | "ST"
  | "SA"
  | "SN"
  | "RS"
  | "SC"
  | "SL"
  | "SG"
  | "SK"
  | "SI"
  | "SB"
  | "SO"
  | "ZA"
  | "KR"
  | "SS"
  | "ES"
  | "LK"
  | "SD"
  | "SR"
  | "SE"
  | "CH"
  | "SY"
  | "TJ"
  | "TZ"
  | "TH"
  | "TL"
  | "TG"
  | "TO"
  | "TT"
  | "TN"
  | "TR"
  | "TM"
  | "TV"
  | "UG"
  | "UA"
  | "AE"
  | "GB"
  | "US"
  | "UY"
  | "UZ"
  | "VU"
  | "VA"
  | "VE"
  | "VN"
  | "YE"
  | "ZM"
  | "ZW"
  | "AS"
  | "AI"
  | "AQ"
  | "AW"
  | "AX"
  | "BL"
  | "BM"
  | "BQ"
  | "BV"
  | "CC"
  | "CK"
  | "CW"
  | "CX"
  | "EH"
  | "FK"
  | "FO"
  | "GF"
  | "GG"
  | "GI"
  | "GL"
  | "GP"
  | "GS"
  | "GU"
  | "HK"
  | "HM"
  | "IM"
  | "IO"
  | "JE"
  | "XK"
  | "KY"
  | "MF"
  | "MO"
  | "MP"
  | "MQ"
  | "MS"
  | "NC"
  | "NF"
  | "NU"
  | "PF"
  | "PM"
  | "PN"
  | "PR"
  | "RE"
  | "SH"
  | "SJ"
  | "SX"
  | "TC"
  | "TF"
  | "TK"
  | "TW"
  | "UM"
  | "VG"
  | "VI"
  | "WF"
  | "YT";

export interface IFollowRequest {
  user: Types.ObjectId;
  createdAt: Date;
}

export type PublicUser = Pick<IUser, "_id" | "profile" | "status" | "email">;

export interface IProfile {
  personaleInfo: {
    name: string;
    username: string;
    usernameChangeCount: number;
    formerUsernames: string[];
    avatar?: string;
    bio?: string;
  };
  personalDetails: {
    gender: "male" | "female" | "prefer_not_to_say";
    country: CountriesIsoCode;
    dateOfBirth: Date;
  };

  settings: {
    general: {
      theme: "light" | "dark" | "system";
      language: "system" | "ar" | "en" | "zh" | "hi" | "es" | "fr" | "pt" | "ru" | "de";
    };

    notifications: {
      enable: boolean;
      yourContent: {
        postLikes: boolean;
        postDislikes: boolean;
        postComments: boolean;
        postSaves: boolean;
      };
      followerActivity: {
        newFollowers: boolean;
        unfollows: boolean;
        followRequestConfirmation: boolean;
      };
      logs: {
        logins: boolean;
      };
    };

    security: {
      activeSessions: {
        device: "phone" | "computer" | "unknown";
        browser: string | null;
        location: string | null;
        date: Date | null;
      }[];
      currentSessionId: Types.ObjectId | null;
      passwordLastChange: Date;
    };

    privacyAndVisibility: {
      privateAccount: boolean;
      yourInformation: {
        hideAge: boolean;
        hideGender: boolean;
      };
      accountStatus: {
        hideAccountCreationDate: boolean;
        hideAccountLocation: boolean;
        hideFormerUsernames: boolean;
      };
      yourActivity: {
        hideFollowers: boolean;
        hideFollowings: boolean;
      };
    };

    messages: {
      activeStatus: boolean;
      readReceipts: boolean;
      typingIndicator: boolean;
    };

    data: {
      storageAndData: {
        fullStorage: number;
        usedStorage: number;
      };
      cookies: "necessary_only" | "accept_all" | "reject_all";
    };
  };

  activity: {
    comments: Types.ObjectId[];
    saved: Types.ObjectId[];
    likes: Types.ObjectId[];
    dislikes: Types.ObjectId[];
  };

  muted: Types.ObjectId[];
  blocked: Types.ObjectId[];

  posts: Types.ObjectId[];
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  followRequests: IFollowRequest[];
  sentFollowRequests: IFollowRequest[];
}

export interface IUser {
  _id: Types.ObjectId;
  token?: string;
  tokenExpiresAt: Date | null;
  email: string;
  password: string;
  profile: IProfile;
  createdAt: Date;
  status: "active" | "deleted" | "deactive";
  deactivateReason: DeactivateReason | null;
  deactivateAccountDuration: DeactivateDuration | null;
  deactivatedAt: Date | null;
  deleteReason: DeleteReason | null;
  deletedAt: Date | null;
}

export interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

export type UserRelation = "muted" | "blocked" | "followers" | "following";

export type DeactivateReason =
  | "taking-a-break"
  | "privacy-concerns"
  | "screen-time"
  | "mental-health"
  | "harassment"
  | "fresh-start"
  | "other";

export type DeactivateDuration = "2-days" | "1-week" | "1-month" | "6-months";

export type DeleteReason =
  | "privacy-concerns"
  | "security-concerns"
  | "too-many-accounts"
  | "switching-platform"
  | "not-using-anymore"
  | "other";
