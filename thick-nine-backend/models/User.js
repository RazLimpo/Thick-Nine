//models/User.js


const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
{
    /* ===========================================================
       SECTION 1 — ACCOUNT IDENTITY
       =========================================================== */

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    displayName: {
        type: String,
        trim: true,
        default: ""
    },

    username: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true,
        sparse: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },



    /* ===========================================================
       SECTION 2 — MARKETPLACE ROLE
       =========================================================== */

    role: {
        type: String,
        enum: [
            "client",
            "freelancer",
            "affiliate",
            "admin"
        ],
        default: "client"
    },



    /* ===========================================================
       SECTION 3 — ACCOUNT STATUS
       =========================================================== */

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    isPhoneVerified: {
        type: Boolean,
        default: false
    },

    isIdentityVerified: {
        type: Boolean,
        default: false
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    isProfileComplete: {
        type: Boolean,
        default: false
    },

    verificationToken: {
        type: String,
        default: null
    },

    verificationTokenExpires: {
        type: Date,
        default: null
    },

    
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    deactivatedAt: {
      type: Date,
      default: null,
    },
    
    // (affiliate / social section)

    socialAccounts: [
      {
        platform: {
          type: String,
          enum: ["Instagram", "Facebook", "LinkedIn", "X-Twitter", "YouTube"],
          required: true,
        },
        handle: { type: String, default: "", trim: true },
        profileUrl: { type: String, default: "", trim: true },
        /** Provider user id when real OAuth is wired */
        providerUserId: { type: String, default: "" },
        connectedAt: { type: Date, default: Date.now },
        /** verified via OAuth vs manual claim */
        verified: { type: Boolean, default: false },
      },
    ],


    // Client billing placeholders (never store full PAN / CVV)
    paymentMethods: [
      {
        brand: { type: String, default: "Card" },
        last4: { type: String, default: "" },
        label: { type: String, default: "" },
        isDefault: { type: Boolean, default: false },
        addedAt: { type: Date, default: Date.now },
      },
    ],


    /* ===========================================================
       SECTION 4 — PROFILE
       =========================================================== */

    avatar: {
        type: String,
        default: "/default-avatar.png"
    },

    coverImage: {
        type: String,
        default: "/default-cover.jpg"
    },

    professionalTitle: {
        type: String,
        trim: true,
        default: ""
    },

    bio: {
        type: String,
        maxlength: 500,
        default: ""
    },
    
    tagline: {
        type: String,
        maxlength: 150,
        default: "",
        trim: true,
    },

    gender: {
        type: String,
        enum: ["male", "female"]
    },

    referralCode: {
        type: String,
        trim: true,
        default: ""
    },

    /** Code or userId of the affiliate who referred this user (set at signup from ?ref=) */
    referredBy: {
      type: String,
      default: "",
      index: true,
      trim: true,
    },



    /* ===========================================================
       SECTION 5 — LOCATION
       =========================================================== */

    location: {

        country: {
            type: String,
            default: "Ghana"
        },

        city: {
            type: String,
            default: "Accra"
        }

    },



    /* ===========================================================
       SECTION 6 — PROFESSIONAL PROFILE
       =========================================================== */

    level: {
        type: String,
        enum: [
            "New Seller",
            "Level 1",
            "Level 2",
            "Top Rated"
        ],
        default: "New Seller"
    },

    rank: {
        type: String,
        default: ""
    },

    planType: {
        type: String,
        enum: [
            "free",
            "silver",
            "gold"
        ],
        default: "free"
    },

    onlineStatus: {
        type: String,
        enum: [
            "online",
            "away",
            "offline"
        ],
        default: "offline"
    },

    lastSeen: {
        type: Date,
        default: Date.now
    },

    memberSince: {
        type: Date,
        default: Date.now
    },

    skills: [{
        type: String
    }],

    languages: [{
        type: String
    }],

    education: [{
        school: String,
        degree: String,
        year: String
    }],

    certifications: [{
        title: String,
        issuer: String,
        year: String
    }],

    portfolio: [{
        title: String,
        image: String,
        url: String
    }],
    
    skillMedia: [{
  title: String,
  url: String,
  type: {
    type: String,
    enum: ["video", "audio", "image", "link"],
    default: "link",
  },
}],
    
    
    
        /* ===========================================================
       SECTION 7 — SELLER REPUTATION
       =========================================================== */

    averageRating: {
        type: Number,
        default: 5,
        min: 0,
        max: 5
    },

    totalReviews: {
        type: Number,
        default: 0
    },

    completedOrders: {
        type: Number,
        default: 0
    },

    cancelledOrders: {
        type: Number,
        default: 0
    },

    repeatClients: {
        type: Number,
        default: 0
    },

    responseTime: {
        type: Number,
        default: 60
    },

    trustScore: {
        type: Number,
        default: 100
    },



    /* ===========================================================
       SECTION 8 — PERFORMANCE METRICS
       =========================================================== */

    metrics: {

        responseRate: {
            type: Number,
            default: 100
        },

        onTimeDelivery: {
            type: Number,
            default: 100
        },

        orderCompletion: {
            type: Number,
            default: 100
        },

        earnedThisMonth: {
            type: Number,
            default: 0
        },

        totalEarnings: {
            type: Number,
            default: 0
        },

        totalSpent: {
            type: Number,
            default: 0
        },

        activeOrdersCount: {
            type: Number,
            default: 0
        },

        affiliateClicks: {
            type: Number,
            default: 0
        },

        referralCount: {
            type: Number,
            default: 0
        }

    },



    /* ===========================================================
       SECTION 9 — MARKETPLACE ANALYTICS
       =========================================================== */

    analytics: {

        profileViews: {
            type: Number,
            default: 0
        },

        serviceViews: {
            type: Number,
            default: 0
        },

        totalClicks: {
            type: Number,
            default: 0
        },

        totalImpressions: {
            type: Number,
            default: 0
        },

        conversionRate: {
            type: Number,
            default: 0
        },

        favoritesReceived: {
            type: Number,
            default: 0
        }

    },



    /* ===========================================================
       SECTION 10 — MARKETPLACE STATISTICS
       =========================================================== */

    marketplace: {

        activeServices: {
            type: Number,
            default: 0
        },

        draftServices: {
            type: Number,
            default: 0
        },

        pausedServices: {
            type: Number,
            default: 0
        },

        featuredServices: {
            type: Number,
            default: 0
        },

        sponsoredServices: {
            type: Number,
            default: 0
        }

    },



    /* ===========================================================
       SECTION 11 — SUBSCRIPTION
       =========================================================== */

    subscription: {

        currentPlan: {
            type: String,
            enum: [
                "free",
                "silver",
                "gold"
            ],
            default: "free"
        },

        startedAt: {
            type: Date
        },

        expiresAt: {
            type: Date
        },

        featuredCredits: {
            type: Number,
            default: 0
        },

        boostCredits: {
            type: Number,
            default: 0
        }

    },



    /* ===========================================================
       SECTION 12 — WALLET (affiliate + shared) AND SELLER BALANCES
       Keep BOTH shapes so existing affiliate code (wallet.*) and
       freelancer withdrawal / creditSellerBalance (sellerAvailableBalance)
       continue to work without mass renames.
       =========================================================== */

    wallet: {
        availableBalance: {
            type: Number,
            default: 0
        },
        pendingBalance: {
            type: Number,
            default: 0
        },
        lifetimeEarnings: {
            type: Number,
            default: 0
        },
        lifetimeWithdrawals: {
            type: Number,
            default: 0
        }
    },

    /** Freelancer / seller escrow wallet (used by withdrawals + order complete credit) */
    sellerAvailableBalance: {
        type: Number,
        default: 0,
        min: 0
    },
    sellerPendingBalance: {
        type: Number,
        default: 0,
        min: 0
    },
    sellerBalanceCreditedAt: {
        type: Date,
        default: null
    },



    /* ===========================================================
       SECTION 13 — PAYOUT DETAILS
       =========================================================== */

    payoutDetails: {
      method: {
        type: String,
        enum: ["Payoneer", "Bank", "M-Pesa", "None"],
        default: "None",
      },
      accountEmail: { type: String, default: "" },
      accountName: { type: String, default: "" },
      bankName: { type: String, default: "" },
      bankCountry: { type: String, default: "" },
      routingNumber: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      schedule: {
        type: String,
        enum: ["automatic", "manual"],
        default: "manual",
      },
    },

    /* ===========================================================
       SECTION 14 — LEGAL & TAX / AVAILABILITY
       =========================================================== */

    legalBusinessName: { type: String, default: "", trim: true },
    taxId: { type: String, default: "", trim: true },
    availability: { type: String, default: "Full-Time", trim: true },

    
        /* ===========================================================
       SECTION 15 — SOCIAL
       =========================================================== */

    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    blockedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    favoriteSellers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],



    /* ===========================================================
       SECTION 16 — ACCOUNT HEALTH
       =========================================================== */

    accountStrength: {
        type: Number,
        default: 50
    },
    
    
    
   /* =========================================================== 
   SECTION 17 — AFFILIATE DATA 
=========================================================== */

// In models/User.js — expand affiliateProfile (keep source) and prefer nested storeConfig:

affiliateProfile: {
  source: {
    type: String,
    default: "direct",
    trim: true,
    lowercase: true,
  },
  currentTier: { type: String, default: "Bronze" },
  prestigeBadge: { type: String, default: "Rising Marketer" },
  prestigeLevel: { type: Number, default: 1 },
  prestigePoints: { type: Number, default: 0 },
  tierTargetEarnings: { type: Number, default: 100 },
  cookieDays: { type: Number, default: 90 },
  postbackUrl: { type: String, default: "" },
  autoPayoutThreshold: { type: Number, default: 50 },

  /** Public affiliate-profile page fields */
  tagline: { type: String, default: "", trim: true, maxlength: 160 },
  niches: [{ type: String, trim: true }],
  featuredTutorialUrl: { type: String, default: "", trim: true },
  featuredTutorialThumb: { type: String, default: "", trim: true },
  successRate: { type: Number, default: null },
  conversionRate: { type: Number, default: null },
  clientReach: { type: Number, default: null },
  mediaAssets: [
    {
      url: { type: String, default: "" },
      fullUrl: { type: String, default: "" },
      alt: { type: String, default: "" },
    },
  ],
  achievements: [{ type: String }],

  /** Canonical storefront config (dashboard + public store) */
  storeConfig: {
    storeTitle: { type: String, default: "" },
    storeDescription: { type: String, default: "" },
    featuredVideoUrl: { type: String, default: "" },
    pinnedServices: [
      {
        serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service" },
        displayOrder: { type: Number, default: 0 },
      },
    ],
  },
},



savedLinks: [
  {
    name: { type: String, default: "Untitled Link" },
    url: { type: String, required: true },
    date: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
  },
],

    
    
    /* ===========================================================
      SECTION 18. Custom earnings goal for /freelancer-analytics
       =========================================================== */
earningsGoal: {
  target: { type: Number, default: 6000 },
  targetDate: { type: Date, default: null },
  updatedAt: { type: Date, default: null },
},


    
    /* ===========================================================
   SECTION 19. Manual promo / boost log until paid boost product exists
       =========================================================== */
promoLog: [
  {
    name: String,
    cost: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    orders: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    ended: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
    ],
    
      /* ===========================================================
       SECTION 20 — USER SETTINGS
       =========================================================== */

    settings: {

        emailNotifications: {
            type: Boolean,
            default: true
        },

        smsNotifications: {
            type: Boolean,
            default: false
        },

        marketingEmails: {
            type: Boolean,
            default: true
        },

        publicProfile: {
            type: Boolean,
            default: true
        },

        showOnlineStatus: {
            type: Boolean,
            default: true
        }

    },

    notificationsEnabled: {
        type: Boolean,
        default: true
    },

    twoFactorEnabled: {
        type: Boolean,
        default: false
    },
    
    /** Hashed 6-digit login OTP — never return to client */
twoFactorCodeHash: {
  type: String,
  default: null,
  select: false,
},

twoFactorCodeExpires: {
  type: Date,
  default: null,
  select: false,
},
    
    clientPreferences: {
        preferredSkills: [{ type: String }],
        projectTypes: [{ type: String }],
        preferredProjectType: {
            type: String,
            default: "fixed",
            trim: true,
        },
        projectScale: {
            type: String,
            enum: ["small", "medium", "large", ""],
            default: "medium",
        },
        keyRequirements: { type: String, default: "", trim: true },
        timezone: { type: String, default: "gmt", trim: true },
        contactPref: {
            type: String,
            enum: ["messaging", "email", "both"],
            default: "messaging",
        },
        minBudget: { type: Number, default: 0, min: 0 },
        maxBudget: { type: Number, default: 0, min: 0 },
        escrowPref: {
            type: String,
            enum: ["always", "sometimes", "never"],
            default: "always",
        },
        orderVisibility: { type: Boolean, default: true },
    },

},
{
    timestamps: true,
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    }
});


/* ===========================================================
   19. VIRTUAL FIELDS
   =========================================================== */

UserSchema.virtual("displayLocation").get(function () {

    if (!this.location) return "";

    if (this.location.city && this.location.country) {
        return `${this.location.city}, ${this.location.country}`;
    }

    return this.location.country || "";
});

UserSchema.virtual("profileCompletion").get(function () {

    let score = 0;

    if (this.avatar) score += 10;
    if (this.bio) score += 10;
    if (this.professionalTitle) score += 10;
    if (this.skills.length) score += 10;
    if (this.languages.length) score += 10;
    if (this.location.country) score += 10;
    if (this.location.city) score += 10;
    if (this.isEmailVerified) score += 20;
    if (this.isIdentityVerified) score += 10;

    return Math.min(score, 100);

});


/* ===========================================================
   20. DATABASE INDEXES
   =========================================================== */

UserSchema.index({ role: 1 });

UserSchema.index({ onlineStatus: 1 });

UserSchema.index({ planType: 1 });

UserSchema.index({ averageRating: -1 });

UserSchema.index({ "location.country": 1 });

UserSchema.index({ "location.city": 1 });

UserSchema.index({ completedOrders: -1 });

UserSchema.index({ createdAt: -1 });



/* ===========================================================
   21. MARKETPLACE METHODS
   =========================================================== */

UserSchema.methods.canUploadMedia = function (
  mediaType,
  currentCount,
  planOverride
) {
  const planLimits = {
    free: { images: 3, videos: 1, audio: 1 },
    silver: { images: 5, videos: 2, audio: 2 },
    gold: { images: 8, videos: 4, audio: 4 }
  };

  const validPlans = ["free", "silver", "gold"];
  const validMediaTypes = ["images", "videos", "audio"];

  if (!validMediaTypes.includes(mediaType)) {
    return false;
  }

  const count = Number(currentCount);

  if (!Number.isInteger(count) || count < 0) {
    return false;
  }

  const effectivePlan = validPlans.includes(planOverride)
    ? planOverride
    : this.planType;

  const plan = planLimits[effectivePlan] || planLimits.free;

  return count <= plan[mediaType];
};



UserSchema.methods.calculateStrength = function () {

    let score = 40;

    if (this.bio) score += 10;

    if (
        this.avatar &&
        this.avatar !== "/default-avatar.png"
    ) score += 10;

    if (this.professionalTitle) score += 10;

    if (this.skills.length) score += 10;

    if (this.languages.length) score += 5;

    if (this.isEmailVerified) score += 10;

    if (this.isIdentityVerified) score += 5;

    this.accountStrength = Math.min(score, 100);

    return this.accountStrength;

};



UserSchema.methods.isPremiumSeller = function () {

    return (
        this.planType === "silver" ||
        this.planType === "gold"
    );

};



UserSchema.methods.isTopRatedSeller = function () {

    return (
        this.averageRating >= 4.8 &&
        this.completedOrders >= 50
    );

};



/* ===========================================================
   MODEL EXPORT
   =========================================================== */

module.exports = (mongoose.models && mongoose.models.User) 
  ? mongoose.models.User 
  : mongoose.model('User', UserSchema);