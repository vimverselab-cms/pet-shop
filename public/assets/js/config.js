/* ==========================================================================
   Pawfect BD — owner settings
   This is the only file you need to edit to rebrand the shop.
   Every page reads these values through window.CONFIG.
   ========================================================================== */
window.CONFIG = {
  // Brand ------------------------------------------------------------------
  brandName: "Pawfect BD",
  brandShort: "Pawfect",
  tagline: "Pet shop & care, Banani",
  refPrefix: "PF",

  // WhatsApp ---------------------------------------------------------------
  // International format: country code + number, no "+", spaces or dashes.
  whatsappNumber: "8801817807594",
  whatsappGreeting: "Hi, I have a question about my pet",

  // Money and delivery -----------------------------------------------------
  currency: "৳",
  delivery: {
    insideDhaka: 70,
    outsideDhaka: 150
  },
  deliveryEstimate: {
    inside: "Next day",
    outside: "2–4 days"
  },

  // Bag incentive: free treat once the subtotal reaches this amount ---------
  freeTreatFrom: 2500,

  // Monthly subscription: order before this day of the month to ship in it --
  subscriptionCutoffDay: 25,

  // Local storage keys (versioned, never rename without bumping the version) -
  storageKeys: {
    cart: "pf.cart.v1",
    address: "pf.address.v1",
    pets: "pf.pets.v1",
    history: "pf.history.v1",
    profile: "pf.profile.v1",
    recent: "pf.recent.v1",
    theme: "pf.theme.v1",
    bubble: "pf.bubble.v1"
  },

  // Contact details (placeholders — replace with your own) ------------------
  contact: {
    phoneDisplay: "+880 1817-807594",
    phoneDial: "+8801817807594",
    email: "hello@pawfectbd.com",
    address: "Shop 4, House 27, Road 11, Banani, Dhaka 1213",
    addressShort: "Banani, Dhaka",
    hours: "Sat–Thu, 10:00 am – 8:00 pm",
    hoursFriday: "Friday, 3:00 pm – 8:00 pm"
  },

  // Social profiles (placeholders — replace with your own) -----------------
  social: {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
    tiktok: "https://www.tiktok.com/"
  },

  // Appointment windows ----------------------------------------------------
  timeWindows: [
    "9:00 am – 11:00 am",
    "11:00 am – 1:00 pm",
    "3:00 pm – 5:00 pm",
    "5:00 pm – 7:00 pm"
  ],

  // Bangladesh districts for the checkout select ---------------------------
  districts: [
    "Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur",
    "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari",
    "Shariatpur", "Tangail", "Chattogram", "Bandarban", "Brahmanbaria",
    "Chandpur", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari",
    "Lakshmipur", "Noakhali", "Rangamati", "Sylhet", "Habiganj",
    "Moulvibazar", "Sunamganj", "Khulna", "Bagerhat", "Chuadanga", "Jashore",
    "Jhenaidah", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira",
    "Rajshahi", "Bogura", "Chapainawabganj", "Joypurhat", "Naogaon",
    "Natore", "Pabna", "Sirajganj", "Rangpur", "Dinajpur", "Gaibandha",
    "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Thakurgaon",
    "Barishal", "Barguna", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur",
    "Mymensingh", "Jamalpur", "Netrokona", "Sherpur"
  ]
};
