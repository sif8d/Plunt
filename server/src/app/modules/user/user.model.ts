import bcrypt from "bcrypt";
import { Schema, model } from "mongoose";
import { type IUser } from "./user.types.ts";

const userSchema = new Schema<IUser>({
  token: {
    type: String,
    unique: true,
    sparse: true,
  },
  tokenExpiresAt: { type: Date, default: null },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: { type: String, required: true, select: false },
  profile: {
    personaleInfo: {
      name: { type: String, required: true, trim: true },
      username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
      },
      usernameChangeCount: { type: Number, default: 0 },
      formerUsernames: { type: [String], default: [] },
      avatar: { type: String, default: "" },
      bio: { type: String, default: "" },
    },
    personalDetails: {
      gender: {
        type: String,
        enum: ["male", "female", "prefer_not_to_say"],
        default: "prefer_not_to_say",
        required: true,
      },
      country: { type: String, required: true },
      dateOfBirth: { type: Date, required: true },
    },
    muted: [{ type: Schema.Types.ObjectId, ref: "User", default: null }],
    blocked: [{ type: Schema.Types.ObjectId, ref: "User", default: null }],
    settings: {
      general: {
        theme: {
          type: String,
          enum: ["light", "dark", "system"],
          default: "system",
        },
        language: {
          type: String,
          enum: ["system", "ar", "en", "zh", "hi", "es", "fr", "pt", "ru", "de"],
          default: "system",
        },
      },
      notifications: {
        enable: { type: Boolean, default: true },
        yourContent: {
          postLikes: { type: Boolean, default: true },
          postDislikes: { type: Boolean, default: true },
          postComments: { type: Boolean, default: true },
          postSaves: { type: Boolean, default: true },
        },
        followerActivity: {
          newFollowers: { type: Boolean, default: true },
          unfollows: { type: Boolean, default: true },
          followRequestConfirmation: { type: Boolean, default: true },
        },
        logs: {
          logins: { type: Boolean, default: true },
        },
      },
      security: {
        activeSessions: [
          {
            device: {
              type: String,
              enum: ["phone", "computer", "unknown"],
              required: true,
            },
            browser: { type: String, default: null },
            location: { type: String, default: null },
            date: { type: Date, default: null },
          },
        ],
        currentSessionId: { type: Schema.Types.ObjectId, default: null },
        passwordLastChange: { type: Date, default: Date.now },
      },
      privacyAndVisibility: {
        privateAccount: { type: Boolean, default: false },
        yourInformation: {
          hideAge: { type: Boolean, default: false },
          hideGender: { type: Boolean, default: false },
        },
        accountStatus: {
          hideAccountCreationDate: { type: Boolean, default: false },
          hideAccountLocation: { type: Boolean, default: false },
          hideFormerUsernames: { type: Boolean, default: false },
        },
        yourActivity: {
          hideFollowers: { type: Boolean, default: false },
          hideFollowings: { type: Boolean, default: false },
        },
      },
      messages: {
        activeStatus: { type: Boolean, default: true },
        readReceipts: { type: Boolean, default: true },
        typingIndicator: { type: Boolean, default: true },
      },
      data: {
        storageAndData: {
          fullStorage: { type: Number, required: true },
          usedStorage: { type: Number, default: 0 },
        },
        cookies: {
          type: String,
          enum: ["necessary_only", "accept_all", "reject_all"],
          default: "accept_all",
        },
      },
    },
    activity: {
      comments: [{ type: Schema.Types.ObjectId, ref: "Post", default: [] }],
      saved: [{ type: Schema.Types.ObjectId, ref: "Post", default: [] }],
      likes: [{ type: Schema.Types.ObjectId, ref: "Post", default: [] }],
      dislikes: [{ type: Schema.Types.ObjectId, ref: "Post", default: [] }],
    },
    posts: [{ type: Schema.Types.ObjectId, ref: "Post", default: [] }],
    followers: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
    following: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
    followRequests: [
      {
        _id: false,
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    sentFollowRequests: [
      {
        _id: false,
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  createdAt: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["active", "deleted", "deactive"],
    default: "active",
  },
  deactivateReason: { type: String, default: null },
  deactivateAccountDuration: { type: String, default: null },
  deactivatedAt: { type: Date, default: null },
  deleteReason: { type: String, default: null },
  deletedAt: { type: Date, default: null },
});

userSchema.pre("save", async function () {
  const skipHash = (this as unknown as { skipPasswordHash?: boolean })
    .skipPasswordHash;

  if (this.isModified("password") && !skipHash) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.comparePassword = async function (candidate: string) {
  const result = await bcrypt.compare(candidate, this.password);
  return result;
};

export const User = model<IUser>("User", userSchema);
